# Mobile screening UX - 7 December 2026

The profile should answer a recruiter's first questions before presenting the full career history. Applicant lists should support quick comparison and review without a large page introduction.

## Changes

- Profile: name, role, experience, key skills, current/preferred location, availability and next role are grouped at the top. Workplace and employment preferences remain visible. Public visibility controls still apply.
- Experience stays above engagement and background. Role titles, companies and dates remain visible; responsibilities and achievements expand on demand. The visual timeline follows the employment list.
- Activity, posted jobs and preferences use a compact identity header. The overview no longer repeats recruiter response statistics.
- Applicants: compact rows show identity, skills, experience/location, notice and stage. The name opens the review panel; on phones the panel fills the screen. Additional skills remain accessible.
- Integrated applicants: secondary filters/sort are collapsible with active selections in the summary. A stage change is shown only after API success, repeated clicks are disabled while saving, and the current stage filter is reapplied.
- Job search: reduced mobile introduction, search field padding and card spacing.
- Company tabs: on mobile, jobs/culture/products/team use a compact company identity instead of repeating the large cover banner. Overview retains the cover.
- Shared workspace headings, statistics and role selector use less vertical space. Removed repeated generic hiring-stat captions from the review dashboard.

## Verification

Browser checks used the review site's actual pages and sample data, not screenshots alone. Profile and applicants were checked at 320, 390, 768 (applicants) and 1440px widths. Mobile review also covered job search, recruiter overview/manage jobs/post job, companies, company overview/products, employees, analytics, applications and the application form.

At a 390px viewport, the sample public profile's Experience section moved from about 1107px to 681px below the page top. Applicant rows reduced from about 249px to 160px; the first row moved from 457px to 324px. These measurements depend on content length.

Verified profile disclosures and tab navigation, public contact/resume privacy labels, applicant stage filtering, changing and restoring a sample stage, empty results, and opening/closing the full-screen review panel. No horizontal page overflow on the priority profile/applicant layouts.

Both repositories: `npm run check:portal` (0 errors/warnings), `npm run test:portal` (41 review / 42 integrated tests), and `npm run build` passed. Browser interaction tests used local sample data. Authenticated backend submission and real applicant stage changes were not exercised.

## Question for Sarvesh

What does "Open Graph card for the pro**** tab" refer to: the profile page or another tab (such as Jobs posted)? What information should appear when that link is shared? The current interpretation is the profile page.
