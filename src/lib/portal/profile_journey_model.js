const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function date_parts(value) {
  const match = /^(\d{4})(?:-(\d{2})(?:-\d{2})?)?$/.exec(String(value || ""));
  if (!match || Number(match[1]) < 1900 || (match[2] && (+match[2] < 1 || +match[2] > 12))) return null;
  return { year: +match[1], month: match[2] ? +match[2] : null };
}

export function journey_date(value) {
  const date = date_parts(value);
  if (!date) return "Date not added";
  return date.month ? `${months[date.month - 1]} ${date.year}` : String(date.year);
}

function date_order(value) {
  const date = date_parts(value);
  return date ? date.year * 12 + (date.month || 1) : Infinity;
}

export function profile_milestones(profile = {}) {
  const steps = (profile.education || []).map((education, index) => ({
    id: `education-${index}`,
    kind: "education",
    title: education.degree || "Education",
    organisation: education.institution || education.field || "",
    start: education.end || education.start || "",
    date: journey_date(education.end || education.start),
    current: false,
    badge: "Education",
    href: "#profile-background",
  }));

  (profile.experiences || []).forEach((experience, index) => {
    const has_promotion = experience.promoted_from && date_parts(experience.promotion_date)
      && date_order(experience.promotion_date) >= date_order(experience.start)
      && (!experience.end || date_order(experience.promotion_date) <= date_order(experience.end));
    const roles = experience.roles?.length ? experience.roles : has_promotion ? [
      { title: experience.promoted_from, start: experience.start, end: experience.promotion_date },
      { title: experience.title, start: experience.promotion_date, end: experience.end, promoted: true },
    ] : [{ title: experience.title, start: experience.start, end: experience.end }];

    roles.forEach((role, role_index) => {
      const current = !!experience.current && !experience.end && !role.end;
      const start = role.start || experience.start || "";
      const end = role.end || experience.end;
      steps.push({
        id: `experience-${index}-role-${role_index}`,
        kind: role.promoted ? "promotion" : "work",
        title: role.title || "Role not added",
        organisation: experience.company || "Company not added",
        start,
        date: `${journey_date(start)}${current ? " — Present" : end ? ` — ${journey_date(end)}` : ""}`,
        current,
        badge: role.promoted ? "Promotion" : current ? "Current role" : "Experience",
        href: `#experience-${index}`,
      });
    });
  });

  return steps.sort((a, b) => date_order(a.start) - date_order(b.start));
}
