import { journey_date } from './profile_journey_model.js';

export function career_entries(profile = {}) {
  const work = (profile.experiences || []).flatMap((entry, experience_index) => {
    const promotion = entry.promoted_from && /^\d{4}-\d{2}$/.test(entry.promotion_date || '') && entry.promotion_date >= entry.start && (!entry.end || entry.promotion_date <= entry.end);
    const roles = entry.roles?.length ? entry.roles : promotion ? [
      { title: entry.promoted_from, start: entry.start, end: entry.promotion_date },
      { title: entry.title, start: entry.promotion_date, end: entry.end, promoted: true, responsibilities: entry.description, achievements: entry.achievements },
    ] : [{ title: entry.title, start: entry.start, end: entry.end, responsibilities: entry.description, achievements: entry.achievements }];
    return roles.map((role, role_index) => ({
      ...role, id: `work-${experience_index}-${role_index}`, experience_index,
      company: entry.company, verification: entry.verification,
      start: role.start || entry.start, end: role.end || entry.end,
      current: !!entry.current && !entry.end && !role.end,
      type: entry.type, location: entry.location, work_arrangement: entry.work_arrangement,
      description: role.responsibilities || role.description || '', achievements: role.achievements || [],
    }));
  });
  return work.sort((a, b) => Number(b.current) - Number(a.current) || String(b.start || '').localeCompare(String(a.start || '')));
}

export function career_dates(entry, today = new Date()) {
  const label = `${journey_date(entry.start)} – ${entry.current ? 'Present' : journey_date(entry.end)}`;
  if (journey_date(entry.start) === 'Date not added' || (!entry.current && journey_date(entry.end) === 'Date not added') || !/^\d{4}-\d{2}$/.test(entry.start || '') || (!entry.current && !/^\d{4}-\d{2}$/.test(entry.end || ''))) return label;
  const [year, month] = entry.start.split('-').map(Number);
  const end = entry.current ? [today.getFullYear(), today.getMonth() + 1] : entry.end.split('-').map(Number);
  const months = (end[0] - year) * 12 + end[1] - month;
  if (months < 0) return label;
  const duration = [Math.floor(months / 12) ? `${Math.floor(months / 12)} yrs` : '', months % 12 ? `${months % 12} mos` : ''].filter(Boolean).join(' ');
  return label + (duration ? ` · ${duration}` : '');
}

export function about_parts(text = '') {
  const sentence = text.trim().match(/^.+?[.!?](?=\s|$)/s)?.[0] || text.trim();
  return { quote: sentence, rest: text.trim().slice(sentence.length).trim() };
}

export function posting_conversion(records) {
  const rows = (records || []).filter(row => row.age <= 90 && row.tier === 'Premium');
  const views = rows.reduce((sum, row) => sum + (Number(row.matched_views) || 0), 0);
  const applications = rows.reduce((sum, row) => sum + (Number(row.matched_applications) || 0), 0);
  return views ? Math.round(applications / views * 1000) / 10 : null;
}
