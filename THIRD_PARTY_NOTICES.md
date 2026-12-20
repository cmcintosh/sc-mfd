# Third-party notices for scaffold source

SC MFD's original code, schemas and fixtures use the root GPL v3 license. No CIG code, protocol files, models, sounds or artwork are included.

The generated standalone validators under `packages/contracts/src/validate-*.mjs` are produced from SC MFD's original schemas with AJV 8.20.0 and esbuild 0.27.1. Their bundled Unicode-length/runtime helpers include permissively licensed code:

- AJV — copyright Evgeny Poberezkin; [MIT license](licenses/AJV-MIT.txt).
- esbuild — copyright Evan Wallace; [MIT license](licenses/ESBUILD-MIT.txt).

Preserve these notices and license texts with those source files and distributable builds containing them. Other dependencies are downloaded through their package managers and carry their own notices/licenses; resolved versions and inventory are documented in [dependency provenance](docs/DEPENDENCIES.md). Full installer/SBOM/transitive-license assembly and desktop release clearance remain pending #24. This source notice is not a claim that a final installer has been audited.
