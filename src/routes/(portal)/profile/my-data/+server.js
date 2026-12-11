import { error, redirect } from "@sveltejs/kit";
import { api_request } from "$lib/server/backend_api.js";
import { read_session_id } from "$lib/server/session_cookie.js";

// "Download my data": everything the backend holds for you that the app can read,
// plus which employers received your profile through applications.
export async function GET({ cookies }) {
  const session_id = read_session_id(cookies);
  if (!session_id) redirect(303, "/login?next=%2Fprofile%3Ftab%3Dpreferences");
  const [profile, applications, saved_jobs] = await Promise.all([
    api_request("/profile/me", { session_id }),
    api_request("/applications", { session_id }),
    api_request("/saved-jobs", { session_id }),
  ]);
  if (profile.status === 401) redirect(303, "/login?next=%2Fprofile%3Ftab%3Dpreferences");
  if (!profile.ok) error(502, "Your data is unavailable right now. Try again shortly.");
  const application_list = applications.ok ? applications.data ?? [] : [];
  const shared_with = application_list.map((item) => ({
    company: item.company_name ?? item.company?.name ?? item.job?.company_name ?? null,
    job: item.job_title ?? item.title ?? item.job?.title ?? null,
    applied_at: item.applied_at ?? item.created_at ?? null,
  }));
  const body = {
    exported_at: new Date().toISOString(),
    note: "Your Referise data. Your sign-in account is held by the identity service.",
    profile: profile.data,
    applications: application_list,
    profile_shared_with: shared_with,
    saved_jobs: saved_jobs.ok ? saved_jobs.data ?? [] : [],
    unavailable: [!applications.ok && "applications", !saved_jobs.ok && "saved_jobs"].filter(Boolean),
  };
  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="referise-my-data.json"',
      "Cache-Control": "no-store",
    },
  });
}
