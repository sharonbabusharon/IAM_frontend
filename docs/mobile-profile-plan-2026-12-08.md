# Mobile profile and applicant plan - 8 December 2026

## Scope

Build profile first, then the applicant review flow. Keep the cobalt theme, JavaScript/CSS, current data contracts, privacy rules and validation. Sarvesh's latest feedback takes precedence: DP in the header, journey near the top, open sections, no profile salaries. No unrelated page redesign.

## Three arrangements considered

| Option | Arrangement | Tradeoff |
| --- | --- | --- |
| A: Candidate brief | Identity, practical hiring facts, compact horizontal journey, open career detail | Best first-glance visibility. Recommended. |
| B: Journey first | Identity, large vertical journey, preferences and availability below | Strong story, but repeats the current problem: hiring facts fall below the first screen. |
| C: Two-column comparison | Current strengths beside next-opportunity preferences | Useful on desktop; narrow phone columns make long roles and locations hard to scan. |

Use A on phones, with a balanced current/next grouping on desktop. Do not shrink text or truncate critical facts to force a height target.

## Profile reading order

1. Small DP, name, role, total experience and opportunity status.
2. Hiring brief: current location and availability; next role and preferred location; workplace/employment preferences and key skills. Label current versus desired details clearly. Privacy applies to every fact.
3. Connected career snapshot near the top. Render all milestones; no expand button. On long careers use a labelled horizontal rail, with full history open below.
4. Contact/resume actions allowed by visibility, then page tabs and section jump links.
5. Open experience, current/new engagement, aspirations, skills, projects and background. Engagement follows experience. Use compact rows for facts; remove repeated decorative identity cards and duplicate action controls.
6. Keep website, social links, pronouns, completion and editing available without repeating the DP far down the page.

## Applicants

Keep the list compact and full width. Each row answers who, relevant skills, experience, location, availability and stage. Include the applied-for role when showing multiple jobs. Keep filters simple. Full-screen mobile review gains previous/next controls within the filtered list; closing returns to the existing list position and filters. Preserve API-confirmed stage changes in the integrated repo. Do not invent missing resume, profile, fit scores or candidate history.

## Acceptance checks

- At 390 x 844, identity, hiring facts and career snapshot should be visible substantially earlier than before (baseline facts start at 607px, experience at 972px, identity card 847px tall).
- Check 320, 390, 430, 768 and desktop widths. No page overflow, overlapping controls or unreadable narrow columns. Inputs stay 16px on phones; interactive targets approximately 44px.
- No collapsed profile sections. Compare page length with the old sections opened, not the misleading collapsed baseline.
- Check long names/roles/locations, multiple milestones, no photo, sparse profile, privacy, edit/save, timeline anchors and keyboard navigation.
- Applicant filters, empty states, review next/previous, stage updates and close/focus recovery must work.
- Both repos: portal checks, tests, production builds. Live review smoke test after deployment; clearly distinguish unavailable backend checks.

## References

[NN/g mobile content prioritization](https://www.nngroup.com/articles/defer-secondary-content-for-mobile/) supports leading with essential content; it does not require hiding the full profile.
[Workable candidate review](https://help.workable.com/hc/en-us/articles/115012983547-Reviewing-and-evaluating-candidates) and [candidate profile structure](https://help.workable.com/hc/en-us/articles/115012857047-Candidate-profile-in-pipeline-view-overview) inform separating the candidate brief, evidence and review actions. Their feature set is not a requirements list for Referise.

## Implemented and checked

- Built option A, using option C's next-opportunity grouping on the left for desktop. The three static layout studies are in `profile-layout-study.html`.
- DP/photo editing is in the identity header. Current location and availability lead the brief; next-role/location and workplace/employment preferences follow. Full contact values remain in Links, with compact contact actions at the top.
- All journey milestones render without an expand button. Longer careers use a horizontal rail; full experience remains open below. Timeline links still target the corresponding experience or education section.
- Responsibilities, engagement, aspirations and all skill groups are open. Removed the redundant full-skills modal/control and lower duplicate identity card. Salary amounts remain out of the profile; removed legacy current/expected salary rows and export fields from the integrated applicant dossier as well.
- Applicant review has previous/next controls over the filtered set captured when opened. The integrated queue updates from successful API responses; backend stage values and request guards are preserved. The review list identifies the applied-for job when showing all jobs.

### Browser evidence

At 390 x 844 on the sample owner profile, before the long-content test:

| Measure | Before | After |
| --- | ---: | ---: |
| First hiring facts, distance from page top | 607px | 217px |
| Identity card height | 847px | 644px |
| Experience start | 972px | 767px |

The identity card is approximately 24% shorter. This does not claim the whole page is shorter than the old collapsed page: all supporting content is now open. The pre-change fully expanded page comparison could not be completed because its browser inspection timed out.

Checked 320, 390, 430, 768 and 1440px widths. Long candidate name/title, four milestones, no uploaded photo, header photo editor, profile save, timeline anchor, private public contact/resume, all skills visible and no closed overview sections were checked. The timeline rail may scroll horizontally; the page itself did not overflow.

Applicant checks: 320px full-screen review, next/previous boundaries, a one-result filtered queue, retained search/stage filters, close restoring focus to the opening row, no-results/reset and no browser console errors. Existing sample data is explicitly labelled; no real candidate action was performed.

Both repositories passed Svelte checks (0 errors/warnings), portal tests (55 review / 56 integrated) and production builds. The integrated backend's authenticated profile/applicant transactions were not exercised. Existing Svelte/Kit export warnings remain unchanged.
