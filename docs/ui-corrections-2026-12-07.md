# Recruiter-first mobile review

Source: Sarvesh's meeting notes and the [UI/UX corrections document](https://docs.google.com/document/d/164iP92inEs9WmqGUqbYvtDB6HRtrdkwXYznT5czXLFE/edit), checked on 7 December 2026.

## Profile and screening

- Profile opens with role, experience, skills, current/preferred locations, target roles, availability and work preferences. Public visibility rules still apply.
- Salary and hourly compensation are removed from profile display, editor and visibility controls. Existing stored values and application contracts are preserved.
- Experience follows the summary. The decorative timeline and detailed engagement cards expand on demand. Projects use compact mobile rows; the portrait moves below career details.
- Applicants use the full workspace width, compact candidate rows and an on-demand detail dialog. Search, filters, stage changes and CSV export remain available.
- Workplace filters start collapsed and show the selected options in their summary.

These layout changes were ported to IAM_frontend without replacing its API stores, authentication, résumé access or server-side stage updates.

## New document additions

The review site shows sample application-action rates on the profile, posting analytics and job pages. Free is red; premium is gold. Premium uses only applications with a match above 70%, not 70% or more. An application counts once when moved beyond New, including rejection. No applications means no rate, rather than 0% or 100%.

The 1200 × 630 PNG cards in `static/share` cover the sample profile and 12 sample jobs. Server-rendered Open Graph and Twitter metadata refer to those cards. They show sample aggregates, not browser-local edits. New local drafts do not get published social cards. Social platforms may cache older cards.

The connected repository still needs a backend contract for unique acted-on application counts, eligible premium counts, period boundaries and public recruiter aggregates. Do not reuse sample response rates or PNGs for real people. Real social cards must be generated from authorized server data.

## Verification

- Review: 37 portal tests; integrated: 38 portal tests.
- Both: `check:portal` reports zero errors/warnings; production builds pass.
- Browser checks: profile at 320px/390px, applicants at 390px/1440px, applicant detail/stage updates and empty filters, workplace expansion/selection at 320px. These are viewport checks, not physical iPhone/Safari certification.
- HTTP checks: profile, public profile, preferences, applicants, jobs, job detail and sharing return 200 locally. Profile/job Open Graph images return PNGs.
- The full strict `npm run check` and the previously unavailable backend service are not claimed as verified.

## Confirm with Sarvesh

The document says “pro**** tab” when requesting a jobs/views share card. This is provisionally treated as the profile page. Does he mean the profile, or specifically its Jobs posted tab?
