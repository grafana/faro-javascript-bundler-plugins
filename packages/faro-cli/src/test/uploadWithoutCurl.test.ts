import fs from 'fs';
import http from 'http';
import net from 'net';
import os from 'os';
import path from 'path';
import { gunzipSync } from 'zlib';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { runAndroidSymbolsUpload } from '../androidSymbols';
import { uploadCompressedSourceMaps, uploadSourceMap } from '../index';
import { readAgpNativeZip } from '../nativeSymbolsByAbi';
import { describeError } from '../upload';

import { buildTestAgpZip } from './helpers/buildTestAgpZip';

interface Received {
  url: string;
  headers: http.IncomingHttpHeaders;
  body: Buffer;
}

const PROXY_ENV = ['http_proxy', 'HTTP_PROXY', 'https_proxy', 'HTTPS_PROXY', 'no_proxy', 'NO_PROXY'];

// Forward proxy (absolute-form requests and CONNECT tunnels) that records each proxied request.
const startProxy = async () => {
  const requests: http.IncomingHttpHeaders[] = [];
  const connects: string[] = [];
  const server = http.createServer((req, res) => {
    requests.push(req.headers);
    const { 'proxy-authorization': _auth, ...headers } = req.headers;
    const upstream = http.request(req.url ?? '', { method: req.method, headers }, (upstreamRes) => {
      res.writeHead(upstreamRes.statusCode ?? 502, upstreamRes.headers);
      upstreamRes.pipe(res);
    });
    upstream.on('error', () => res.writeHead(502).end());
    req.pipe(upstream);
  });
  server.on('connect', (req: http.IncomingMessage, socket: net.Socket, head: Buffer) => {
    requests.push(req.headers);
    connects.push(req.url ?? '');
    const [host, port] = (req.url ?? '').split(':');
    const upstream = net.connect(Number(port), host, () => {
      socket.write('HTTP/1.1 200 Connection Established\r\n\r\n');
      upstream.write(head);
      upstream.pipe(socket);
      socket.pipe(upstream);
    });
    upstream.on('error', () => socket.destroy());
    socket.on('error', () => upstream.destroy());
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as net.AddressInfo;
  return { server, requests, connects, url: `http://127.0.0.1:${port}` };
};

// A TLS-less listener that counts connections, used as an https:// target. The handshake then fails,
// so these tests only check which route the connection took.
const startRawTarget = async () => {
  let connections = 0;
  const server = net.createServer((socket) => {
    connections++;
    socket.destroy();
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as net.AddressInfo;
  return { server, host: `127.0.0.1:${port}`, url: `https://127.0.0.1:${port}`, connections: () => connections };
};

// Splits a multipart/form-data body into its parts.
const parseMultipart = (body: Buffer, contentType: string) => {
  const boundary = Buffer.from(`--${/boundary=(.+)$/.exec(contentType)![1]}`);
  const parts: Array<{ headers: string; data: Buffer }> = [];
  let start = body.indexOf(boundary) + boundary.length;
  while (start > boundary.length - 1) {
    const end = body.indexOf(boundary, start);
    if (end < 0) {
      break;
    }
    const part = body.subarray(start + 2, end - 2);
    const split = part.indexOf('\r\n\r\n');
    parts.push({ headers: part.subarray(0, split).toString(), data: part.subarray(split + 4) });
    start = end + boundary.length;
  }
  return parts;
};

// An endpoint on a port that was just freed, so connecting to it is refused.
const closedPortEndpoint = async () => {
  const server = http.createServer();
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as net.AddressInfo;
  await new Promise<void>((resolve) => server.close(() => resolve()));
  return `http://127.0.0.1:${port}`;
};

describe('uploads without curl on PATH', () => {
  let server: http.Server;
  let endpoint: string;
  let received: Received[];
  let status: number;
  let tempDir: string;
  const savedPath = process.env.PATH;
  const savedProxyEnv: Record<string, string | undefined> = {};

  beforeAll(async () => {
    server = http.createServer((req, res) => {
      const chunks: Buffer[] = [];
      req.on('data', (c: Buffer) => chunks.push(c));
      req.on('end', () => {
        received.push({ url: req.url ?? '', headers: req.headers, body: Buffer.concat(chunks) });
        if (status === 302 && req.url !== '/login') {
          res.writeHead(302, { location: '/login' }).end();
          return;
        }
        res.writeHead(req.url === '/login' ? 200 : status).end(status === 401 ? 'invalid api key' : '{}');
      });
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    endpoint = `http://127.0.0.1:${(server.address() as net.AddressInfo).port}`;
  });

  afterAll(() => {
    server.close();
  });

  beforeEach(() => {
    received = [];
    status = 201;
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'faro-no-curl-'));
    for (const key of PROXY_ENV) {
      savedProxyEnv[key] = process.env[key];
      delete process.env[key];
    }
    // No curl binary can be found with an empty PATH.
    process.env.PATH = '';
  });

  afterEach(() => {
    process.env.PATH = savedPath;
    for (const key of PROXY_ENV) {
      if (savedProxyEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = savedProxyEnv[key];
      }
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
    vi.restoreAllMocks();
  });

  const writeMap = (name = 'app.js.map', content = '{"version":3,"mappings":""}') => {
    const filePath = path.join(tempDir, name);
    fs.writeFileSync(filePath, content);
    return filePath;
  };

  const baseOptions = (filePath: string) => ({
    endpoint,
    appId: 'app',
    apiKey: 'key',
    stackId: '42',
    bundleId: 'bundle',
    filePath,
    filename: path.basename(filePath),
    keepSourcemaps: true,
  });

  it('posts a sourcemap with auth and content-type headers', async () => {
    const filePath = writeMap();

    const ok = await uploadSourceMap(baseOptions(filePath));

    expect(ok).toBe(true);
    expect(received).toHaveLength(1);
    expect(received[0].url).toBe('/app/app/sourcemaps/bundle');
    expect(received[0].headers['authorization']).toBe('Bearer 42:key');
    expect(received[0].headers['content-type']).toBe('application/json');
    expect(received[0].headers['x-scope-orgid']).toBe('42');
    expect(received[0].headers['content-encoding']).toBeUndefined();
    expect(received[0].body.toString()).toBe(fs.readFileSync(filePath, 'utf8'));
  });

  it('gzips the payload and sets content-encoding when asked', async () => {
    const filePath = writeMap();

    const ok = await uploadSourceMap({ ...baseOptions(filePath), gzipPayload: true });

    expect(ok).toBe(true);
    expect(received[0].headers['content-type']).toBe('application/json');
    expect(received[0].headers['content-encoding']).toBe('gzip');
    expect(gunzipSync(received[0].body).toString()).toBe(fs.readFileSync(filePath, 'utf8'));
  });

  it('posts a tarball as application/gzip', async () => {
    const filePath = writeMap();

    const ok = await uploadCompressedSourceMaps({
      ...baseOptions(filePath),
      outputPath: tempDir,
      files: [filePath],
    });

    expect(ok).toBe(true);
    expect(received[0].headers['content-type']).toBe('application/gzip');
    expect(received[0].headers['content-encoding']).toBeUndefined();
    expect(gunzipSync(received[0].body).length).toBeGreaterThan(0);
  });

  it('reports the HTTP status and response body on failure', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    status = 401;

    const ok = await uploadSourceMap(baseOptions(writeMap()));

    expect(ok).toBe(false);
    const output = errorSpy.mock.calls.map((c) => String(c[0])).join('\n');
    expect(output).toContain('source map upload failed with HTTP 401');
    expect(output).toContain('invalid api key');
  });

  it('tunnels through --proxy and sends --proxy-user as basic auth', async () => {
    const proxy = await startProxy();
    try {
      const ok = await uploadSourceMap({
        ...baseOptions(writeMap()),
        proxy: proxy.url,
        proxyUser: 'user:p@ss',
      });

      expect(ok).toBe(true);
      expect(received).toHaveLength(1);
      expect(proxy.requests).toHaveLength(1);
      expect(proxy.requests[0]['proxy-authorization']).toBe(
        `Basic ${Buffer.from('user:p@ss').toString('base64')}`
      );
    } finally {
      proxy.server.close();
    }
  });

  it('treats a --proxy without a scheme as http like curl', async () => {
    const proxy = await startProxy();
    try {
      const ok = await uploadSourceMap({
        ...baseOptions(writeMap()),
        proxy: proxy.url.replace('http://', ''),
      });

      expect(ok).toBe(true);
      expect(proxy.requests).toHaveLength(1);
    } finally {
      proxy.server.close();
    }
  });

  it('uses HTTP_PROXY from the environment and skips hosts in NO_PROXY', async () => {
    const proxy = await startProxy();
    const options = { ...baseOptions(writeMap()), proxyUser: 'user:pass' };
    try {
      process.env.HTTP_PROXY = proxy.url;
      expect(await uploadSourceMap(options)).toBe(true);
      expect(proxy.requests).toHaveLength(1);
      expect(proxy.requests[0]['proxy-authorization']).toBe(
        `Basic ${Buffer.from('user:pass').toString('base64')}`
      );

      process.env.NO_PROXY = '127.0.0.1';
      expect(await uploadSourceMap(options)).toBe(true);
      expect(proxy.requests).toHaveLength(1);
      expect(received).toHaveLength(2);
    } finally {
      proxy.server.close();
    }
  });

  it('treats a schemeless proxy from the environment as http', async () => {
    const proxy = await startProxy();
    try {
      process.env.HTTP_PROXY = proxy.url.replace('http://', '');

      expect(await uploadSourceMap(baseOptions(writeMap()))).toBe(true);
      expect(proxy.requests).toHaveLength(1);
    } finally {
      proxy.server.close();
    }
  });

  it('ignores a schemeless http_proxy for hosts in NO_PROXY', async () => {
    process.env.http_proxy = 'proxy.corp:3128';
    process.env.NO_PROXY = '127.0.0.1';

    expect(await uploadSourceMap(baseOptions(writeMap()))).toBe(true);
    expect(received).toHaveLength(1);
  });

  it('goes direct to an https endpoint when only HTTP_PROXY is set, like curl', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const proxy = await startProxy();
    const target = await startRawTarget();
    try {
      process.env.HTTP_PROXY = proxy.url;

      await uploadSourceMap({ ...baseOptions(writeMap()), endpoint: target.url });

      expect(proxy.requests).toHaveLength(0);
      expect(target.connections()).toBeGreaterThan(0);
    } finally {
      proxy.server.close();
      target.server.close();
    }
  });

  it('tunnels an https endpoint through HTTPS_PROXY with CONNECT and proxy auth', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const proxy = await startProxy();
    const target = await startRawTarget();
    try {
      process.env.HTTPS_PROXY = proxy.url;

      await uploadSourceMap({ ...baseOptions(writeMap()), endpoint: target.url, proxyUser: 'user:pass' });

      expect(proxy.connects).toEqual([target.host]);
      expect(proxy.requests[0]['proxy-authorization']).toBe(
        `Basic ${Buffer.from('user:pass').toString('base64')}`
      );
    } finally {
      proxy.server.close();
      target.server.close();
    }
  });

  it('goes direct to an http endpoint when only HTTPS_PROXY is set', async () => {
    const proxy = await startProxy();
    try {
      process.env.HTTPS_PROXY = proxy.url;

      expect(await uploadSourceMap(baseOptions(writeMap()))).toBe(true);
      expect(proxy.requests).toHaveLength(0);
      expect(received).toHaveLength(1);
    } finally {
      proxy.server.close();
    }
  });

  it('lets --proxy win over HTTP_PROXY and HTTPS_PROXY', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const proxy = await startProxy();
    const envProxy = await startProxy();
    const target = await startRawTarget();
    try {
      process.env.HTTP_PROXY = envProxy.url;
      process.env.HTTPS_PROXY = envProxy.url;

      expect(await uploadSourceMap({ ...baseOptions(writeMap()), proxy: proxy.url })).toBe(true);
      await uploadSourceMap({ ...baseOptions(writeMap()), endpoint: target.url, proxy: proxy.url });

      expect(proxy.requests).toHaveLength(2);
      expect(proxy.connects).toEqual([target.host]);
      expect(envProxy.requests).toHaveLength(0);
    } finally {
      proxy.server.close();
      envProxy.server.close();
      target.server.close();
    }
  });

  it('falls back to the env proxy when --proxy is empty', async () => {
    const proxy = await startProxy();
    try {
      process.env.HTTP_PROXY = proxy.url;

      expect(await uploadSourceMap({ ...baseOptions(writeMap()), proxy: '' })).toBe(true);
      expect(await uploadSourceMap({ ...baseOptions(writeMap()), proxy: '  ' })).toBe(true);
      expect(proxy.requests).toHaveLength(2);
    } finally {
      proxy.server.close();
    }
  });

  it('does not follow redirects and reports them as a failure', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    status = 302;

    const ok = await uploadSourceMap(baseOptions(writeMap()));

    expect(ok).toBe(false);
    expect(received.map((r) => r.url)).toEqual(['/app/app/sourcemaps/bundle']);
    const output = errorSpy.mock.calls.map((c) => String(c[0])).join('\n');
    expect(output).toContain('source map upload failed with HTTP 302');
    expect(output).toContain('redirect to /login not followed');
  });

  it('includes the network error cause when the endpoint is unreachable', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const unreachable = await closedPortEndpoint();

    const ok = await uploadSourceMap({ ...baseOptions(writeMap()), endpoint: unreachable });

    expect(ok).toBe(false);
    const output = errorSpy.mock.calls.map((c) => String(c[0])).join('\n');
    expect(output).toMatch(/Error uploading source map: fetch failed: .*ECONNREFUSED/);
  });

  it('describeError falls back to the cause code when its message is empty', () => {
    const cause = Object.assign(new AggregateError([], ''), { code: 'ECONNREFUSED' });

    expect(describeError(new TypeError('fetch failed', { cause }))).toBe('fetch failed: ECONNREFUSED');
    expect(describeError(new Error('boom'))).toBe('boom');
    expect(describeError('plain')).toBe('plain');
  });

  it('uploads android mapping files as multipart form data', async () => {
    vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    const mapping = path.join(tempDir, 'mapping.txt');
    fs.writeFileSync(mapping, 'com.example.Foo -> a:\n');

    const code = await runAndroidSymbolsUpload({
      endpoint,
      appId: 'app',
      stackId: '42',
      apiKey: 'key',
      applicationId: 'com.example',
      versionCode: '1',
      versionName: '1.0',
      mapping,
      verbose: false,
      dryRun: false,
    });

    expect(code).toBe(0);
    expect(received).toHaveLength(1);
    expect(received[0].url).toBe('/app/app/symbols/android/com.example%401%401.0');
    expect(received[0].headers['authorization']).toBe('Bearer 42:key');
    expect(received[0].headers['content-type']).toMatch(/^multipart\/form-data; boundary=/);
    const body = received[0].body.toString();
    expect(body).toContain('name="mapping"; filename="mapping.txt"');
    expect(body).toContain('Content-Type: text/plain');
    expect(body).toContain('com.example.Foo -> a:');
  });

  it('includes the network error cause for android uploads', async () => {
    vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    const stderr = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    const mapping = path.join(tempDir, 'mapping.txt');
    fs.writeFileSync(mapping, 'com.example.Foo -> a:\n');
    const unreachable = await closedPortEndpoint();

    const code = await runAndroidSymbolsUpload({
      endpoint: unreachable,
      appId: 'app',
      stackId: '42',
      apiKey: 'key',
      applicationId: 'com.example',
      versionCode: '1',
      versionName: '1.0',
      mapping,
      verbose: false,
      dryRun: false,
    });

    expect(code).toBe(1);
    const output = stderr.mock.calls.map((c) => String(c[0])).join('');
    expect(output).toMatch(/Error uploading Android symbols: fetch failed: .*ECONNREFUSED/);
  });

  it('uploads native symbols as one application/zip POST per ABI with the abi field', async () => {
    vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    const nativeSymbols = path.join(tempDir, 'native-debug-symbols.zip');
    const libs: Record<string, Buffer> = {
      'arm64-v8a/liba.so': Buffer.alloc(64, 1),
      'x86_64/libb.so': Buffer.alloc(64, 2),
    };
    fs.writeFileSync(nativeSymbols, buildTestAgpZip(Object.entries(libs)));

    const code = await runAndroidSymbolsUpload({
      endpoint,
      appId: 'app',
      stackId: '42',
      apiKey: 'key',
      applicationId: 'com.example',
      versionCode: '1',
      versionName: '1.0',
      nativeSymbols,
      verbose: false,
      dryRun: false,
    });

    expect(code).toBe(0);
    expect(received).toHaveLength(2);
    const abis = ['arm64-v8a', 'x86_64'];
    received.forEach((req, i) => {
      expect(req.url).toBe('/app/app/symbols/android/com.example%401%401.0');
      const parts = parseMultipart(req.body, String(req.headers['content-type']));
      expect(parts).toHaveLength(2);
      expect(parts[0].headers).toContain('name="abi"');
      expect(parts[0].data.toString()).toBe(abis[i]);
      expect(parts[1].headers).toMatch(/name="native-symbols"; filename="[^"]+\.zip"/);
      expect(parts[1].headers).toContain('Content-Type: application/zip');
      const entries = readAgpNativeZip(parts[1].data);
      expect(entries.map((e) => e.name)).toEqual([Object.keys(libs)[i]]);
      expect(entries[0].data.equals(Object.values(libs)[i])).toBe(true);
    });
  });
});
