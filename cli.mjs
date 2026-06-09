#!/usr/bin/env node
// Prints today's + this week's Somewhat Tasks stats to the terminal.
//   SOMEWHAT_URL=… SOMEWHAT_API_KEY=… node cli.mjs
import { fetchTasks } from './api.mjs';
import { computeStats, humanDuration } from './stats-core.mjs';

const url = process.env.SOMEWHAT_URL;
const key = process.env.SOMEWHAT_API_KEY;

const bar = (n, max) => '█'.repeat(max ? Math.round((n / max) * 16) : 0).padEnd(16, '·');

try {
  const s = computeStats(await fetchTasks(url, key));
  const max = Math.max(1, ...s.week.perDay.map((d) => d.count));
  const L = '─'.repeat(40);
  console.log(`\n  ✦ Somewhat Tasks — Daily Stats\n  ${L}`);
  console.log(`  TODAY`);
  console.log(`    Completed         ${s.today.completed}`);
  console.log(`    Created           ${s.today.created}`);
  console.log(`    Overdue cleared   ${s.today.overdueCleared}`);
  console.log(`    Still open        ${s.today.stillOpen}`);
  if (s.today.completed) {
    console.log(`    Avg time to done  ${humanDuration(s.today.avgSpeedMs)}`);
    console.log(`    Fastest           ${humanDuration(s.today.fastestMs)}`);
  }
  console.log(`\n  THIS WEEK\n  ${L}`);
  for (const d of s.week.perDay) {
    console.log(`    ${d.label.padEnd(4)} ${bar(d.count, max)} ${d.count}`);
  }
  console.log(`    ${L}`);
  console.log(`    Total ${s.week.total} · avg ${s.week.dailyAverage}/day · busiest ${s.week.busiestDay}`);
  console.log(`    Current streak: ${s.week.streak} day${s.week.streak === 1 ? '' : 's'} 🔥`);
  if (s.week.avgSpeedMs) console.log(`    Avg time to done (week): ${humanDuration(s.week.avgSpeedMs)}`);
  console.log('');
} catch (e) {
  console.error('Error:', e.message);
  process.exit(1);
}
