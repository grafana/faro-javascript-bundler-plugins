# Changelog

## [0.15.0](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.14.1...faro-cli-v0.15.0) (2026-12-11)


### ⚠ BREAKING CHANGES

* **faro-cli:** upload with fetch instead of curl ([#704](https://github.com/grafana/faro-javascript-bundler-plugins/issues/704))

### Bug Fixes

* **faro-cli:** upload with fetch instead of curl ([#704](https://github.com/grafana/faro-javascript-bundler-plugins/issues/704)) ([fbedab9](https://github.com/grafana/faro-javascript-bundler-plugins/commit/fbedab95679888f354ee668aade5ce1133481d8b))

## [0.14.1](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.14.0...faro-cli-v0.14.1) (2026-12-09)


### Bug Fixes

* **security/high/packages/faro-cli:** update dependency tar to v8 [security] ([#712](https://github.com/grafana/faro-javascript-bundler-plugins/issues/712)) ([05584d3](https://github.com/grafana/faro-javascript-bundler-plugins/commit/05584d33c90b4f31e17e4ab51779ce89224c5cf5))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.13.2 to ^0.13.3

## [0.14.0](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.13.4...faro-cli-v0.14.0) (2026-11-30)


### Features

* **cli:** support Android identity flags in metro upload ([#703](https://github.com/grafana/faro-javascript-bundler-plugins/issues/703)) ([8e863d0](https://github.com/grafana/faro-javascript-bundler-plugins/commit/8e863d0c991cd7f07586585676368c5d71852c4f))
* **faro-cli:** print server warnings on Android symbol uploads ([#706](https://github.com/grafana/faro-javascript-bundler-plugins/issues/706)) ([01ee5c7](https://github.com/grafana/faro-javascript-bundler-plugins/commit/01ee5c7a09d6b34150b978550b27e038a26afd37))


### Bug Fixes

* **security/medium/packages/faro-cli:** update dependency glob to v14 [security] ([#699](https://github.com/grafana/faro-javascript-bundler-plugins/issues/699)) ([f614ab9](https://github.com/grafana/faro-javascript-bundler-plugins/commit/f614ab9183c49c4fdce87550633a9a208f2d19fc))

## [0.13.4](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.13.3...faro-cli-v0.13.4) (2026-11-06)


### Bug Fixes

* **cli:** set deflate method on android ABI symbol ZIPs ([#701](https://github.com/grafana/faro-javascript-bundler-plugins/issues/701)) ([02725f3](https://github.com/grafana/faro-javascript-bundler-plugins/commit/02725f31857b7959c5405666ecd012d806bf3a68))

## [0.13.3](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.13.2...faro-cli-v0.13.3) (2026-10-26)


### Bug Fixes

* **faro-cli:** load API key from environment ([#687](https://github.com/grafana/faro-javascript-bundler-plugins/issues/687)) ([2221498](https://github.com/grafana/faro-javascript-bundler-plugins/commit/22214984ffbc1e8e6dc343a9150a8607e1dde20c))

## [0.13.2](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.13.1...faro-cli-v0.13.2) (2026-10-15)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.13.1 to ^0.13.2

## [0.13.1](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.13.0...faro-cli-v0.13.1) (2026-10-06)


### Bug Fixes

* **release:** publish packages with patched pacote resolution ([#684](https://github.com/grafana/faro-javascript-bundler-plugins/issues/684)) ([4535f4e](https://github.com/grafana/faro-javascript-bundler-plugins/commit/4535f4efd15c33531348439f8422473bed979040))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.13.0 to ^0.13.1

## [0.13.0](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.12.0...faro-cli-v0.13.0) (2026-09-21)


### Features

* replaced jest with vitest ([#668](https://github.com/grafana/faro-javascript-bundler-plugins/issues/668)) ([dc9a247](https://github.com/grafana/faro-javascript-bundler-plugins/commit/dc9a2470ab7901539b6ca4305c77020e9263249f))


### Bug Fixes

* **deps:** update dependency dotenv to v18 ([#674](https://github.com/grafana/faro-javascript-bundler-plugins/issues/674)) ([2c4f476](https://github.com/grafana/faro-javascript-bundler-plugins/commit/2c4f476af68a5eb79fc776b8981382c348514889))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.12.0 to ^0.13.0

## [0.12.0](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.11.1...faro-cli-v0.12.0) (2026-08-27)


### ⚠ BREAKING CHANGES

* convert to ESM with correct dual-build types and package entrypoints ([#603](https://github.com/grafana/faro-javascript-bundler-plugins/issues/603))

### Features

* convert to ESM with correct dual-build types and package entrypoints ([#603](https://github.com/grafana/faro-javascript-bundler-plugins/issues/603)) ([7dba4ca](https://github.com/grafana/faro-javascript-bundler-plugins/commit/7dba4ca00bc1c15138c25243c05bbb6d7d81ed5a))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.11.1 to ^0.12.0

## [0.11.1](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.11.0...faro-cli-v0.11.1) (2026-08-04)


### Bug Fixes

* **deps:** bump tar, fast-uri, js-yaml, tmp and brace-expansion ([#646](https://github.com/grafana/faro-javascript-bundler-plugins/issues/646)) ([36969de](https://github.com/grafana/faro-javascript-bundler-plugins/commit/36969dec95cb0450ea1fbcf901b4db8f702f8910))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.11.0 to ^0.11.1

## [0.11.0](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.10.0...faro-cli-v0.11.0) (2026-06-30)


### Features

* implement faro-cli android upload and Gradle-derived bundle id for Metro ([#602](https://github.com/grafana/faro-javascript-bundler-plugins/issues/602)) ([5b55b56](https://github.com/grafana/faro-javascript-bundler-plugins/commit/5b55b56e431718928341c3ff87c3ddb06f173b9c))


### Bug Fixes

* **deps:** update npm-dependencies to v15 ([#600](https://github.com/grafana/faro-javascript-bundler-plugins/issues/600)) ([0601199](https://github.com/grafana/faro-javascript-bundler-plugins/commit/06011992b63db2d79f73861837cb25f45df7e39b))

## [0.10.0](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.9.1...faro-cli-v0.10.0) (2026-06-01)


### Features

* add faro metro plugin support for react native ([#541](https://github.com/grafana/faro-javascript-bundler-plugins/issues/541)) ([bbde065](https://github.com/grafana/faro-javascript-bundler-plugins/commit/bbde065c76cc8de711c4497a1c6b889d6981e548))
* **plugins:** inject git commit hash into bundles at build time ([#533](https://github.com/grafana/faro-javascript-bundler-plugins/issues/533)) ([20226d9](https://github.com/grafana/faro-javascript-bundler-plugins/commit/20226d92bbcc7f18c9de7975972f1da89169bd4f))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.10.1 to ^0.11.0

## [0.9.1](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.9.0...faro-cli-v0.9.1) (2026-05-14)


### Bug Fixes

* pin package manager and disable npm/yarn scripts ([#540](https://github.com/grafana/faro-javascript-bundler-plugins/issues/540)) ([6324daa](https://github.com/grafana/faro-javascript-bundler-plugins/commit/6324daaad4a4f79619a0ff20171546c998be7c64))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.10.0 to ^0.10.1

## [0.9.0](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.8.1...faro-cli-v0.9.0) (2026-04-09)


### Features

* add ensureSourceMapFileProperties for turbopack compat ([#512](https://github.com/grafana/faro-javascript-bundler-plugins/issues/512)) ([63da440](https://github.com/grafana/faro-javascript-bundler-plugins/commit/63da44092b148e19292023a35084eb05b6530f4f))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.9.1 to ^0.10.0

## [0.8.1](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.8.0...faro-cli-v0.8.1) (2026-04-08)


### Bug Fixes

* add files field to all packages to ensure dist is included in npm publish ([#513](https://github.com/grafana/faro-javascript-bundler-plugins/issues/513)) ([0e494d8](https://github.com/grafana/faro-javascript-bundler-plugins/commit/0e494d82a3e46e84a96b0709a304457cde84b224))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.9.0 to ^0.9.1

## [0.8.0](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.7.7...faro-cli-v0.8.0) (2026-03-25)


### Features

* batch faro cli uploads ([#498](https://github.com/grafana/faro-javascript-bundler-plugins/issues/498)) ([c44e5d6](https://github.com/grafana/faro-javascript-bundler-plugins/commit/c44e5d6b80cc4ac118ad7c438736e592bb8fd444))

## [0.7.7](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.7.6...faro-cli-v0.7.7) (2026-03-04)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.8.2 to ^0.9.0

## [0.7.6](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.7.5...faro-cli-v0.7.6) (2026-02-27)


### Bug Fixes

* fixing an issue where the version was not being properly read from the package version ([#471](https://github.com/grafana/faro-javascript-bundler-plugins/issues/471)) ([1e3d931](https://github.com/grafana/faro-javascript-bundler-plugins/commit/1e3d931e15ed614bf0cfb5cd6214c6071d6ed29b))

## [0.7.5](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.7.4...faro-cli-v0.7.5) (2026-02-27)


### Bug Fixes

* removing incorrect content type injection from execute curl ([#458](https://github.com/grafana/faro-javascript-bundler-plugins/issues/458)) ([124b1b6](https://github.com/grafana/faro-javascript-bundler-plugins/commit/124b1b6268b74af2942d96f48ec8adc771c29414))

## [0.7.4](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.7.3...faro-cli-v0.7.4) (2026-01-28)


### Bug Fixes

* forcing commit to publish new versions and resolve CVEs ([#427](https://github.com/grafana/faro-javascript-bundler-plugins/issues/427)) ([7595951](https://github.com/grafana/faro-javascript-bundler-plugins/commit/759595156942da9159016afe1f23ac47dbec0ee8))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.8.1 to ^0.8.2

## [0.7.3](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.7.2...faro-cli-v0.7.3) (2026-01-22)


### Bug Fixes

* reverting lerna pin  ([#414](https://github.com/grafana/faro-javascript-bundler-plugins/issues/414)) ([666313a](https://github.com/grafana/faro-javascript-bundler-plugins/commit/666313a3e3b57180fea1cef5ae61ce8b6d0f818b))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.8.0 to ^0.8.1

## [0.7.2](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.7.1...faro-cli-v0.7.2) (2026-01-21)


### Bug Fixes

* **deps:** remove jest from faro-cli dependencies ([#382](https://github.com/grafana/faro-javascript-bundler-plugins/issues/382)) ([a1cbfa5](https://github.com/grafana/faro-javascript-bundler-plugins/commit/a1cbfa5ce3bef2d02c426872a8e0c30b4dc7fdab))
* **deps:** update dependency commander to v14 ([#394](https://github.com/grafana/faro-javascript-bundler-plugins/issues/394)) ([f5cd426](https://github.com/grafana/faro-javascript-bundler-plugins/commit/f5cd4266d8e44bf9319a17afd30cdc8e8f9e941e))
* **deps:** update dependency glob to v13 ([#395](https://github.com/grafana/faro-javascript-bundler-plugins/issues/395)) ([ddf8e79](https://github.com/grafana/faro-javascript-bundler-plugins/commit/ddf8e79ee107733e9baa8212e93481d19dcb4fea))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.7.0 to ^0.8.0

## [0.7.1](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.7.0...faro-cli-v0.7.1) (2025-12-12)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.6.0 to ^0.7.0

## [0.7.0](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.6.0...faro-cli-v0.7.0) (2025-11-12)


### Features

* adding proxy and proxy user options to the CLI ([#338](https://github.com/grafana/faro-javascript-bundler-plugins/issues/338)) ([ddf2e64](https://github.com/grafana/faro-javascript-bundler-plugins/commit/ddf2e6490393b4a192fc3764a3c22474bdfddf37))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.5.0 to ^0.6.0

## [0.6.0](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.5.1...faro-cli-v0.6.0) (2025-09-16)


### Features

* nextjs webpack support ([#293](https://github.com/grafana/faro-javascript-bundler-plugins/issues/293)) ([af8d0b8](https://github.com/grafana/faro-javascript-bundler-plugins/commit/af8d0b8c03eb60f9969c5e8d7240376d4e52333b))

## [0.5.1](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.5.0...faro-cli-v0.5.1) (2025-09-08)


### Bug Fixes

* enabling recursive option for CLI ([#287](https://github.com/grafana/faro-javascript-bundler-plugins/issues/287)) ([6a2f301](https://github.com/grafana/faro-javascript-bundler-plugins/commit/6a2f3016cb4048fbb4365926f7a47f24dea9723f))

## [0.5.0](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.4.1...faro-cli-v0.5.0) (2025-08-12)


### Features

* add a recursive option to webpack/CLI to enable recursive searcing for maps ([#262](https://github.com/grafana/faro-javascript-bundler-plugins/issues/262)) ([6dc6dc7](https://github.com/grafana/faro-javascript-bundler-plugins/commit/6dc6dc70e6fb0f08a23047b05ccbb16fb966cb08))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.4.1 to ^0.5.0

## [0.4.1](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.4.0...faro-cli-v0.4.1) (2025-04-09)


### Bug Fixes

* export the bundle ID to a .env file rather than directly to environment variables ([#161](https://github.com/grafana/faro-javascript-bundler-plugins/issues/161)) ([8564ecb](https://github.com/grafana/faro-javascript-bundler-plugins/commit/8564ecbb892f8bf763da293da4869bbd27722d54))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.4.0 to ^0.4.1

## [0.4.0](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.3.0...faro-cli-v0.4.0) (2025-04-03)


### Features

* add inject-bundle-id command to CLI ([#135](https://github.com/grafana/faro-javascript-bundler-plugins/issues/135)) ([8b64234](https://github.com/grafana/faro-javascript-bundler-plugins/commit/8b64234f25bea15e4b18daa7a78d24d8cac5f7d6))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.3.0 to ^0.4.0

## [0.3.0](https://github.com/grafana/faro-javascript-bundler-plugins/compare/faro-cli-v0.2.2...faro-cli-v0.3.0) (2025-03-21)


### Features

* assorted changes ([#132](https://github.com/grafana/faro-javascript-bundler-plugins/issues/132)) ([f6907d4](https://github.com/grafana/faro-javascript-bundler-plugins/commit/f6907d4b8db9146e72fe5590c7a17f4fbc873772))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @grafana/faro-bundlers-shared bumped from ^0.2.2 to ^0.3.0
