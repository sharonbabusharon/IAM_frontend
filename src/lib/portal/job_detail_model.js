import { interview_steps } from "./review_rules.js";

const list = (value) => Array.isArray(value) ? value.filter(Boolean).join(" · ") : value || "";

export function job_details(job, location_label = (value) => value) {
  const stages = interview_steps(job);
  const rounds = stages.length || (job.interview_rounds ?? job.rounds);
  const years = job.min_experience ?? job.experience_years;
  const places = [...new Set((job.locations || job.location_ids || []).map(location_label))];
  const location = job.worldwide || job.location_type === "world_remote"
    ? "Worldwide remote" : places.join(" · ") || job.location || "Not specified";
  let posted = "Not specified";
  if (job.posted_at && !Number.isNaN(Date.parse(job.posted_at))) {
    posted = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(job.posted_at));
  } else if (Number.isFinite(job.posted)) {
    posted = job.posted === 0 ? "Today" : `${job.posted} ${job.posted === 1 ? "day" : "days"} ago`;
  }
  const sections = [];
  if (job.responsibilities?.length) sections.push(`## What you will do\n${job.responsibilities.map((item) => `- ${item}`).join("\n")}`);
  if (job.requirements?.length) sections.push(`## What you bring\n${job.requirements.map((item) => `- ${item}`).join("\n")}`);
  return {
    location, posted, stages,
    mode: list(job.mode || job.modes || job.work_modes) || "Not specified",
    type: list(job.type || job.types || job.work_types) || "Not specified",
    experience: years == null ? "Not specified" : Number(years) === 0 ? "No minimum experience" : `${years}+ years`,
    notice: list(job.notice || job.notice_periods) || "Not specified",
    rounds: rounds == null ? "Not specified" : `${rounds} ${Number(rounds) === 1 ? "round" : "rounds"}`,
    vacancies: job.vacancies == null || job.vacancies === "" ? "Not specified" : String(job.vacancies),
    description: job.description?.trim() || sections.join("\n\n") || "The employer has not added a detailed description yet.",
  };
}

export function compare_skills(required = [], owned = []) {
  const normal = (name) => String(name).trim().toLowerCase();
  const names = [...new Map(required.filter((name) => normal(name)).map((name) => [normal(name), String(name).trim()])).values()];
  const existing = new Set(owned.map(normal));
  const present = names.filter((name) => existing.has(normal(name)));
  const missing = names.filter((name) => !existing.has(normal(name)));
  return { present, missing, total: names.length, score: names.length ? Math.round(present.length / names.length * 100) : null };
}

export function apply_label({ preview = false, closed = false, applied = false, application = "Easy apply" }) {
  return preview ? "Apply · preview" : closed ? "Applications closed" : applied ? "Applied" : application === "External" ? "Apply on company site" : application === "Email" ? "Apply by email" : "Easy apply";
}
