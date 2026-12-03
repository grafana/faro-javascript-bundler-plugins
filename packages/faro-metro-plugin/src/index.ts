import {
  createFaroMetroCustomSerializer,
  type FaroMetroPluginOptions,
  type MetroCustomSerializer,
  type MetroSerializerGraph,
} from './serialize';

export type { FaroMetroPluginOptions, MetroCustomSerializer, MetroSerializerGraph };

/**
 * Wraps a Metro config to inject the Faro bundle id preamble and adjust source maps for Hermes/JSC.
 * Source map uploads run after `hermesc` + `compose-source-maps.js` via `faro-cli metro upload`
 * or native hooks that invoke this package’s `bin/` scripts — not from Metro.
 *
 * When using `@sentry/react-native` Metro integration, apply **Sentry outside** and **Faro inside** so the preamble stays at the start of the bundle, for example:
 * `mergeConfig(getDefaultConfig(__dirname), withSentryConfig(withFaroConfig({}, faroOpts)))` — consult the Sentry and RN docs for your versions.
 */
export default function withFaroConfig(
  metroConfig: Record<string, unknown>,
  faroOptions: FaroMetroPluginOptions
): Record<string, unknown> {
  const serializer = metroConfig.serializer as Record<string, unknown> | undefined;
  const previous = serializer?.customSerializer as MetroCustomSerializer | undefined;

  return {
    ...metroConfig,
    serializer: {
      ...serializer,
      customSerializer: createFaroMetroCustomSerializer(
        previous ?? null,
        faroOptions
      ),
    },
  };
}

export {
  createFaroMetroCustomSerializer,
  computeSkipUpload,
  detectHermesMode,
  getSortedModules,
} from './serialize';
export { shiftGeneratedLineNumbers } from './shiftSourceMap';
export { flattenMapForHermes } from './flattenMapForHermes';
export {
  normalizeBundleIdLength,
  resolveBundleId,
  resolveRnProjectRoot,
  validateAndroidBundleId,
  isIosBundleContext,
  type ResolveBundleIdOptions,
} from './resolveBundleId';
