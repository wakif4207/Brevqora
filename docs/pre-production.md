# Pre-production checklist

## Implemented in this workspace

| Item | Status |
| --- | --- |
| 1. Browser caching | Public quote/news responses use short-lived browser and session caches. Server responses also have short cache lifetimes. |
| 2. Parallel API calls | The quote endpoint already fetches symbols concurrently. Independent browser requests may run concurrently. |
| 3. Virtual scrolling | Market instruments and responsive news rows use measured virtual lists. |
| 4. Duplicate requests | Browser and server requests share in-flight promises. |
| 14. Exponential backoff | Public browser requests retry transient failures twice with jitter. |
| 17. Backpressure | Browser public requests have a two-request concurrency limit. Distributed backpressure remains unconfigured. |
| 18. Graceful shutdown | The local preview runner drains requests on termination, with a 20-second deadline. |
| 19. React error boundaries | The app has a recovery screen with a retry action. |
| 21. Uptime alerts | A separate local monitor logs availability changes and supports a nonzero exit code for a failed one-shot check. External alert delivery is unconfigured. |
| 23. Load test | A bounded loopback benchmark was run against the preview HTML. It is not a production capacity test. |

## Unimplemented or environment-dependent

- Items 5–11 remain unimplemented in this session.
- Item 12 requires a hosting platform and deployment configuration.
- Items 13, 16 and 22 require a database and migration workflow. The current app stores demo data locally.
- Item 15 requires an object-storage service if server-side file persistence is introduced.
- Item 20 requires a background job queue. No job queue is currently present.
- Distributed request limits, production monitoring and external alert delivery require deployment infrastructure.

## Local checks

Run npm run build, then npm run preview:graceful in a separate terminal. Run npm run benchmark and npm run uptime -- --once while the preview is running. The benchmark defaults to the local preview URL and accepts a loopback BENCH_URL. The uptime monitor accepts UPTIME_URL and logs transitions every 30 seconds.

The benchmark used 8 concurrent clients for 160 requests to the local preview HTML. Results vary by machine and do not measure upstream data services or production infrastructure.