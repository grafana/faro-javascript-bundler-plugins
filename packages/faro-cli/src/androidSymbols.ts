import fs from 'fs';
import os from 'os';
import path from 'path';

import { consoleInfoOrange, isLocalEndpoint } from '@grafana/faro-bundlers-shared';

import { FormData } from 'undici';

import { AbiZipArtifact, packNativeSymbolsByAbi } from './nativeSymbolsByAbi';
import { describeError, post } from './upload';
import { formatBundleId } from './utils';

/**
 * Options for `faro-cli android upload`.
 *
 * Connection settings (endpoint, appId, stackId, apiKey) can each come from a
 * CLI flag or the matching env var (first non-empty wins: flag > env):
 *
 *   - --endpoint   / FARO_SOURCEMAP_ENDPOINT
 *   - --app-id     / FARO_SOURCEMAP_APP_ID
 *   - --stack-id   / FARO_SOURCEMAP_STACK_ID
 *   - --api-key    / FARO_SOURCEMAP_API_KEY
 *
 * Build identity (the lookup key the collector uses to retrace crashes) can
 * likewise come from a flag or env:
 *
 *   - --application-id / FARO_ANDROID_APPLICATION_ID
 *   - --version-code   / FARO_ANDROID_VERSION_CODE
 *   - --version-name   / FARO_ANDROID_VERSION_NAME
 *
 * At least one of `--mapping` (R8/ProGuard mapping.txt) or `--native-symbols`
 * (native-debug-symbols.zip) must be provided. When native symbols are provided,
 * the CLI splits the AGP zip by ABI and uploads one POST per ABI (each under the
 * HTTP body size limit).
 */
export interface AndroidSymbolsUploadOptions {
  endpoint?: string;
  appId?: string;
  stackId?: string;
  apiKey?: string;
  applicationId?: string;
  versionCode?: string;
  versionName?: string;
  /** Path to the R8/ProGuard mapping.txt. */
  mapping?: string;
  /** Path to the native-debug-symbols.zip. */
  nativeSymbols?: string;
  verbose: boolean;
  dryRun: boolean;
  proxy?: string;
  proxyUser?: string;
}

const trimmedString = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;

const firstNonEmpty = (...values: Array<string | undefined>): string => {
  for (const value of values) {
    const trimmed = trimmedString(value);
    if (trimmed) {
      return trimmed;
    }
  }
  return '';
};

function redactCredential(value: string): string {
  if (value.length <= 8) {
    return '****';
  }
  return value.substring(0, 4) + '****';
}

interface ResolvedConfig {
  endpoint: string;
  appId: string;
  stackId: string;
  apiKey: string;
  bundleId: string;
  mappingPath?: string;
  nativeSymbolsPath?: string;
}

interface ResolveResult {
  config?: ResolvedConfig;
  /** 0 ok, 2 fatal config/validation. */
  exitCode: 0 | 2;
  reason?: string;
}

function resolveConfig(opts: AndroidSymbolsUploadOptions): ResolveResult {
  const endpoint = firstNonEmpty(opts.endpoint, process.env.FARO_SOURCEMAP_ENDPOINT);
  const appId = firstNonEmpty(opts.appId, process.env.FARO_SOURCEMAP_APP_ID);
  const stackId = firstNonEmpty(opts.stackId, process.env.FARO_SOURCEMAP_STACK_ID);
  const apiKey = firstNonEmpty(opts.apiKey, process.env.FARO_SOURCEMAP_API_KEY);
  const applicationId = firstNonEmpty(opts.applicationId, process.env.FARO_ANDROID_APPLICATION_ID);
  const versionCode = firstNonEmpty(opts.versionCode, process.env.FARO_ANDROID_VERSION_CODE);
  const versionName = firstNonEmpty(opts.versionName, process.env.FARO_ANDROID_VERSION_NAME);

  const missing: string[] = [];
  if (!endpoint) missing.push('endpoint (--endpoint or FARO_SOURCEMAP_ENDPOINT)');
  if (!appId) missing.push('appId (--app-id or FARO_SOURCEMAP_APP_ID)');
  if (!stackId) missing.push('stackId (--stack-id or FARO_SOURCEMAP_STACK_ID)');
  if (!apiKey) missing.push('apiKey (--api-key or FARO_SOURCEMAP_API_KEY)');
  if (!applicationId) missing.push('applicationId (--application-id or FARO_ANDROID_APPLICATION_ID)');
  if (!versionCode) missing.push('versionCode (--version-code or FARO_ANDROID_VERSION_CODE)');
  if (!versionName) missing.push('versionName (--version-name or FARO_ANDROID_VERSION_NAME)');

  if (missing.length > 0) {
    return { exitCode: 2, reason: `Missing required settings:\n  - ${missing.join('\n  - ')}` };
  }

  const mappingPath = trimmedString(opts.mapping);
  const nativeSymbolsPath = trimmedString(opts.nativeSymbols);
  if (!mappingPath && !nativeSymbolsPath) {
    return {
      exitCode: 2,
      reason: 'Provide at least one of --mapping <mapping.txt> or --native-symbols <native-debug-symbols.zip>.',
    };
  }

  const resolvedMapping = mappingPath ? path.resolve(mappingPath) : undefined;
  if (resolvedMapping && !fs.existsSync(resolvedMapping)) {
    return { exitCode: 2, reason: `mapping file not found: ${resolvedMapping}` };
  }

  const resolvedNative = nativeSymbolsPath ? path.resolve(nativeSymbolsPath) : undefined;
  if (resolvedNative && !fs.existsSync(resolvedNative)) {
    return { exitCode: 2, reason: `native-symbols file not found: ${resolvedNative}` };
  }

  let bundleId: string;
  try {
    bundleId = formatBundleId(applicationId, versionCode, versionName);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { exitCode: 2, reason: message };
  }

  return {
    exitCode: 0,
    config: {
      endpoint,
      appId,
      stackId,
      apiKey,
      bundleId,
      mappingPath: resolvedMapping,
      nativeSymbolsPath: resolvedNative,
    },
  };
}

