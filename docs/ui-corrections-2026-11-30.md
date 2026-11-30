# November UI corrections

Source: [UI/UX corrections](https://docs.google.com/document/d/164iP92inEs9WmqGUqbYvtDB6HRtrdkwXYznT5czXLFE/edit), including the profile, posting, job detail and company updates on pages 18–38.

Implemented in both frontends:

- Current and preferred engagement cards above background, field privacy placeholders, public completeness bar independent of employment, square avatar, header social strip and posting activity link.
- Simpler skill editing, project editing, résumé upload in the profile editor, and a shared header without the Post a job CTA.
- Full-width activity and posted-job tabs. Company and poster listings reuse search filters and cards with a fixed scope that survives reset.
- Free posts cannot link a company. Added vacancy counts, predictive title/skill inputs, detailed interview stages with derived counts, and removable description headings.
- Candidate preview and job detail share one layout. Currency conversion, original salary, posting statistics, skill matching and paid-poster details are grouped in that layout.
- Employment claim detail review for admin/HR, plus date-based joining/leaving and hiring/turnover charts. Leaving dates identify past employees; current employment uses the current-work checkbox. Department grouping remains the existing workforce view; reporting-line editing is deferred as permitted by the document.

The review repository uses browser-local sample records. Its actions do not create real jobs, payments or employment approvals.

## Backend coordination

The integrated repository preserves the existing API calls and authorization. These additions need server support and were not verified against a running backend:

- Persist and return `vacancies` and `interview_details` (`title`, `description`, `duration`). The existing string-array `interview_stages` is still sent for compatibility.
- Persist/redact the new engagement privacy fields; the UI warns when a privacy response does not retain the selected setting. Server-side redaction is still required.
- Public profiles must expose the correct `user_id`/`recruiter_id` for scoped job search. Without one, no unscoped search is made.
- Member records need full employment/role/promotion details and start/end dates. Missing fields display as unavailable; the UI does not manufacture them. HR authorization must be enforced by the member/approval endpoints.
- Public posting analytics need aggregate `posting_records`, including above-70% matched views and applications. The integrated view displays an unavailable state instead of sample numbers when these are absent.

## Checks

Both portal Svelte checks: zero errors and warnings. Existing portal tests plus four new rule tests pass. Production builds checked. Ten affected routes checked at 390px and 1440px: no page JavaScript errors or horizontal document overflow. Screenshots inspected for profile, job detail and company analytics; job statistic contrast corrected.

Backend integration tests require Docker, the Go API and seeded Postgres. They could not run in this environment (`docker` is unavailable); those results are not counted as passing.
