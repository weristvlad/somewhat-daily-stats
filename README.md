# Somewhat Daily Stats

A **plugin for [Somewhat Tasks](https://github.com/somewhat-industries/somewhat-tasks)**
that shows what you got done — today and this week. The first reference plugin
for the Somewhat plugin ecosystem.

> 🛠️ Vibecoded, like its parent app. Help welcome.

It reads your self-hosted sync server's REST API (`/api/tasks`), so it sees the
same tasks as every device, and runs **completely separately** from the app —
zero dependencies, Node 18+ built-ins only.

## What it shows

**Today**
- ✅ Tasks completed · 🆕 created · ⏰ overdue cleared · 📥 still open
- ⚡ How fast you finished (avg + fastest time from created → done)

**This week**
- A 7-day completion bar chart
- Total completed, daily average, busiest day
- 🔥 Current streak (consecutive days with ≥1 completion)
- Average time-to-done across the week

## Use it

Get your **API key** from the Somewhat Tasks admin panel (`/admin`), then:

```bash
export SOMEWHAT_URL=https://tasks.weristvlad.de
export SOMEWHAT_API_KEY=your-key

node cli.mjs        # one-shot report in the terminal
node serve.mjs      # web dashboard at http://localhost:8990 (auto-refreshes)
node test.mjs       # run the unit tests
```

## How it works (and how to write your own plugin)

A Somewhat plugin is anything that talks to the server's documented API:

```
GET  /api/tasks?status=all      → { tasks: [ { id, title, status, when,
                                   notes, scheduled_date, due_date,
                                   completed_at, created_at, project_id } ] }
POST /api/tasks                 { title, when?, notes? }
POST /api/tasks/done            { id }
POST /api/tasks/delete          { id }
```

That's the whole contract. `stats-core.mjs` is pure (tasks in → summary out) so
it's trivial to test or embed elsewhere; `api.mjs` is the thin HTTP client;
`cli.mjs` / `serve.mjs` are two front-ends over the same core. Fork this as a
template for your own plugin.

## License

MIT.
