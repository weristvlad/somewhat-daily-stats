#!/usr/bin/env node
// Serves a small web dashboard of your Somewhat Tasks stats. Computes
// server-side (so no CORS / no key in the browser) and auto-refreshes.
//   SOMEWHAT_URL=… SOMEWHAT_API_KEY=… node serve.mjs   →  http://localhost:8990
import http from 'node:http';
import { fetchTasks } from './api.mjs';
import { computeStats, humanDuration } from './stats-core.mjs';

const PORT = parseInt(process.env.PORT || '8990', 10);
const url = process.env.SOMEWHAT_URL;
const key = process.env.SOMEWHAT_API_KEY;

function page(s, error) {
  if (error) return `<!doctype html><meta charset=utf-8><body style="font:16px system-ui;padding:40px;color:#c0392b">Error: ${error}</body>`;
  const max = Math.max(1, ...s.week.perDay.map((d) => d.count));
  const bars = s.week.perDay.map((d) => `
    <div class="col"><div class="bar" style="height:${(d.count / max) * 100}%" title="${d.count}"></div><div class="lbl">${d.label}</div><div class="n">${d.count}</div></div>`).join('');
  const stat = (n, l) => `<div class="stat"><div class="big">${n}</div><div class="k">${l}</div></div>`;
  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="60">
<title>Somewhat Stats</title><style>
:root{--bg:#fbfbfa;--card:#fff;--ink:#1c1c1e;--mut:#6a6a70;--line:rgba(20,20,25,.1);--accent:#3b7bd4}
@media(prefers-color-scheme:dark){:root{--bg:#1c1c1e;--card:#262629;--ink:#f2f2f0;--mut:#9a9aa0;--line:rgba(255,255,255,.12)}}
*{box-sizing:border-box}body{margin:0;font:16px -apple-system,system-ui,sans-serif;background:var(--bg);color:var(--ink)}
.wrap{max-width:720px;margin:0 auto;padding:32px 20px 60px}
h1{font-size:26px;font-weight:600;letter-spacing:-.02em}h2{font-size:13px;text-transform:uppercase;letter-spacing:.05em;color:var(--mut);margin:28px 0 10px}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.stat{text-align:center}.big{font-size:30px;font-weight:600}.k{font-size:12px;color:var(--mut);margin-top:2px}
.chart{display:flex;align-items:flex-end;gap:10px;height:160px;padding-top:10px}
.col{flex:1;display:flex;flex-direction:column;align-items:center;height:100%;justify-content:flex-end}
.bar{width:60%;min-height:3px;background:var(--accent);border-radius:6px 6px 0 0;transition:height .4s ease}
.lbl{font-size:12px;color:var(--mut);margin-top:6px}.n{font-size:12px;font-weight:600}
.row{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--line)}.row:last-child{border-bottom:0}
.mut{color:var(--mut)}
</style></head><body><div class="wrap">
<h1>✦ Daily Stats</h1>
<h2>Today</h2>
<div class="card"><div class="grid">
  ${stat(s.today.completed, 'Completed')}${stat(s.today.created, 'Created')}
  ${stat(s.today.overdueCleared, 'Overdue cleared')}${stat(s.today.stillOpen, 'Still open')}
</div>${s.today.completed ? `<div class="row" style="margin-top:14px"><span class="mut">Avg time to done</span><span>${humanDuration(s.today.avgSpeedMs)}</span></div><div class="row"><span class="mut">Fastest</span><span>${humanDuration(s.today.fastestMs)}</span></div>` : ''}</div>
<h2>This week</h2>
<div class="card"><div class="chart">${bars}</div>
<div class="row" style="margin-top:14px"><span class="mut">Total completed</span><span>${s.week.total}</span></div>
<div class="row"><span class="mut">Daily average</span><span>${s.week.dailyAverage}</span></div>
<div class="row"><span class="mut">Busiest day</span><span>${s.week.busiestDay}</span></div>
<div class="row"><span class="mut">Current streak</span><span>${s.week.streak} day${s.week.streak === 1 ? '' : 's'} 🔥</span></div>
${s.week.avgSpeedMs ? `<div class="row"><span class="mut">Avg time to done</span><span>${humanDuration(s.week.avgSpeedMs)}</span></div>` : ''}</div>
<p class="mut" style="font-size:12px;margin-top:24px">Somewhat Tasks · daily-stats plugin · refreshes every minute</p>
</div></body></html>`;
}

http.createServer(async (req, res) => {
  if (req.url === '/healthz') { res.end('ok'); return; }
  try {
    const s = computeStats(await fetchTasks(url, key));
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'x-content-type-options': 'nosniff' });
    res.end(page(s));
  } catch (e) {
    res.writeHead(502, { 'content-type': 'text/html; charset=utf-8' });
    res.end(page(null, e.message));
  }
}).listen(PORT, () => console.log(`Somewhat daily-stats on http://localhost:${PORT}`));
