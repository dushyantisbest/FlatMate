# Run the FlatMate review demo on Windows

Start your normally configured FlatMate checkout on port 8008:

```powershell
$env:ENABLE_MATCH_METRICS = "true"
npm start
```

In a second terminal run `docker compose -f monitoring/compose.yaml up -d`. Open http://localhost:8008/groups and http://localhost:3001/d/flatmate-matching. Grafana's initial local credentials are admin/admin. Follow the first-login prompt.

Submit the default form, then change sleep to Late, cleaning to Weekly and guests to Often. Expand each pair for the exact point breakdown. With the default budget, a monthly rent of 60000 yields no group. Six fictional candidates are used. An exact lifestyle preference match earns full points, adjacent choices earn half and opposite choices earn zero.

Grafana refreshes every five seconds. Submit several searches after Prometheus starts scraping. The dashboard shows totals by operation, failures and the mean duration over one minute. For an HTTP 400 example run `curl.exe -X POST http://localhost:8008/groups`. A valid empty result counts as success. The counters measure one app process and reset when it restarts. Run this demo locally on a long-running Node process.

Run tests with `node --test test/matching.test.js`. Stop monitoring with `docker compose -f monitoring/compose.yaml down`.
