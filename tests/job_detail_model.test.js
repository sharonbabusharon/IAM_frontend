import { test } from 'node:test';
import assert from 'node:assert/strict';
import { job_details, compare_skills, apply_label } from '../src/lib/portal/job_detail_model.js';
import { render_markdown } from '../src/lib/portal/markdown.js';

test('job overview distinguishes missing values from zero and resolves locations', () => {
  const missing = job_details({});
  assert.equal(missing.experience, 'Not specified');
  assert.equal(missing.rounds, 'Not specified');
  assert.equal(missing.posted, 'Not specified');
  const details = job_details({ min_experience: 0, rounds: 0, vacancies: 0, posted: 0, location_ids: ['a', 'a'], work_modes: ['Remote', 'Hybrid'], work_types: ['Full-time'], notice_periods: ['Immediate'] }, () => 'Bengaluru');
  assert.equal(details.experience, 'No minimum experience');
  assert.equal(details.rounds, '0 rounds');
  assert.equal(details.vacancies, '0');
  assert.equal(details.posted, 'Today');
  assert.equal(details.location, 'Bengaluru');
  assert.equal(details.mode, 'Remote · Hybrid');
  assert.equal(details.type, 'Full-time');
  assert.equal(details.notice, 'Immediate');
  assert.equal(job_details({ worldwide: true, location: 'India' }).location, 'Worldwide remote');
});

test('description keeps grouped lists and escapes employer HTML', () => {
  const details = job_details({ responsibilities: ['Build things', 'Review work'], requirements: ['<script>alert(1)</script>'] });
  const html = render_markdown(details.description);
  assert.equal((html.match(/<ul>/g) || []).length, 2);
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.equal(job_details({ description: ' Employer description ', responsibilities: ['Other'] }).description, 'Employer description');
  assert.equal(job_details({ rounds: 4, interview_stages: ['Screening'] }).rounds, '1 round');
});

test('skill overlap ignores case, whitespace and duplicate requirements', () => {
  assert.deepEqual(compare_skills([' React ', 'react', 'CSS', ''], ['REACT']), { present: ['react'], missing: ['CSS'], total: 2, score: 50 });
  assert.deepEqual(compare_skills([], ['CSS']), { present: [], missing: [], total: 0, score: null });
  assert.equal(compare_skills(['React', 'CSS', 'HTML'], ['CSS']).score, 33);
});

test('apply labels respect unavailable states before application method', () => {
  assert.equal(apply_label({ closed: true, application: 'External' }), 'Applications closed');
  assert.equal(apply_label({ applied: true }), 'Applied');
  assert.equal(apply_label({ preview: true }), 'Apply · preview');
  assert.equal(apply_label({ application: 'External' }), 'Apply on company site');
  assert.equal(apply_label({ application: 'Email' }), 'Apply by email');
  assert.equal(apply_label({}), 'Easy apply');
});
