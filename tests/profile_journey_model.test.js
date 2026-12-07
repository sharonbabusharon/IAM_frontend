import { test } from 'node:test';
import assert from 'node:assert/strict';
import { profile_milestones, journey_date } from '../src/lib/portal/profile_journey_model.js';

test('education and employment share chronological order without losing source anchors', () => {
  const profile = {
    education: [{ degree: 'Masters', end: '2022' }, { degree: 'Bachelors', end: '2017' }],
    experiences: [
      { company: 'New', title: 'Lead', start: '2023-02', current: true },
      { company: 'First', title: 'Designer', start: '2018-03', end: '2021-02' },
    ],
  };
  const original = structuredClone(profile);
  const steps = profile_milestones(profile);
  assert.deepEqual(steps.map(s => s.title), ['Bachelors', 'Designer', 'Masters', 'Lead']);
  assert.equal(steps[1].href, '#experience-1');
  assert.equal(steps[3].href, '#experience-0');
  assert.equal(steps[3].current, true);
  assert.equal(steps[3].date, 'Feb 2023 — Present');
  assert.deepEqual(profile, original);
});

test('promotions inside an employer remain separate milestones', () => {
  const steps = profile_milestones({ experiences: [{ company: 'Team', start: '2020-01', current: true, roles: [
    { title: 'Senior', start: '2023-04', promoted: true },
    { title: 'Junior', start: '2020-01', end: '2023-03' },
  ] }] });
  assert.deepEqual(steps.map(s => s.title), ['Junior', 'Senior']);
  assert.equal(steps[1].badge, 'Promotion');
  assert.equal(steps[0].current, false);
  assert.equal(steps[1].current, true);
  assert.equal(new Set(steps.map(s => s.id)).size, 2);
});

test('review promotion fields work without inventing an invalid promotion', () => {
  const entry = { company: 'Team', title: 'Lead', promoted_from: 'Designer', promotion_date: '2024-01', start: '2020-05', current: true };
  const steps = profile_milestones({ experiences: [entry] });
  assert.deepEqual(steps.map(s => s.title), ['Designer', 'Lead']);
  assert.equal(steps[0].current, false);
  assert.equal(steps[1].kind, 'promotion');
  assert.equal(profile_milestones({ experiences: [{ ...entry, promotion_date: '2010-01' }] }).length, 1);
});

test('missing dates and ended roles do not become current roles or inferred career breaks', () => {
  const steps = profile_milestones({ experiences: [
    { company: 'Earlier', title: 'Designer', start: '2012', end: '2013', current: true },
    { company: 'Later', title: 'Lead', start: '2024-01', end: '2025-04' },
    { company: 'Undated' },
  ] });
  assert.equal(steps.length, 3);
  assert.ok(steps.every(s => !s.current));
  assert.equal(steps[2].date, 'Date not added');
  assert.equal(journey_date('2020-13'), 'Date not added');
  assert.equal(journey_date('2020'), '2020');
  assert.deepEqual(profile_milestones(), []);
});
