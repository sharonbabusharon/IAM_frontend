import { description_template, interview_steps } from "./review_rules.js";
export const new_job_form = () => ({
  id: "",
  title: "",
  tier: "Free",
  company: "",
  company_name: "",
  payment: "personal",
  skills: [],
  min_experience: 0,
  locations: [],
  worldwide: false,
  salary_max: "",
  currency: "INR",
  salary_hidden: false,
  modes: [],
  types: [],
  notice: [],
  relocation: "On your own",
  rounds: 0,
  vacancies: 1,
  interview_stages: [],
  application: "Easy apply",
  external_url: "",
  description: description_template,
});
export function job_form_error(form) {
  if (form.vacancies !== undefined && (!Number.isInteger(Number(form.vacancies)) || Number(form.vacancies) < 1 || Number(form.vacancies) > 100000)) return "Enter a positive whole number of vacancies.";
  const stages = interview_steps(form);
  if (stages.length > 20 || stages.some((s) => !s.title?.trim())) return "Give every interview round a name (up to 20 rounds).";
  if (!form.title.trim()) return "Add a job title.";
  if (form.skills.some((skill) => !skill.trim())) return "Remove empty skills or give each skill a name.";
  if (!form.skills.length || form.skills.length > 15)
    return "Choose between 1 and 15 skills.";
  if (!form.locations.length && !form.worldwide)
    return "Select an eligible location or worldwide remote.";
  if (
    form.worldwide &&
    (!form.modes.includes("Remote") ||
      form.modes.some((mode) => mode !== "Remote"))
  )
    return "Worldwide remote requires a remote-only workplace.";
  if (
    !Number.isInteger(Number(form.min_experience)) ||
    form.min_experience < 0 ||
    form.min_experience > 99
  )
    return "Experience must be a whole number between 0 and 99.";
  if (
    !form.salary_max ||
    !Number.isFinite(Number(form.salary_max)) ||
    form.salary_max <= 0
  )
    return "Enter a positive maximum annual salary.";
  if (!form.modes.length || !form.types.length)
    return "Choose a workplace and employment type.";
  if (!Number.isInteger(Number(form.rounds)) || form.rounds < 0)
    return "Interview rounds must be a non-negative whole number.";
  if (!form.description.trim() || form.description.trim() === description_template.trim()) return "Add a job description.";
  if (form.description.length > 10000)
    return "Keep the description under 10,000 characters.";
  if (form.tier === "Premium" && form.application === "External") {
    try {
      const url = new URL(form.external_url);
      if (
        url.protocol !== "https:" ||
        !url.hostname ||
        url.username ||
        url.password
      )
        return "Add a valid HTTPS application link.";
    } catch {
      return "Add a valid HTTPS application link.";
    }
  }
  return "";
}
export function normalise_job_post(form) {
  return {
    ...form,
    vacancies: Number(form.vacancies) || 1,
    rounds: form.interview_stages ? form.interview_stages.length : form.rounds,
    interview_rounds: form.interview_stages ? form.interview_stages.length : form.rounds,
    location_type: form.worldwide ? "world_remote" : "specific",
    company: form.tier === "Free" ? "" : form.company,
    salary_hidden: form.tier === "Free" ? false : form.salary_hidden,
    application: form.tier === "Free" ? "Easy apply" : form.application,
    external_url: form.tier === "Free" ? "" : form.external_url,
    payment: form.tier === "Free" || !form.company ? "personal" : form.payment,
    unlisted: form.tier === "Free",
  };
}
