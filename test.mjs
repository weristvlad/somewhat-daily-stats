#!/usr/bin/env node
// Unit tests for the stats computation (pure, no network).
import { computeStats, humanDuration } from './stats-core.mjs';

let passed = 0, failed = 0;
const check = (n, c) => { c ? (passed++, console.log('  ✓ ' + n)) : (failed++, console.log('  ✗ ' + n)); };

const DAY = 86400000;
const now = new Date('2026-06-10T12:00:00').getTime();
const todayStart = new Date('2026-06-10T00:00:00').getTime();

const tasks = [
  // completed today, took 2h
  { id: 'a', status: 'completed', created_at: todayStart + 9 * 3600000, completed_at: todayStart + 11 * 3600000 },
  // completed today, took 30m, was overdue (due yesterday)
  { id: 'b', status: 'completed', created_at: todayStart - DAY, due_date: todayStart - DAY, completed_at: todayStart + 8 * 3600000 },
  // completed 2 days ago
  { id: 'c', status: 'completed', created_at: todayStart - 3 * DAY, completed_at: todayStart - 2 * DAY + 3600000 },
  // created today, still open
  { id: 'd', status: 'open', created_at: todayStart + 7 * 3600000 },
  // open from before
  { id: 'e', status: 'open', created_at: todayStart - 5 * DAY },
];

const s = computeStats(tasks, now);

check('completed today = 2', s.today.completed === 2);
check('created today = 2 (a, d)', s.today.created === 2);
check('still open = 2', s.today.stillOpen === 2);
check('overdue cleared today = 1', s.today.overdueCleared === 1);
check('avg speed > 0', s.today.avgSpeedMs > 0);
check('week total completed = 3', s.week.total === 3);
check('week perDay has 7 days', s.week.perDay.length === 7);
check('streak >= 1 (completed today)', s.week.streak >= 1);
check('humanDuration formats hours', humanDuration(2 * 3600000) === '2h 0m');
check('humanDuration formats minutes', humanDuration(30 * 60000) === '30m');
check('empty input is safe', computeStats([], now).today.completed === 0);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
