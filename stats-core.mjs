// Pure stats computation for Somewhat Tasks — no I/O, easy to test.
// Input: an array of tasks (as returned by GET /api/tasks?status=all) and a
// "now" timestamp (ms). Output: a daily + weekly summary.

const DAY = 24 * 60 * 60 * 1000;

const startOfDay = (ms) => {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

function median(nums) {
  if (!nums.length) return 0;
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
}

/// Human duration: 2h 15m, 3d 4h, 45m, 12s.
export function humanDuration(ms) {
  if (ms <= 0) return '0m';
  const s = Math.round(ms / 1000);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d) return `${d}d ${h}h`;
  if (h) return `${h}h ${m}m`;
  if (m) return `${m}m`;
  return `${s}s`;
}

export function computeStats(tasks, now = Date.now()) {
  const t = Array.isArray(tasks) ? tasks : [];
  const dayStart = startOfDay(now);
  const weekStart = dayStart - 6 * DAY; // last 7 calendar days incl. today

  const completed = t.filter((x) => x.status === 'completed' && x.completed_at);
  const open = t.filter((x) => x.status === 'open');

  // ---- today ----
  const completedToday = completed.filter((x) => x.completed_at >= dayStart);
  const createdToday = t.filter((x) => x.created_at && x.created_at >= dayStart);
  const speeds = completedToday
    .filter((x) => x.created_at && x.completed_at >= x.created_at)
    .map((x) => x.completed_at - x.created_at);
  const overdueClearedToday = completedToday.filter((x) => {
    const due = x.due_date || x.scheduled_date;
    return due && x.completed_at > startOfDay(due) + DAY; // completed after its day ended
  });

  // ---- week ----
  const perDay = [];
  for (let i = 6; i >= 0; i--) {
    const d = dayStart - i * DAY;
    perDay.push({
      day: d,
      label: new Date(d).toLocaleDateString(undefined, { weekday: 'short' }),
      count: completed.filter((x) => startOfDay(x.completed_at) === d).length,
    });
  }
  const weekTotal = perDay.reduce((n, x) => n + x.count, 0);
  const busiest = perDay.reduce((a, b) => (b.count > a.count ? b : a), perDay[0]);
  const weekSpeeds = completed
    .filter((x) => x.completed_at >= weekStart && x.created_at && x.completed_at >= x.created_at)
    .map((x) => x.completed_at - x.created_at);

  // streak: consecutive days ending today with >=1 completion
  let streak = 0;
  for (let i = 0; ; i++) {
    const d = dayStart - i * DAY;
    if (completed.some((x) => startOfDay(x.completed_at) === d)) streak++;
    else break;
  }

  return {
    generatedAt: now,
    today: {
      completed: completedToday.length,
      created: createdToday.length,
      avgSpeedMs: speeds.length ? Math.round(speeds.reduce((a, b) => a + b, 0) / speeds.length) : 0,
      medianSpeedMs: median(speeds),
      fastestMs: speeds.length ? Math.min(...speeds) : 0,
      overdueCleared: overdueClearedToday.length,
      stillOpen: open.length,
    },
    week: {
      total: weekTotal,
      perDay,
      busiestDay: busiest && busiest.count ? busiest.label : '—',
      avgSpeedMs: weekSpeeds.length ? Math.round(weekSpeeds.reduce((a, b) => a + b, 0) / weekSpeeds.length) : 0,
      dailyAverage: Math.round((weekTotal / 7) * 10) / 10,
      streak,
    },
  };
}
