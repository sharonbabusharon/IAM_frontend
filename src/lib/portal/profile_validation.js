import { profile_form_error } from "./form_rules.js";
const text = (value) => typeof value === "string";
const shape = (item, fields) =>
  item && fields.every(([key, type]) => typeof item[key] === type);
const arrays = {
  skill_groups: (item) =>
    item &&
    typeof item.name === "string" &&
    Array.isArray(item.skills) &&
    item.skills.every(text),
  skills: text,
  work_types: text,
  preferred_locations: text,
  target_roles: text,
  social_links: (item) =>
    shape(item, [
      ["platform", "string"],
      ["url", "string"],
    ]) && /^https?:\/\//i.test(item.url),
  languages: (item) =>
    shape(item, [
      ["name", "string"],
      ["read", "boolean"],
      ["write", "boolean"],
      ["speak", "boolean"],
    ]),
  experiences: (item) =>
    shape(item, [
      ["company", "string"],
      ["type", "string"],
      ["start", "string"],
      ["end", "string"],
      ["current", "boolean"],
      ["verification", "string"],
    ]) &&
    Array.isArray(item.roles) &&
    item.roles.every(
      (role) =>
        shape(role, [
          ["title", "string"],
          ["start", "string"],
          ["end", "string"],
          ["promoted", "boolean"],
          ["responsibilities", "string"],
        ]) && Array.isArray(role.achievements),
    ),
  authorizations: (item) =>
    shape(item, [
      ["country", "string"],
      ["type", "string"],
      ["from", "string"],
      ["until", "string"],
      ["indefinite", "boolean"],
    ]),
  projects: (item) =>
    shape(item, [
      ["title", "string"],
      ["description", "string"],
      ["url", "string"],
    ]) &&
    Array.isArray(item.tags) &&
    item.tags.every(text),
  education: (item) =>
    shape(item, [
      ["institution", "string"],
      ["degree", "string"],
      ["field", "string"],
      ["start", "string"],
      ["end", "string"],
    ]),
};
export function restore_profile(stored, defaults) {
  const next = structuredClone(defaults);
  if (!stored || typeof stored !== "object" || Array.isArray(stored))
    return next;
  const old_keys = { work_mode: "workMode" };
  for (const key of Object.keys(defaults)) {
    const value = stored[key] ?? stored[old_keys[key]];
    if (arrays[key]) {
      if (Array.isArray(value) && value.every(arrays[key]))
        next[key] = structuredClone(value);
    } else if (typeof defaults[key] === "number") {
      if (Number.isFinite(value) && value >= 0) next[key] = value;
    } else if (typeof value === typeof defaults[key]) next[key] = value;
  }
  if (!["INR", "USD", "GBP", "EUR"].includes(next.salary_currency))
    next.salary_currency = "INR";
  if (stored.experience_years == null && typeof stored.experience === "string")
    next.experience_years = Math.max(
      0,
      Math.min(99, parseFloat(stored.experience) || 0),
    );
  if (next.notice === "Immediately") next.notice = "Immediate";
  return next;
}
export function profile_error(profile, section = "all") {
  return profile_form_error(profile, section, true);
}
