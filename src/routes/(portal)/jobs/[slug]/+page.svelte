<script>
  import { validate_form } from "$lib/portal/validate_form.js";
  import Job_view from "$lib/portal/job_view.svelte";
  import { goto, invalidateAll as invalidate_all, afterNavigate as after_navigate } from "$app/navigation";
  import { page } from "$app/stores";
  import Icon from "$lib/portal/icon.svelte";
  import Companion from "$lib/portal/companion.svelte";
  import Company_logo from "$lib/portal/company_logo.svelte";
  import Modal from "$lib/portal/modal.svelte";
  import { saved_jobs, toggle_saved, toast, viewing_currency, search_filters } from "$lib/portal/state";
  import { converted_salary } from "$lib/portal/currency.js";
  import { rates, location_label, currency_options } from "$lib/portal/reference.js";
  import { render_markdown } from "$lib/portal/markdown.js";
  import { jobs_api, to_card } from "$lib/portal/jobs_api.js";
  import { pay_for_job } from "$lib/portal/payments.js";
  import { image_url } from "$lib/portal/companies_api.js";
  import { my_skill_ids, toggle_my_skill } from "$lib/portal/my_skills.js";
  export let data;
  // Manual "View jobs" §4.1: opened from a salary-filtered search, a hidden
  // salary reads "Matches your search parameters"; otherwise "Competitive".
  let from_salary_search = false;
  after_navigate(({ from }) => {
    from_salary_search = from?.url.pathname === "/jobs" && $search_filters.min_salary > 0;
  });
  // Manual: required skills are one-click chips (red + adds, green − removes)
  // and the match score recalculates on the spot. Ids pair with job.skills.
  $: skill_ids = data.job.skill_ids ?? [];
  $: matched = skill_ids.filter((id) => $my_skill_ids.has(id)).length;
  $: match = skill_ids.length ? Math.round((100 * matched) / skill_ids.length) : 0;
  async function toggle_skill(id, name) {
    const error = await toggle_my_skill(id, name);
    if (error) toast(error);
  }
  $: job = to_card(data.job, $location_label);
  $: company = data.job.company; // linked paid jobs only (manual: none for free/unlinked)
  $: company_name = company?.name || data.job.company_name || "Confidential";
  $: open = data.job.status === "active";
  $: applied_at = data.job.applied_at ? new Date(data.job.applied_at) : null;
  $: places = data.job.location_ids.map($location_label);
  $: share_url = data.job.share_hash
    ? `${$page.url.origin}/jobs/share/${data.job.share_hash}`
    : `${$page.url.origin}/jobs/${job.id}`;
  let report_dialog = false;
  let report_reason = "Information is inaccurate";
  let report_note = "";
  let busy = false;
  async function share() {
    // Manual: native share sheet where available, otherwise copy the link.
    if (navigator.share) {
      try {
        await navigator.share({ title: job.title, url: share_url });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(share_url);
      toast("Job link copied.");
    } catch {
      toast(share_url);
    }
  }
  // Manual: after the employer's site opens, ask "Did you apply?" when the
  // candidate returns to this tab; "Yes" records it as applied.
  let external_pending = false;
  let ask_applied = false;
  async function apply_external() {
    window.open(data.job.external_url, "_blank", "noopener");
    jobs_api.outbound(job.id); // referral tracking; the page opens regardless
    external_pending = !!$page.data.user;
  }
  async function confirm_external() {
    ask_applied = external_pending = false;
    const result = await jobs_api.apply_external(job.id);
    if (!result.ok) return toast(result.error);
    toast("Marked as applied. Find it in your applications.");
    invalidate_all();
  }
  async function manage(action) {
    busy = true;
    const result = await jobs_api[action](job.id);
    busy = false;
    if (!result.ok) return toast(result.error);
    toast(action === "close" ? "Applications closed." : "Reposted for another 30 days.");
    invalidate_all();
  }
  // Out of pocket, fee not paid yet: a new order, then wait for the webhook.
  async function pay() {
    busy = true;
    const { outcome, error } = await pay_for_job(job.id);
    busy = false;
    if (outcome === "published") toast("Payment received. Your job is live.");
    else if (outcome === "pending") toast("Payment received. The job goes live once Razorpay confirms it.");
    else if (error) toast(error);
    invalidate_all();
  }
  function submit_report() {
    report_dialog = false;
    toast("Feedback captured for this preview. No report was sent.");
  }
</script>

<svelte:window
  on:focus={() => {
    if (external_pending) ask_applied = true;
  }}
/>
<svelte:head
  ><title>{job.title} at {company_name} — Referise</title><meta
    name="description"
    content={`${job.title} at ${company_name}. ${converted_salary(job, "", $rates)}. ${job.mode}.`}
  />{#if job.unlisted}<meta name="robots" content="noindex" />{/if}</svelte:head
>
<main id="main-content" class="detail_page">
  <Job_view {job} {company} poster={data.job.recruiter ? { ...data.job.recruiter, ...(data.recruiter?.profile || {}), href: data.job.recruiter.slug ? `/profiles/${data.job.recruiter.slug}` : `/recruiter/${data.job.recruiter.id}` } : null} metrics={data.job.analytics} bind:currency={$viewing_currency} location_label={$location_label} salary_text={converted_salary(job, $viewing_currency, $rates, from_salary_search ? "Matches your search parameters" : "Competitive")} maximum_salary_text={converted_salary(job, $viewing_currency, $rates, from_salary_search ? "Matches your search parameters" : "Competitive").replace(/^Up to /, "")} original_salary={converted_salary(job, job.currency, $rates)} saved={$saved_jobs.includes(job.id)} closed={!open} applied={!!applied_at} on:save={() => toggle_saved(job.id)} on:share={share} on:report={() => (report_dialog = true)} on:apply={() => job.application === "External" ? apply_external() : goto(`/jobs/${job.id}/apply`)}>
    <div slot="management">{#if data.job.can_manage}<div class="workspace_actions"><a class="button button_outline" href={`/recruiter/post-job?edit=${job.id}`}>Edit job</a>{#if open}<button class="button button_outline" disabled={busy} on:click={() => manage("close")}>Close listing</button>{:else if data.job.status === "pending_payment"}<button class="button button_dark" disabled={busy} on:click={() => pay()}>Complete payment</button>{:else}<button class="button button_outline" disabled={busy} on:click={() => manage("repost")}>Repost</button>{/if}</div>{/if}</div>
  </Job_view>
</main>
{#if ask_applied}<Modal title="Did you apply?" on:close={() => (ask_applied = external_pending = false)}
    ><p class="modal_description">
      Did you complete your application for {job.title} at {company_name}?
    </p>
    <div class="modal_actions">
      <button class="button button_outline" on:click={() => (ask_applied = external_pending = false)}
        >No, not yet</button
      ><button class="button button_dark" on:click={confirm_external}>Yes, I applied</button>
    </div></Modal
  >{/if}
{#if report_dialog}<Modal title="Help keep things clear." on:close={() => (report_dialog = false)}
    ><form use:validate_form on:submit|preventDefault={submit_report}>
      <p class="modal_description">
        Tell us what needs a closer look. This preview does not submit a report.
      </p>
      <label class="field_label"
        >Reason<select class="field_input" bind:value={report_reason}
          ><option>Information is inaccurate</option><option>Compensation is unclear</option><option
            >The role is no longer available</option
          ><option>Something else</option></select
        ></label
      ><label class="field_label report_note"
        >Anything else we should know?<textarea
          class="field_input"
          bind:value={report_note}
          maxlength="1000"
          rows="3"
          placeholder="Add a little context…"
        ></textarea></label
      >
      <div class="form_actions">
        <button class="button button_dark" type="submit"
          >Preview feedback <Icon name="arrow-right" size={15} /></button
        >
      </div>
    </form></Modal
  >{/if}
