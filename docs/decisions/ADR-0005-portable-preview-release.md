# ADR-0005: Finite portable Windows SIM preview

Status: accepted for issue #24's test-distribution slice. Broader settings backup/restore, signing and update design remain open.

The user needs a downloadable application to execute issue #6's native Windows matrix. Source ZIPs and a green workflow do not satisfy that need. Publish an unsigned Windows x64 portable executable with the original UI embedded, stable preview filenames, beginner instructions and explicit preinstalled Microsoft runtime prerequisites. Keep this release synthetic-only and preserve every unexecuted runtime/privacy row.

`release/preview.json` selects a strict version and fixed repository/target. Read-only PR and main builds test the project and package the exact checkout. Separate source and portable archives include actual package notices, inventory/provenance, vendored locked native sources, installed npm package sources, preferred bundled-frontend upstream sources and Rust standard-library sources/copyrights. Fail on missing license texts, unsafe paths, source drift, incorrect PE target/subsystem or mismatched archive hashes. This evidence is not a legal review or reproducible-build attestation.

Only a separate main-manifest publication job receives write permission. It treats build artifacts as data, verifies fixed names/commit/hashes and publishes a complete draft as a prerelease. Never execute downloaded code with that token, overwrite a version, silently retarget tags or publish an empty release. Source retrieval during CI does not introduce runtime egress. The application gains no installer, updater, account, analytics, game adapter or network permissions.
