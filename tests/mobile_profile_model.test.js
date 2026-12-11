import test from 'node:test';
import assert from 'node:assert/strict';
import { career_entries, career_dates, about_parts, posting_conversion } from '../src/lib/portal/mobile_profile_model.js';

test('career pathway preserves multiple roles, achievements and the verification target', () => {
  const input = { experiences: [{ company: 'Acme', start: '2020-01', current: true, verification: 'Verified', roles: [
    { title: 'Designer', start: '2020-01', end: '2023-01', responsibilities: 'Earlier work', achievements: ['A launch'] },
    { title: 'Lead', start: '2023-01', responsibilities: 'Current work', promoted: true },
  ] }] };
  const rows = career_entries(input);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].title, 'Lead');
  assert.equal(rows[0].current, true);
  assert.equal(rows[0].verification, 'Verified');
  assert.equal(rows[1].current, false);
  assert.equal(rows[1].experience_index, 0);
  assert.deepEqual(rows[1].achievements, ['A launch']);
  assert.equal(input.experiences[0].roles[0].title, 'Designer');
});
test('preview promotions remain two distinct career milestones', () => {
  const rows = career_entries({ experiences: [{ title: 'Lead', promoted_from: 'Designer', promotion_date: '2023-01', start: '2020-01', current: true, description: 'Leading design' }] });
  assert.equal(rows[0].title, 'Lead');
  assert.equal(rows[0].description, 'Leading design');
  assert.equal(rows[1].title, 'Designer');
  assert.equal(rows[1].end, '2023-01');
});
test('duration handles ongoing roles and does not invent durations for missing dates', () => {
  assert.equal(career_dates({ start: '2023-03', current: true }, new Date(2026,11,8)), 'Mar 2023 – Present · 3 yrs 9 mos');
  assert.equal(career_dates({ start: '2020', end: '2024' }), '2020 – 2024');
  assert.equal(career_dates({ start: '2020-99', end: '2024-02' }), 'Date not added – Feb 2024');
});
test('about quote and remaining text preserve the complete user content', () => {
  const text = 'I build useful things.\n\nI care about accessibility. Another sentence.';
  const parts = about_parts(text);
  assert.equal(parts.quote, 'I build useful things.');
  assert.equal(parts.rest, 'I care about accessibility. Another sentence.');
  assert.deepEqual(about_parts(''), {quote:'',rest:''});
});
test('analytics distinguish unavailable conversion from measured zero and exclude old records', () => {
  assert.equal(posting_conversion(), null);
  assert.equal(posting_conversion([{age:2,tier:'Premium',matched_views:20,matched_applications:0}]), 0);
  assert.equal(posting_conversion([{age:2,tier:'Premium',matched_views:40,matched_applications:5},{age:100,tier:'Premium',matched_views:40,matched_applications:40}]),12.5);
});

test('profile highlights only show analytics that help the reader', async () => {
  const { profile_highlights } = await import('../src/lib/portal/mobile_profile_model.js');
  const tab_href = (tab) => `/profile?public=1&tab=${tab}`;
  const seeker = profile_highlights({ views: 62, action_rates: [], tab_href, public_view: true });
  assert.deepEqual(seeker.map((item) => [item.id, item.href]), [['views', '/profile?public=1&tab=activity']]);
  assert.deepEqual(profile_highlights({ views: 3, public_view: true }), []);
  assert.deepEqual(profile_highlights({ views: 3 }).map((item) => item.value), ['3']);
  const rates = [{ tier: 'Free', applications: 22, acted: 18, rate: 81.8 }, { tier: 'Premium', applications: 48, acted: 42, rate: 87.5 }];
  const recruiter = profile_highlights({ views: 0, action_rates: rates, tab_href, public_view: true });
  assert.deepEqual(recruiter.map((item) => [item.id, item.value, item.href]), [['response', '86%', '/profile?public=1&tab=activity&analytics=jobs']]);
  assert.deepEqual(profile_highlights({ action_rates: [{ tier: 'Free', applications: 1, acted: 1, rate: 100 }] }), []);
  assert.deepEqual(profile_highlights({}), []);
});

test('recruiter action rates need acted counts and use matched applications for premium', async () => {
  const { recruiter_action_rates } = await import('../src/lib/portal/mobile_profile_model.js');
  const records = [
    { age: 10, tier: 'Free', applications: 22, acted_applications: 18 },
    { age: 20, tier: 'Premium', applications: 90, matched_applications: 48, matched_acted_applications: 42 },
    { age: 120, tier: 'Free', applications: 50, acted_applications: 0 },
  ];
  assert.deepEqual(recruiter_action_rates(records).map((row) => row.rate), [81.8, 87.5]);
  assert.deepEqual(recruiter_action_rates([{ age: 5, tier: 'Free', applications: 10 }]).map((row) => row.rate), [null, null]);
  assert.deepEqual(recruiter_action_rates().map((row) => row.rate), [null, null]);
});
