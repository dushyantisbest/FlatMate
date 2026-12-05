// Fixed labels keep personal data and search text out of Prometheus.
const operations = new Map();
export function observeMatch(operation) {
  const counts = { success: 0, failed: 0, seconds: 0 };
  operations.set(operation, counts);
  return (req, res, next) => {
    const start = process.hrtime.bigint();
    let recorded = false;
    function record() {
      if (recorded) return;
      recorded = true;
      const ok = res.writableFinished && res.statusCode < 400;
      counts[ok ? "success" : "failed"]++;
      counts.seconds += Number(process.hrtime.bigint() - start) / 1e9;
    }
    res.once("finish", record);
    res.once("close", record);
    next();
  };
}

export function metrics(req, res) {
  const lines = ["# TYPE flatmate_match_requests_total counter"];
  for (const [operation, counts] of operations) {
    for (const outcome of ["success", "failed"]) {
      lines.push(`flatmate_match_requests_total{operation="${operation}",outcome="${outcome}"} ${counts[outcome]}`);
    }
  }
  lines.push("# TYPE flatmate_match_duration_seconds_total counter");
  for (const [operation, counts] of operations) {
    lines.push(`flatmate_match_duration_seconds_total{operation="${operation}"} ${counts.seconds}`);
  }
  res.set("Content-Type", "text/plain; version=0.0.4; charset=utf-8").send(lines.join("\n") + "\n");
}
