import test from "node:test";
import assert from "node:assert/strict";
import { web_url, phone_format, valid_date, company_error, project_error, profile_form_error } from "../src/lib/portal/form_rules.js";

test("phone formatting accepts international punctuation and extensions without a country-specific length rule", () => {
  for (const number of ["", "   ", "+91 98765 43210", "(020) 7946-0958", "+1 (415) 555-0132 ext. 12", "٠١٢٣٤٥٦٧٨٩", "020–7946–0958"])
    assert.equal(phone_format(number), true, number);
  for (const number of ["call me", "---", "++91 9876543210", "<script>"])
    assert.equal(phone_format(number), false, number);
});

test("web links allow real HTTP addresses without accepting unsafe or incomplete schemes", () => {
  for (const value of ["https://example.com/work?q=design#one", " http://example.com ", "https://münchen.de", "https://example.com/a%20b"])
    assert.equal(web_url(value), true, value);
  for (const value of ["", "https://", "https://exa mple.com", "javascript:alert(1)", "data:text/html,hello", "//example.com", "https://user:pass@example.com", "https://example.com\\other"])
    assert.equal(web_url(value), false, value);
  assert.equal(web_url("http://example.com", true), false);
});

test("dates check calendar validity, while education may contain only a year", () => {
  for (const value of ["2024", "2024-02", "2024-02-29", "2026-12-07"]) assert.equal(valid_date(value), true, value);
  for (const value of ["", "2023-02-29", "2024-13", "2024-00-01", "2024-04-31", "2024-2", "no date"]) assert.equal(valid_date(value), false, value);
});

test("company validation keeps optional fields optional and enforces the existing industry limits", () => {
  const form = { name: "Acme", slug: "acme", industries: "Software", headquarters: ["city-1"], founded: "", website: "", products: [], benefits: [] };
  assert.equal(company_error(form), "");
  assert.match(company_error({ ...form, name: "   " }), /name/);
  assert.match(company_error({ ...form, industries: " , , " }), /industries/);
  assert.match(company_error({ ...form, industries: "a,b,c,d,e,f" }), /industries/);
  assert.match(company_error({ ...form, founded: new Date().getFullYear() + 1 }), /founded/);
  assert.match(company_error({ ...form, headquarters: [] }), /headquarters/);
  assert.match(company_error({ ...form, products: [{ name: "Product", about: "Description", url: "https://" }] }), /product 1/);
  assert.equal(company_error({ ...form, products: [{ name: "Product", description: "Description", url: "" }] }), "", "review data uses description rather than about");
});

test("project links are optional but must be usable when provided", () => {
  assert.equal(project_error([{ title: "研究", url: "" }]), "");
  assert.match(project_error([{ title: "   " }]), /title/);
  assert.match(project_error([{ title: "Work", url: "https://" }]), /link/);
  assert.equal(project_error([]), "");
});

test("profile dates follow the candidate's history without blocking unfinished education", () => {
  const p = { experiences: [{ company: "Acme", title: "Designer", start: "2020-01", end: "2023-01", current: false }], education: [{ degree: "Design", start: "2024", end: "2028" }], authorizations: [] };
  assert.equal(profile_form_error(p, "background"), "");
  assert.match(profile_form_error({ ...p, education: [{ degree: "Design", start: "2024", end: "2020" }] }, "background"), /before/);
  assert.equal(profile_form_error({ ...p, education: [{ degree: "Design", start: "", end: "" }] }, "background"), "");
  assert.match(profile_form_error({ ...p, experiences: [{ ...p.experiences[0], end: "" }] }, "background"), /end date/);
  assert.equal(profile_form_error({ ...p, experiences: [{ ...p.experiences[0], current: true, end: "" }] }, "background"), "");
  assert.match(profile_form_error({ ...p, experiences: [{ ...p.experiences[0], promotion_date: "2025-01" }] }, "background"), /promotion date/);
});

test("editing preferences does not require fixing unrelated profile sections", () => {
  const p = { name: "", title: "", education: [{ degree: "" }], notice_unit: "weeks", notice_value: 2 };
  assert.equal(profile_form_error(p, "preferences"), "");
  assert.match(profile_form_error({ ...p, notice_value: 53 }, "preferences"), /notice period/);
  assert.match(profile_form_error({ ...p, availability: "Available from date", available_from: "2026-02-30" }, "preferences"), /valid date/);
});

test("company roles cannot extend outside the recorded employment", () => {
  const p = { experiences: [{ company: "Acme", start: "2020-01", end: "2022-12", current: false, roles: [{ title: "Engineer", start: "2021-01", end: "" }] }] };
  assert.equal(profile_form_error(p, "background", true), "");
  p.experiences[0].roles[0].start = "2023-01";
  assert.match(profile_form_error(p, "background", true), /start within/);
  p.experiences[0].roles[0].start = "2021-01";
  p.experiences[0].roles[0].end = "2023-01";
  assert.match(profile_form_error(p, "background", true), /end within/);
});
