# Form validation audit - 7 December 2026

This pass adds necessary input checks and accessible error feedback. It does not change the planned profile/mobile layout or connect preview forms to new APIs.

## Coverage and decisions

| Page or flow | Validation decision |
| --- | --- |
| Landing, job search, company directory, scoped company/profile jobs | Searches may be empty. Optional numeric filters may be blank; provided amounts must be finite and non-negative. Experience values must be whole numbers, with a valid minimum/maximum order. Existing location rules remain. |
| Profile identity and preferences | Keep existing required name/title/handle rules. Accept international names. Check supplied links and phone formatting without assuming a country. Check experience and conditional availability/notice fields. Validate only the section being edited. |
| Profile experience, education and work authorization | Added records need their identifying fields. End dates cannot precede starts. Current employment needs no end date. Integrated company roles must fit the employment period. Education years can be omitted and future graduation is allowed. Authorization expiry is required only when not indefinite. |
| Profile projects | Added projects need a title. Links are optional, but supplied links must be usable HTTP(S) URLs. Existing project/tag limits remain. |
| Post/edit job and preview | Preserve required title, description, skills, locations, work arrangements, employment types and interview rules. Maximum offered salary must be positive; vacancies must be whole numbers. External application links remain HTTPS-only. Draft behavior is preserved. |
| Job detail, report, apply | Preserve report reason and application consent/contact requirements. Invalid email/link values cannot submit. Resume/image inputs retain existing type/size limits and reject empty files. |
| Company create/edit | Name, company link, industries and one headquarters city are checked. Keep existing 1-5 industry and 25-character limits. Optional founded year must be within the existing field limits. Added products need name/description; added benefits need titles. Optional links stay optional; website retains the form's existing required status. |
| Company dashboards, membership, wallet, premium settings | Reuse existing field limits and choice lists. Credit counts and spending limits must be whole numbers where specified; do not silently round invalid entries. No real payment was made during testing. |
| Recruiter/applicant and admin workspaces | Attach the same validation to existing forms. Retain existing status/action guards. Admin amounts/counts respect their minimums and integer steps. Search filters remain optional. |
| Contact | Required name, email and message; no arbitrary minimum message length. Existing maximum length remains. |
| Authentication and consent | Authentication delegates to SSO; no new password rules or local password fields. Existing required consent checkboxes use the shared feedback. |
| Saved/applied jobs, sharing, company analytics/hierarchy, public profiles, About, FAQ and legal pages | No new validation for read-only content, links or simple actions. Shared editable components use the rules above. |

## Feedback

All existing portal forms use `validate_form`. It reuses HTML constraints, rejects whitespace-only required text, reports errors beside fields, links them through `aria-describedby`, focuses the first invalid field and retains entries. Cross-field errors remain visible and focusable. Optional fields are not made mandatory. Errors clear as the user corrects the form; untouched fields are not flagged while typing.

Rules live in `src/lib/portal/form_rules.js`; presentation in `validate_form.js` and `form_validation.css`. No new dependency was added. Integrated API handlers and review-only local persistence remain separate.

## Verification

- `npm run check:portal`: 0 errors, 0 warnings.
- `npm run test:portal`: 56 tests passed.
- `npm run build`: passed; existing Svelte/Kit export compatibility warnings remain.

- Automated rules cover dates, URLs, permissive phone formats, company/product data shapes, profile section isolation, employment boundaries, optional fields and numeric filters.
- Browser checks on the local review site covered contact invalid/valid submissions, mobile profile errors and focus, reversed education dates, optional project links, company industries/year/HQ, job preview, admin numeric settings and blank/negative salary filters.
- At a 390px viewport, profile errors remained readable and the page had no horizontal overflow. Field errors had valid description references and the first invalid field received focus.
- Error recovery was checked after edits: stale business errors clear and other entered values remain.
- Live authenticated API saves, upload processing on the server and real financial transactions are outside this frontend verification. Server validation must independently enforce the contract; these UI checks are not an authorization or security boundary.

## Research used

- [W3C form validation](https://www.w3.org/WAI/tutorials/forms/validation/): accommodating formats, identifying errors, native constraints and separate server validation.
- [W3C error identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification): identify and describe invalid entries in text.
- [GOV.UK names](https://design-system.service.gov.uk/patterns/names/): avoid assumptions about name characters or structure.
- [GOV.UK email addresses](https://design-system.service.gov.uk/patterns/email-addresses/): allow familiar email input and clear correction.
- [GOV.UK telephone numbers](https://design-system.service.gov.uk/patterns/phone-numbers/): accommodate international codes, punctuation and spacing. Our format check does not claim a number exists or impose country-specific length rules.