export interface AndroidSymbolsUploadRequest {
  label: string;
  curlCommand: string; // For verbose/dry-run display only
  url: string;
  headers: Record<string, string>;
  fields: Record<string, string>;
  file: { field: string; path: string; type: string };
  localBytes: number;
}

/**
 * Builds upload requests for mapping (optional) and each ABI zip (when native symbols provided).
 * Exported for testing.
 */
export function buildAndroidSymbolsUploadRequests(
  config: ResolvedConfig,
  opts: AndroidSymbolsUploadOptions,
  abiArtifacts: AbiZipArtifact[] = []
): AndroidSymbolsUploadRequest[] {
  const normalizedEndpoint = config.endpoint.replace(/\/$/, '');
  const url = `${normalizedEndpoint}/app/${encodeURIComponent(config.appId)}/symbols/android/${encodeURIComponent(config.bundleId)}`;

  const headers: Record<string, string> = {
    Authorization: `Bearer ${config.stackId}:${config.apiKey}`,
  };
  if (isLocalEndpoint(url)) {
    headers['X-Scope-OrgID'] = config.stackId;
  }

  // Equivalent curl args, used only for the display command
  const baseArgs: string[] = ['-sS', '-w', `\n%{http_code}`, '-X', 'POST'];
  
  const proxy = opts.proxy?.trim();
  if (proxy) {
    baseArgs.push('--proxy', proxy);
  }
  
  if (opts.proxyUser) {
    baseArgs.push('--proxy-user', opts.proxyUser);
  }
  
  baseArgs.push(url);
  
  for (const [key, value] of Object.entries(headers)) {
    baseArgs.push('-H', `${key}: ${value}`);
  }

  const requests: AndroidSymbolsUploadRequest[] = [];

  if (config.mappingPath) {
    const mappingBytes = fs.statSync(config.mappingPath).size;
    const args = [...baseArgs, '-F', `mapping=@${config.mappingPath};type=text/plain`];
    
    requests.push({
      label: 'mapping',
      localBytes: mappingBytes,
      curlCommand: buildDisplayCommand(args, config, opts),
      url,
      headers,
      fields: {},
      file: { field: 'mapping', path: config.mappingPath, type: 'text/plain' },
    });
  }

  for (const artifact of abiArtifacts) {
    const args = [
      ...baseArgs,
      '-F', `abi=${artifact.abi}`,
      '-F', `native-symbols=@${artifact.zipPath};type=application/zip`,
    ];
    
    requests.push({
      label: `native-symbols (${artifact.abi})`,
      localBytes: artifact.bytes,
      curlCommand: buildDisplayCommand(args, config, opts),
      url,
      headers,
      fields: { abi: artifact.abi },
      file: { field: 'native-symbols', path: artifact.zipPath, type: 'application/zip' },
    });
  }

  return requests;
}

/**
 * Builds a display-friendly curl command string for verbose/dry-run output.
 * Redacts credentials and quotes arguments for readability.
 */
