export const has_text = (value) => typeof value === "string" && !!value.trim();

// A format check, not proof that a number exists. Do not assume a country.
export function phone_format(value) {
  const number = (value || "").trim().normalize("NFKC").replace(/[‐‑‒–—―]/g, "-");
  return !number || (/\p{Nd}/u.test(number) && /^\+?[\p{Nd}\s().-]+(?:\s*(?:ext\.?|x|#)\s*\p{Nd}+)?$/iu.test(number));
}

export function web_url(value, https_only = false) {
  if (!has_text(value) || /[\s\\]/u.test(value.trim())) return false;
  try {
    const url = new URL(value.trim());
    return (https_only ? url.protocol === "https:" : ["http:", "https:"].includes(url.protocol)) &&
      !!url.hostname && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function valid_date(value) {
  if (!/^\d{4}(-\d{2}){0,2}$/.test(value || "")) return false;
  const [year, month = 1, day = 1] = value.split("-").map(Number);
  if (year < 1 || month < 1 || month > 12 || day < 1) return false;
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function project_error(projects) {
  for (const [index, project] of (projects || []).entries()) {
    if (!has_text(project.title)) return `Give project ${index + 1} a title.`;
    if (project.url?.trim() && !web_url(project.url)) return `Add a valid HTTP or HTTPS link for project ${index + 1}, or leave it blank.`;
  }
  return "";
}

export function company_error(form) {
  if (!has_text(form.name)) return "Enter the company name.";
  const slug = form.slug ?? form.id;
  if (!/^[a-z0-9-]{3,60}$/.test(slug || "") || ["admin", "jobs", "login", "create", "dashboard"].includes(slug))
    return "Choose a company link with 3–60 lowercase letters, numbers or hyphens, excluding reserved names.";
  const industries = (form.industries ?? form.domains ?? "").split(",").map((item) => item.trim()).filter(Boolean);
  if (!industries.length || industries.length > 5 || industries.some((item) => item.length > 25))
    return "Add 1–5 industries, up to 25 characters each, separated by commas.";
  if (form.headquarters?.length !== 1) return "Choose one headquarters city.";
  if (form.founded !== "" && form.founded != null && (!Number.isInteger(Number(form.founded)) || Number(form.founded) < 1800 || Number(form.founded) > new Date().getFullYear()))
    return "Enter a founded year between 1800 and this year, or leave it blank.";
  const links = [form.website, form.linkedin, ...(typeof form.social === "object" ? Object.values(form.social || {}) : [form.social])];
  if (links.some((link) => link?.trim() && !web_url(link))) return "Use a valid HTTP or HTTPS website or social link. Optional links can be left blank.";
  for (const [index, product] of (form.products || []).entries()) {
    if (!has_text(product.name) || !has_text(product.about ?? product.description)) return `Add a name and description for product ${index + 1}, or remove the empty product.`;
    if (product.url?.trim() && !web_url(product.url)) return `Add a valid HTTP or HTTPS link for product ${index + 1}, or leave it blank.`;
  }
  if (form.benefits?.some((benefit) => !has_text(benefit.title))) return "Give each benefit a title, or remove the empty benefit.";
  return "";
}

export function profile_form_error(profile, section = "all", nested_roles = false) {
  const checks = (name) => section === "all" || section === name;
  if (checks("profile")) {
    if (!has_text(profile.name) || profile.name.trim().length < 2 || profile.name.length > 100 || !has_text(profile.title))
      return "Add a name between 2 and 100 characters and a professional title.";
    if (!/^[a-z0-9-]{3,50}$/.test(profile.slug || "") || ["admin", "api", "jobs", "profile", "login", "signup", "support"].includes(profile.slug))
      return "Choose a valid, non-reserved profile handle.";
    if (profile.experience_years != null && (!Number.isInteger(Number(profile.experience_years)) || Number(profile.experience_years) < 0 || Number(profile.experience_years) > 99))
      return "Experience must be a whole number between 0 and 99.";
    if (profile.social_links?.some((link) => !web_url(link.url))) return "Social links must be valid HTTP or HTTPS addresses, without a username or password.";
  }
  if (checks("preferences")) {
    if ((profile.is_serving_notice || profile.availability === "Serving notice") && !valid_date(profile.last_working_date)) return "Add a valid last working date.";
    if (profile.availability === "Available from date" && !valid_date(profile.available_from)) return "Add a valid date you're available from.";
    if (profile.notice_unit && (!{ days: 1, weeks: 7, months: 30 }[profile.notice_unit] || profile.notice_value === "" || profile.notice_value == null || !Number.isInteger(Number(profile.notice_value)) || Number(profile.notice_value) < 0 || Number(profile.notice_value) * { days: 1, weeks: 7, months: 30 }[profile.notice_unit] > 365))
      return "A notice period is 0 to 365 days, 52 weeks or 12 months.";
  }
  if (checks("background")) {
    for (const [index, entry] of (profile.experiences || []).entries()) {
      const company = entry.company?.trim() || `experience ${index + 1}`;
      if (!has_text(entry.company)) return `Add a company for experience ${index + 1}.`;
      if (!valid_date(entry.start)) return `Add a valid start date for ${company}.`;
      if (!entry.current && !valid_date(entry.end)) return `Add an end date for ${company}, or select “I currently work here”.`;
      if (!entry.current && entry.end < entry.start) return "An experience cannot end before it starts.";
      if (nested_roles) {
        if (!entry.roles?.length) return `Add at least one role at ${company}.`;
        for (const role of entry.roles) {
          if (!has_text(role.title)) return `Give each role at ${company} a title.`;
          if (!valid_date(role.start) || role.start < entry.start || (!entry.current && role.start > entry.end)) return `Each role at ${company} must start within the employment period.`;
          const end = role.end || (entry.current ? "" : entry.end);
          if (end && (!valid_date(end) || end < role.start || (!entry.current && end > entry.end))) return `Each role at ${company} must end within the employment period.`;
        }
      } else if (!has_text(entry.title)) return `Add your role at ${company}.`;
      if (entry.promotion_date && (!valid_date(entry.promotion_date) || entry.promotion_date < entry.start || (!entry.current && entry.promotion_date > entry.end)))
        return `The promotion date at ${company} must fall within the employment period.`;
    }
    for (const [index, education] of (profile.education || []).entries()) {
      if (!has_text(education.degree)) return `Add a degree or qualification for education ${index + 1}.`;
      if ([education.start, education.end].some((value) => value && !valid_date(value))) return `Enter a valid year for education ${index + 1}.`;
      if (education.start && education.end && education.end < education.start) return `Education ${index + 1} cannot end before it starts.`;
    }
    for (const authorization of profile.authorizations || []) {
      if (!has_text(authorization.country) || !has_text(authorization.type)) return "Choose a country and type for each work authorization.";
      if (authorization.from && !valid_date(authorization.from)) return "Enter a valid authorization start date.";
      if (!authorization.indefinite && !valid_date(authorization.until)) return "Add an authorization expiry date, or select no expiry.";
      if (!authorization.indefinite && authorization.from && authorization.until < authorization.from) return "Authorization expiry cannot be before its start date.";
    }
  }
  if (checks("projects")) {
    const error = project_error(profile.projects);
    if (error) return error;
  }
  if (section === "all" && ["expected_salary", "current_salary", "hourly_rate"].some((key) => profile[key] !== undefined && (!Number.isFinite(Number(profile[key])) || Number(profile[key]) < 0)))
    return "Compensation must be a positive amount or zero.";
  return "";
}
