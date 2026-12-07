# Job details cleanup — 7 December 2026

Reference: Sarvesh's `JD page.html`, supplied in Downloads. The Gemini share opened, but its embedded preview was blank; the HTML was the usable desktop/mobile reference.

## Information order

- Listing activity, title, company and short summary.
- Salary, location, workplace and experience together, followed by notice, relocation, application method, vacancies and posting date.
- Responsibilities and requirements, profile skill comparison, interview stages, then company and poster.
- Apply, Save and Share remain visible while scrolling. The desktop checklist is omitted on mobile to avoid repeating information.

Company information appears once. The original salary range remains visible beside the converted maximum. Missing values are labelled rather than replaced with invented experience, interview stages or activity counts. Sample activity and exchange rates remain labelled in the review site.

## Behaviour

Skill chips support add and remove. Match percentages count unique, case-insensitive required skills. The integrated repository retains its existing skill API, busy guard and rollback on failed saves. Signed-out visitors get a sign-in link; recruiters' posting previews show required skills without presenting the recruiter's own score as a candidate match.

Existing application routes, saved-job storage, sharing and management handlers remain connected. Cancelling native sharing in the integrated site no longer copies the link anyway. The candidate-preview action bar stays inside its dialog; no job is published during inspection.

“Ask referral” is omitted at Sharon's request. No referral request or fake success interaction was added.

## Verification

- Portal Svelte checks: zero errors/warnings in both repositories.
- Portal tests: 41 in the review repository, 42 in the integrated repository, including four new tests for job-detail data and action states.
- Production builds pass. Existing SvelteKit/Svelte compatibility export warnings remain; no framework upgrade is included here.
- Browser checks at 320, 390, 768 and desktop widths: overview, skills, anchored sections and action-bar layout. No document-level horizontal overflow in the checked narrow/tablet views.
- Add/remove skills, reload persistence, save toggle, currency conversion, application entry, sharing entry and candidate-preview dialog dismissal checked in the review site.
- Footer and notification clearance added for the fixed action bar.

Live authenticated backend submissions and payments were not exercised. They still require the working backend and a suitable test account. Review interactions stay local and are not employer submissions.