function buildDisplayCommand(args: string[], config: ResolvedConfig, opts: AndroidSymbolsUploadOptions): string {
  const displayArgs = args.map((arg, i) => {
    // Redact Bearer token
    if (arg.startsWith('Authorization: Bearer ')) {
      return `Authorization: Bearer ${redactCredential(config.stackId)}:${redactCredential(config.apiKey)}`;
    }
    // Redact proxy credentials
    if (args[i - 1] === '--proxy-user') {
      return '****';
    }
    // Quote arguments with spaces or special chars for display
    if (arg.includes(' ') || arg.includes('@')) {
      return `"${arg}"`;
    }
    return arg;
  });
  
  return `curl ${displayArgs.join(' ')}`;
}

/**
 * Sends one request as multipart form data, like curl -F.
 */
async function sendRequest(req: AndroidSymbolsUploadRequest, opts: AndroidSymbolsUploadOptions) {
  const form = new FormData();
  for (const [name, value] of Object.entries(req.fields)) {
    form.append(name, value);
  }
  const blob = await fs.openAsBlob(req.file.path, { type: req.file.type });
  form.append(req.file.field, blob, path.basename(req.file.path));

  const { status, body } = await post(req.url, req.headers, form, opts.proxy, opts.proxyUser);
  return { statusCode: status, body: body.trim() };
}

function parseUploadWarning(body: string): string | undefined {
  const trimmed = body.trim();
  if (!trimmed.startsWith('{')) {
    return undefined;
  }
  try {
    const parsed = JSON.parse(trimmed) as { status?: unknown; message?: unknown };
    const status = trimmedString(parsed.status);
    if (status !== 'warn' && status !== 'warning') {
      return undefined;
    }
    return trimmedString(parsed.message);
  } catch {
    return undefined;
  }
}

/**
 * Resolves config, splits native symbols by ABI, then uploads via sequential POSTs.
 */
export const runAndroidSymbolsUpload = async (opts: AndroidSymbolsUploadOptions): Promise<number> => {
  const resolved = resolveConfig(opts);
  if (!resolved.config) {
    process.stderr.write(`${resolved.reason ?? 'Validation failed.'}\n`);
    return resolved.exitCode;
  }

  const config = resolved.config;
  const targetUrl = `${config.endpoint.replace(/\/$/, '')}/app/${encodeURIComponent(config.appId)}/symbols/android/${encodeURIComponent(config.bundleId)}`;

  let abiArtifacts: AbiZipArtifact[] = [];
  let tempDir: string | undefined;
  try {
    if (config.nativeSymbolsPath) {
      tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'faro-abi-'));
      abiArtifacts = packNativeSymbolsByAbi(config.nativeSymbolsPath, tempDir);
    }
  } catch (err) {
    if (tempDir) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
    throw err;
  }

  const requests = buildAndroidSymbolsUploadRequests(config, opts, abiArtifacts);

  if (opts.dryRun) {
    for (const req of requests) {
      process.stdout.write(
        `[dry-run] would upload ${req.label} (${req.localBytes} bytes) for ${config.bundleId} to ${targetUrl}\n`
      );
      if (opts.verbose) {
        process.stdout.write(`[dry-run] ${req.curlCommand}\n`);
      }
    }
    if (tempDir) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
    return 0;
  }

  opts.verbose &&
    consoleInfoOrange(`Uploading Android symbols (${requests.length} POSTs) for ${config.bundleId} to ${targetUrl}`);

  try {
    for (const req of requests) {
      opts.verbose && process.stdout.write(`[Faro] uploading ${req.label} (${req.localBytes} bytes)\n`);
      opts.verbose && process.stdout.write(`[Faro] ${req.curlCommand}\n`);
      const { statusCode, body } = await sendRequest(req, opts);
      if (Number.isNaN(statusCode) || statusCode < 200 || statusCode >= 300) {
        process.stderr.write(`Android symbols upload failed for ${req.label} (HTTP ${statusCode}).\n`);
        if (body) {
          process.stderr.write(`${body}\n`);
        }
        return 1;
      }
      const warning = parseUploadWarning(body);
      if (warning) {
        process.stderr.write(`[Faro] WARNING: ${warning}\n`);
      }
      process.stdout.write(`Uploaded ${req.label} (${req.localBytes} bytes, HTTP ${statusCode}).\n`);
    }

    process.stdout.write(`Upload complete (${requests.length} POSTs).\n`);
    return 0;
  } catch (error) {
    process.stderr.write(`Error uploading Android symbols: ${describeError(error)}\n`);
    return 1;
  } finally {
    if (tempDir) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  }
};
