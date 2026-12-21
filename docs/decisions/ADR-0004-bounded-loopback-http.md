# ADR-0004: Bound the simulator HTTP transport and remove connection starvation

Status: implemented for issue #29; native/game/device/full-process privacy gates remain open.

## Cause and evidence

The initial browser fixture could remain loading although static assets and the policy snapshot completed. Issue #6 review reproduced this in 5/10 isolated cold host/browser runs, without a page error or a response to the first frame request. A browser timeout increase or retry would conceal the failure.

A lower-level reproduction removed the renderer: connect twelve sockets in a burst, wait for every TCP handshake, then send the same valid frame GET on each. On pristine main's `tiny_http` 0.12.0 host, 14/20 runs left one to eight requests unanswered after 600ms. A fresh additional connection received 200 in all twenty runs while the older requests remained pending. The normal route and policy handler could therefore still respond.

Pinned `tiny_http` source explains the observation. Its task pool decides whether to queue a new connection using the count of waiting workers, without subtracting jobs already queued for those workers. An accept burst can enqueue more persistent connections than the idle readers can take. Once those readers block waiting for additional bytes, an older queued connection has no reader. A new accept can create a worker for the new connection without consuming the stranded jobs. A temporary, unshipped control changed only that accounting condition to include queued jobs: the same twenty-run TCP experiment then served all twelve requests every time. The committed real-TCP burst regression also failed against a separately built pristine-main binary at socket four, and passes with the replacement transport.

## Decision

Replace only the portable loopback simulator HTTP transport with pinned Hyper HTTP/1 and a Tokio current-thread runtime. Routing, exact Host/Origin checks, read-only methods, synthetic policy validation, action refusal, CSP and privacy snapshot remain. The native desktop uses local IPC and does not link this host transport. No third-party source fork, HTTP parser or retry mechanism is introduced. No HTTP client, TLS or HTTP/2 features are enabled and no outbound connection or DNS lookup is called.

At most 32 accepted connections have tasks; excess accepted sockets close immediately. There is no application waiting queue or reader thread per connection. Each connection has a 16KiB header/buffer limit, at most 64 headers and a two-second header deadline. A thirty-second connection lifetime requests graceful shutdown, with at most one additional second to drain before dropping its IO. A slow or idle connection therefore retains one bounded permit rather than preventing unrelated connections from being serviced. These are responsive-runtime bounds; OS stalls are not a hard real-time guarantee. The OS also owns its finite listen backlog.

Refused methods/bodies/origins/actions close the connection after the response, without waiting for untrusted body bytes. Hyper handles HTTP framing and pipelining. Absolute-form proxy request targets are refused even with a forged local Host. Malformed HTTP may be rejected by Hyper before application security headers are added; it cannot invoke an action or expose a fixture through that rejection.

Only regular build assets are preloaded before listening: up to 128 directory entries, 4MiB per allowed file and 16MiB total. Symlinks are skipped, unknown extensions are not served, and index.html must exist. Request handlers use immutable byte buffers and perform no disk reads. Rebuild/restart to serve a new production bundle. Bounds are explicit and startup fails before opening a listener when they are exceeded. This keeps synchronous filesystem work out of the single-thread event loop and bounds static response memory. Local HTTP connection counts are not external connections in the policy snapshot.

## Verification and limits

Actual TCP tests cover bursts of preconnected/idle/partial/disconnected clients, ordered pipelining, healthy probes, capacity refusal and recovery, immediate body refusal, duplicate origins/Host, absolute-form targets, oversized/count-limited headers, immutable preloaded assets, symlink escape refusal and startup byte/entry limits. A continuously active keepalive test distinguishes lifetime retirement from idle expiry; its temporary disabled-lifetime control is recorded in STATUS. Original browser assertions retain their five-second deadline and no automatic retries. Failure-only browser diagnostics record bounded synthetic local paths, timings, outcomes and pending requests, with nonlocal addresses redacted.

The exact local/hosted results and tested commit belong in STATUS and the PR. Browser requests are not a packaged process-tree egress trace. This change adds no live game, pairing, peer, public provider or action capability and does not clear #4/#6/#25's Windows runtime/privacy/performance acceptance.

Primary sources: [pinned tiny_http task pool](https://docs.rs/crate/tiny_http/0.12.0/source/src/util/task_pool.rs), [Hyper server guide](https://hyper.rs/guides/1/server/hello-world/), [pinned HTTP/1 builder](https://docs.rs/hyper/1.13.1/hyper/server/conn/http1/struct.Builder.html), [Tokio runtime builder](https://docs.rs/tokio/1.55.0/tokio/runtime/struct.Builder.html). [Dependency evidence](../evidence/http-transport-2026-12-21.json) records features, checksums, licenses and limits. Full release license/SBOM assembly stays in #24.
