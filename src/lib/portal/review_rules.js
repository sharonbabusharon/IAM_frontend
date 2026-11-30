export const description_template = `## Highlights about the role

## What you will do

## What you bring

## What you get

## Who we are
`;

export const engagement_privacy = [
  ["current_salary", "Current salary", "current_salary_private", "current_salary_visibility"],
  ["current_work_arrangement", "Current work engagement", "engagement_private", "engagement_visibility"],
  ["location", "Current location", "location_private", "location_visibility"],
  ["notice", "Notice period", "notice_private", "notice_visibility"],
  ["current_work_type", "Current employment type", "employment_private", "employment_visibility"],
  ["expected_salary", "Preferred annual salary", "salary_private", "expected_salary_visibility"],
  ["hourly_rate", "Preferred hourly rate", "hourly_private", "hourly_rate_visibility"],
  ["target_roles", "Preferred designations", "roles_private", "roles_visibility"],
  ["work_types", "Preferred engagement type", "types_private", "types_visibility"],
  ["work_mode", "Preferred work mode", "mode_private", "mode_visibility"],
  ["preferred_locations", "Preferred work locations", "locations_private", "locations_visibility"],
  ["relocation", "Ready to relocate", "relocation_private", "relocation_visibility"],
];

export function field_hidden(profile, key, public_view) {
  if (!public_view) return false;
  const item = engagement_privacy.find(([field]) => field === key);
  if (!item) return false;
  const visibility = profile[item[3]];
  return visibility ? visibility !== "all" : !!profile[item[2]];
}

export function profile_completion(profile) {
  const checks = [profile.name?.trim(), profile.title?.trim(), profile.about?.trim(), profile.skills?.length];
  return Math.round(checks.filter(Boolean).length / checks.length * 100);
}

export function employment_signature(entry) {
  return JSON.stringify([entry.company, entry.title, entry.type, entry.work_arrangement,
    entry.location_id || entry.location, entry.start, entry.current ? "" : entry.end,
    !!entry.current, entry.roles || [], entry.promoted_from, entry.promotion_date]);
}

export function employment_status(entry) {
  return entry.current && !entry.end ? "Current" : "Past";
}

export function interview_steps(job) {
  return (job.interview_details || job.interview_stages || []).map((stage) => typeof stage === "string"
    ? { title: stage, description: "", duration: "" } : stage);
}

export function matching_conversion(views, applications) {
  return views > 0 ? Math.round(applications / views * 1000) / 10 : null;
}

export function workforce_metrics(records, start, end) {
  const valid = records.filter((r) => !["pending", "rejected"].includes(String(r.status).toLowerCase()));
  const date = (value) => value ? String(value).slice(0, 10) : "";
  const normalized = valid.map((r) => ({
    ...r, joined: date(r.start || r.started_on || r.since), left: date(r.end || r.ended_on || r.left_on),
  }));
  const known = normalized.filter((r) => r.joined);
  const active_on = (day) => known.filter((r) => r.joined <= day && (!r.left || r.left > day)).length;
  const joined = known.filter((r) => r.joined >= start && r.joined <= end).length;
  const left = normalized.filter((r) => r.left >= start && r.left <= end).length;
  const opening = known.filter((r) => r.joined < start && (!r.left || r.left >= start)).length, closing = active_on(end), average = (opening + closing) / 2;
  return { opening, closing, joined, left, net: joined - left,
    hiring_rate: opening ? joined / opening * 100 : null,
    turnover_rate: average ? left / average * 100 : null,
    missing_dates: valid.length - known.length + known.filter((r) => String(r.status).toLowerCase() === "past" && !r.left).length };
}
