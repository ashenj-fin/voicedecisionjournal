import {test} from 'node:test';
import assert from 'node:assert/strict';
import {latestDay,monthDays,groupDecisions,todayKey} from '../src/features/decision-calendar/calendar.js';
import {dateKey} from '../src/domain.js';
test('calendar opens latest saved date, preserving example timezone and empty fallback',()=>{
 const old={id:'a',committedAt:'2026-01-01T23:30:00Z',example:'arjun'}, newer={id:'b',committedAt:'2026-02-03T12:00:00Z'};
 assert.equal(latestDay([newer,old]),dateKey(newer));
 assert.equal(latestDay([old]),'2026-01-02');
 const now=new Date('2026-11-30T12:00:00Z');assert.equal(latestDay([],now),todayKey(now));
 assert.equal(monthDays('2024-02').keys.length,29);
 assert.equal(monthDays('2026-11').offset,6);
});
test('grouping retains every independent entry on a day in chronological order',()=>{
 const entries=[{id:'b',committedAt:'2026-11-10T12:30:00Z'},{id:'a',committedAt:'2026-11-10T12:00:00Z'},{id:'c',committedAt:'2026-12-10T12:00:00Z'}];
 const grouped=groupDecisions(entries);
 assert.deepEqual(grouped[dateKey(entries[0])].map(e=>e.id),['a','b']);
 assert.equal(Object.values(grouped).flat().length,3);
 assert.equal(entries[0].id,'b');
});
