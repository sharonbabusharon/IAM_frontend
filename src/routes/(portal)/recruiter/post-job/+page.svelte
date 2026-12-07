<script>
  import { focus_feedback } from "$lib/portal/focus_feedback.js";
  import { validate_form } from "$lib/portal/validate_form.js";
  import { location_label } from "$lib/portal/reference.js";
  import Predictive_input from "$lib/portal/predictive_input.svelte";
  import Interview_editor from "$lib/portal/interview_editor.svelte";
  import Job_preview from "$lib/portal/job_preview.svelte";
  import { description_template } from "$lib/portal/review_rules.js";

  import { page } from "$app/stores";
  import { onMount as on_mount } from "svelte";
  import { notice_periods, work_types, relocation_options } from "$lib/portal/filter_options.js";
  import {
    skills as skill_terms,
    designations as designation_terms,
    currency_options,
  } from "$lib/portal/reference.js";
  import { new_job_form, job_form_error } from "$lib/portal/job_post_rules.js";
  import { jobs_api } from "$lib/portal/jobs_api.js";
  import { wallet_api, pay_for_job, rupees, request_topup } from "$lib/portal/payments.js";
  import { toast } from "$lib/portal/state.js";
  import Markdown_editor from "$lib/portal/markdown_editor.svelte";
  import Heading from "$lib/portal/page_heading.svelte";
  import Location_search from "$lib/portal/location_search.svelte";
  import Modal from "$lib/portal/modal.svelte";
  let form = { ...new_job_form(), relocation: "On their own" };
  let stages = "";
  let skill_text = "";
  let error = "";
  let confirming = false;
  let completed = null; // the published job
  let saving = false;
  let editing_id = "";
  let draft_id = "";
  let companies = [];
  let fee_paise = 0; // the platform's paid-post fee (public settings)
  let post_key = ""; // Idempotency-Key for this publish; reused if it's retried
  let payment = ""; // "" | paying | pending: the out-of-pocket fee for `completed`
  $: skill_options = $skill_terms.map((term) => term.name);
  // Manual: interview rounds = the number of stages the recruiter lists.
  $: stage_list = form.interview_stages.map((s) => typeof s === "string" ? s : s.title).filter(Boolean);
  $: form.rounds = form.interview_stages.length;
  $: chosen_company = companies.find((c) => c.slug === form.company);
  on_mount(async () => {
    const [mine, drafts, settings] = await Promise.all([
      jobs_api.companies(),
      jobs_api.drafts(),
      fetch("/framework_api/settings").then((r) => r.json()).catch(() => null),
    ]);
    fee_paise = settings?.data?.job_post_fee_paise ?? 0;
    if (mine.status === 401) error = "Sign in to post a job.";
    companies = mine.ok ? mine.data : [];
    const edit_id = $page.url.searchParams.get("edit");
    const draft = $page.url.searchParams.get("draft");
    if (edit_id) {
      const result = await jobs_api.get(edit_id);
      if (!result.ok || !result.data.can_manage) {
        error = "You can only edit jobs you posted.";
        return;
      }
      const job = result.data;
      editing_id = job.id;
      form = {
        ...new_job_form(),
        title: job.title,
        vacancies: job.vacancies || 1,
        tier: job.tier === "Free" ? "Free" : "Premium",
        company: job.company_slug ?? "",
        company_name: job.company_slug ? "" : job.company_name,
        skills: job.skills,
        min_experience: job.experience_years,
        locations: job.location_ids,
        worldwide: !!job.worldwide_remote,
        salary_max: job.salary_max ?? "",
        currency: job.currency ?? "INR",
        salary_hidden: job.salary_hidden,
        modes: job.work_modes,
        types: job.work_types,
        notice: job.notice_periods,
        relocation: job.relocation,
        application: job.application,
        external_url: job.external_url ?? "",
        description: job.description,
      };
      form.interview_stages = job.interview_details || (job.interview_stages || []).map((title) => ({ title, duration: "", description: "" }));
    } else if (draft && drafts.ok) {
      const found = drafts.data.find((d) => d.id === draft);
      if (found) {
        draft_id = found.id;
        ({ stages = "", ...form } = { ...new_job_form(), ...found.form });
        if (!form.interview_stages.length && stages) form.interview_stages = stages.split("\n").filter(Boolean).map((title) => ({ title, duration: "", description: "" }));
      }
    }
  });
  $: if (form.tier === "Free") {
    form.company = "";
    form.salary_hidden = false;
    form.application = "Easy apply";
  }
  $: if (!form.company) form.payment = "personal";
  // Manual: company credits only when an approved company is picked and the
  // remaining allowance covers the fee. Admins have no cap (null), only the wallet.
  $: allowance = chosen_company?.credits_allowance_paise;
  $: credits_ok = !!chosen_company && (allowance === null || allowance >= fee_paise);
  $: paid = form.tier === "Premium" && fee_paise > 0;
  // Manual "Explicit Confirmation Prompts": one variant per tier and payment.
  $: display_name = chosen_company?.name || form.company_name || "Confidential";
  $: variant = editing_id
    ? { title: "Save changes", body: "Changes go live immediately. The tier, company and payment stay as they were.", action: "Save changes" }
    : form.tier === "Free"
      ? {
          title: "Confirm Free Job Creation",
          body: "You are posting a FREE job. This job will NOT be displayed on the public Job Search page or any official Company Page. Salary details will remain publicly visible on the post. You must manually copy and share the job link with candidates.",
          action: "Confirm & Publish Free Job",
        }
      : form.payment === "credits"
        ? {
            title: "Confirm Payment via Company Credits",
            body: `You are posting a PAID job using company credits from ${display_name}. This job will be published globally on the Job Search page and listed under ${display_name}’s official career page.`,
            action: paid ? "Confirm & Deduct Credits" : "Publish job",
          }
        : form.company
          ? {
              title: "Confirm Out-of-Pocket Payment",
              body: `You are paying out-of-pocket for a PAID job. As an approved member of ${display_name}, this job will appear on the global Job Search page AND on ${display_name}’s official company page.`,
              action: paid ? "Proceed to Payment Gateway" : "Publish job",
            }
          : {
              title: "Confirm Unlinked Paid Job",
              body: `You are paying out-of-pocket for an UNLINKED PAID job. The job will appear globally on the main Job Search page (displaying ${display_name}), but will NOT be listed on any official company page.`,
              action: paid ? "Proceed to Payment Gateway" : "Publish job",
            };
  function toggle(key, value) {
    form = {
      ...form,
      [key]: form[key].includes(value) ? form[key].filter((v) => v !== value) : [...form[key], value],
    };
  }
  function add_skill() {
    const value = skill_text.trim();
    if (!value) return;
    if (form.skills.length >= 15) {
      error = "A job can include up to 15 skills.";
      return;
    }
    if (!form.skills.some((s) => s.toLowerCase() === value.toLowerCase())) form.skills = [...form.skills, value];
    skill_text = "";
    error = "";
  }
  async function save_draft() {
    // Manual: drafts skip validation.
    const result = await jobs_api.save_draft(draft_id, { ...form, stages });
    if (!result.ok) return toast(result.error);
    draft_id = result.data.id;
    toast("Draft saved. Find it under Manage jobs.");
  }
  function review() {
    error = job_form_error(form);
    if (!error && !form.salary_max) error = "Enter the maximum annual salary.";
    if (!error && form.tier === "Premium" && form.payment === "credits" && !credits_ok)
      error = "Your company allowance doesn’t cover this post. Pay out of pocket, or ask a company admin to raise your limit.";
    if (!error) {
      post_key ||= crypto.randomUUID();
      confirming = true;
    }
  }
  async function publish() {
    const input = {
      tier: form.tier === "Free" ? "free" : "paid",
      company_slug: form.tier === "Free" ? "" : form.company,
      company_name: form.company_name,
      payment_method: form.payment === "credits" ? "company_credits" : "out_of_pocket",
      designation: form.title,
      skills: form.skills,
      min_experience: Number(form.min_experience),
      location_ids: form.locations,
      worldwide_remote: form.worldwide,
      salary_max: Number(form.salary_max),
      currency: form.currency,
      hide_salary: form.salary_hidden,
      work_modes: form.modes,
      work_types: form.types,
      notice_periods: form.notice,
      relocation: form.relocation,
      interview_stages: stage_list,
      interview_details: form.interview_stages,
      vacancies: Number(form.vacancies),
      application: form.application,
      external_url: form.external_url,
      description: form.description,
    };
    saving = true;
    const result = editing_id ? await jobs_api.edit(editing_id, input) : await wallet_api.post_job(input, post_key);
    saving = false;
    confirming = false;
    if (!result.ok) {
      error = result.error;
      // The company wallet is short: an admin can top it up right here.
      if (result.status === 402 && result.data?.reason === "insufficient_balance" && chosen_company?.role === "admin")
        request_topup({
          company_slug: chosen_company.slug,
          alert: `This post costs ${rupees(result.data.fee_paise)}; ${chosen_company.name}’s wallet has ${rupees(result.data.balance_paise)}.`,
          need_paise: result.data.fee_paise - result.data.balance_paise,
        });
      return;
    }
    post_key = "";
    if (draft_id) jobs_api.delete_draft(draft_id);
    completed = result.data;
    if (completed.checkout) pay(completed.checkout);
  }
  // Out of pocket: the job waits in pending_payment until Razorpay's webhook
  // reports the fee paid. Without a checkout, ask the backend for a new order.
  async function pay(checkout = null) {
    payment = "paying";
    const { outcome, error: failure } = await pay_for_job(completed.id, checkout);
    if (outcome === "published") {
      payment = "";
      completed = { ...completed, status: "active", checkout: undefined };
      toast("Payment received. Your job is live.");
    } else {
      payment = outcome === "pending" ? "pending" : "";
      if (failure) toast(failure);
    }
  }
</script>


<svelte:head><title>Post a job — Referise</title></svelte:head>
<main id="main-content" class="workspace portal_container">
  <Heading
    eyebrow="MAKE ROOM FOR YOUR NEXT GREAT HIRE"
    title="Good work starts"
    accent="with a clear brief."
    description="Tell people what they’ll do, how they’ll work and what they can expect."
  />
  {#if completed?.status === "pending_payment"}<section class="workspace_panel review_success">
      <span class="workspace_badge">AWAITING PAYMENT</span>
      <h2>One step left: the posting fee.</h2>
      <p>
        {payment === "pending"
          ? "Your payment went through. The job goes live as soon as Razorpay confirms it, usually within a few minutes."
          : `Your job is saved but hidden until the ${rupees(fee_paise)} fee is paid.`}
      </p>
      <div class="workspace_actions" style="justify-content:center">
        {#if payment !== "pending"}<button class="button button_dark" disabled={payment === "paying"} on:click={() => pay()}
            >{payment === "paying" ? "Waiting for payment…" : "Pay to publish"}</button
          >{/if}<a class="button button_outline" href="/recruiter/jobs">Manage jobs</a>
      </div>
    </section>
  {:else if completed}<section class="workspace_panel review_success">
      <span class="workspace_badge green">{editing_id ? "UPDATED" : "PUBLISHED"}</span>
      <h2>A new possibility, out in the world.</h2>
      <p>
        {completed.tier === "Free"
          ? "Free jobs are unlisted: share the direct link below with candidates."
          : "Your job is live in search for the next 30 days."}
      </p>
      {#if completed.tier === "Free"}<p><code>{$page.url.origin}/jobs/share/{completed.share_hash}</code></p>{/if}
      <div class="workspace_actions" style="justify-content:center">
        <a class="button button_dark" href={`/jobs/${completed.id}`}>View job ↗</a
        ><a class="button button_outline" href="/recruiter/jobs">Manage jobs</a>
      </div>
    </section>
  {:else}<form use:validate_form
      class="workspace_grid workspace_form"
      on:input={() => (error = "")} on:change={() => (error = "")} on:submit|preventDefault={review}
    >
      <div class="workspace_stack">
        <section class="workspace_panel">
          <h2>01 / Start with the right listing</h2>
          <div class="step_choices">
            {#each [["Free", "A direct link to share. No posting fee."], ["Premium", "Discoverable in search. Posting fee applies."]] as [value, text]}<label
                class:selected={form.tier === value}
                ><input type="radio" bind:group={form.tier} {value} /><strong
                  >{value}</strong
                ><small>{text}</small></label
              >{/each}
          </div>
          <p class="workspace_hint">
            {form.tier === "Free"
              ? "Free jobs are unlisted. Share the direct link yourself. Salary stays visible and applications stay on the platform."
              : "Paid jobs appear in search. An approved company connection also places the job on its company page."}
          </p>
          <label class="field_label"
            >Company connection<select
              class="field_input"
              bind:value={form.company}
              disabled={form.tier === "Free" || !!editing_id}
              ><option value="">Unlinked / confidential</option
              >{#each companies as company}<option value={company.slug}
                  >{company.name} · {company.role === "admin" ? "admin" : company.role === "hr" ? "HR" : "member"}</option
                >{/each}</select
            ></label
          ><label class="field_label"
            >Company display name<input
              class="field_input"
              maxlength="120"
              bind:value={form.company_name}
              disabled={!!form.company}
              placeholder={chosen_company?.name ?? "Confidential (if left blank)"}
            /></label
          >{#if form.tier === "Premium"}<label class="field_label"
              >Payment method<select
                class="field_input"
                bind:value={form.payment}
                ><option value="personal">Out of pocket</option><option
                  value="credits"
                  disabled={!credits_ok}>Company credits</option
                ></select
              ></label
            >{#if chosen_company && allowance !== null}<p class="form_helper">
                Your remaining company allowance: {rupees(allowance)}.{allowance < fee_paise
                  ? " Not enough for this post: pay out of pocket, or ask a company admin to raise it."
                  : ""}
              </p>{/if}{/if}
        </section>
        <section class="workspace_panel">
          <h2>02 / The work</h2>
          <div class="field_label"
            >Job title *<Predictive_input label="Job title" required bind:value={form.title} options={$designation_terms.map((t) => t.name)} /></div
          ><label class="field_label"
            >Required skills *
            <div class="inline_fields">
<Predictive_input label="Required skill" bind:value={skill_text} options={$skill_terms.map((t) => t.name)} on:submit={add_skill} /><button
                type="button"
                class="button button_outline"
                on:click={add_skill}>Add</button
              >
            </div></label
          >
          <div class="filter_chips">
            {#each form.skills as skill}<button
                class="button button_outline button_small"
                type="button"
                aria-label={`Remove ${skill}`}
                on:click={() =>
                  (form.skills = form.skills.filter((s) => s !== skill))}
                >{skill} ×</button
              >{/each}
          </div>
          <p class="form_caption">
            {form.skills.length}/15 skills. Custom terms can be reviewed later.
          </p>
          <label class="field_label"
            >Minimum experience (years) *<input
              class="field_input"
              type="number"
              min="0"
              max="99"
              step="1"
              required
              bind:value={form.min_experience}
            /></label
          >
          <label class="field_label">Number of vacancies *<input class="field_input" type="number" min="1" max="100000" step="1" required bind:value={form.vacancies} /></label>
          <fieldset>
            <legend>Eligible work locations *</legend><Location_search
              label=""
              bind:selected={form.locations}
              bind:worldwide={form.worldwide}
            />
          </fieldset>
        </section>
        <section class="workspace_panel">
          <h2>03 / Pay & practical details</h2>
          <div class="form_grid">
            <label class="field_label"
              >Currency<select class="field_input" bind:value={form.currency}
                >{#each $currency_options as code}<option>{code}</option>{/each}</select
              ></label
            ><label class="field_label"
              >Maximum annual salary *<input
                class="field_input"
                type="number"
                min="1"
                step="1"
                required
                bind:value={form.salary_max}
              /></label
            >
          </div>
          <label class="filter_checkbox"
            ><input
              type="checkbox"
              bind:checked={form.salary_hidden}
              disabled={form.tier === "Free"}
            />Display “Competitive” instead of salary</label
          >
          <p class="form_caption">
            An exact maximum budget is required even when hidden, so salary
            matching can work.
          </p>
          {#each [{ key: "modes", label: "Workplace *", options: ["On-site", "Hybrid", "Remote"] }, { key: "types", label: "Employment type *", options: work_types.filter((v) => v !== "Gig") }, { key: "notice", label: "Accepted notice periods", options: notice_periods }] as group}<fieldset
            >
              <legend>{group.label}</legend>
              <div class="filter_chips">
                {#each group.options as option}<label
                    class:chosen={form[group.key].includes(option)}
                    ><input
                      type="checkbox"
                      checked={form[group.key].includes(option)}
                      on:change={() => toggle(group.key, option)}
                    />{option}</label
                  >{/each}
              </div>
            </fieldset>{/each}
          <div class="form_grid">
            <label class="field_label"
              >Relocation support<select
                class="field_input"
                bind:value={form.relocation}
                >{#each relocation_options as option}<option>{option}</option>{/each}</select
              ></label
            ><div class="full_width"><Interview_editor bind:stages={form.interview_stages} /></div>
          </div>
        </section>
        <section class="workspace_panel">
          <h2>04 / Application & description</h2>
          <label class="field_label"
            >Application method<select
              class="field_input"
              bind:value={form.application}
              disabled={form.tier === "Free"}
              ><option>Easy apply</option><option>External</option></select
            ></label
          >{#if form.application === "External"}<label class="field_label"
              >External application URL *<input
                class="field_input"
                type="url"
                pattern="https://.*"
                required
                placeholder="https://"
                bind:value={form.external_url}
              /></label
            >{/if}<div class="workspace_actions"><button type="button" class="text_link" on:click={() => { if (!form.description.trim() || confirm("Replace the current description with the blank template?")) form.description = description_template; }}>Use description template</button><button type="button" class="text_link" on:click={() => { if (confirm("Clear the job description?")) form.description = ""; }}>Clear description</button></div><Markdown_editor bind:value={form.description} />
        </section>
      </div>
      <aside class="workspace_stack">
        <section class="workspace_panel">
          <span class="eyebrow_label">YOUR LISTING, AT A GLANCE</span>
          <h2 style="margin-top:18px">
            {form.title || "Your next great hire."}
          </h2>
          <p>
            {chosen_company?.name || form.company_name || "Confidential"}
          </p>
          <dl class="facts_list">
            <div>
              <dt>Listing</dt>
              <dd>{form.tier}</dd>
            </div>
            <div>
              <dt>Visibility</dt>
              <dd>
                {form.tier === "Free" ? "Direct link only" : "Public search"}
              </dd>
            </div>
            <div>
              <dt>Application</dt>
              <dd>{form.application}</dd>
            </div>
            <div>
              <dt>Posting fee</dt>
              <dd>{form.tier === "Free" ? "₹0" : rupees(fee_paise)}</dd>
            </div>
          </dl>
          <div class="workspace_actions">
            <button
              type="button"
              class="button button_outline button_full"
              on:click={save_draft}>Save as draft</button
            ><button class="button button_dark button_full" type="submit"
              >Review job preview ↗</button
            >
          </div>
          {#if error}<p class="filter_error" role="alert" tabindex="-1" use:focus_feedback>{error}</p>{/if}
          <p class="work_note">
            Drafts are saved to your account. Paid posts are charged when you
            publish: from company credits, or out of pocket by UPI, card or net
            banking.
          </p>
        </section>
      </aside>
    </form>{/if}
</main>
{#if confirming}<Modal title={variant.title} on:close={() => (confirming = false)}
    ><Job_preview {form} company={chosen_company} location_label={$location_label} /><div class="workspace_hint">
      <h3>{form.title}</h3>
      <p>{variant.body}</p>
      {#if !editing_id && form.tier === "Premium"}<p>
          Posting fee: {paid ? rupees(fee_paise) : "₹0 (free for now)"}.
        </p>{/if}
    </div>
    <div class="form_actions">
      <button class="button button_outline" on:click={() => (confirming = false)}>Go Back</button
      ><button class="button button_dark" disabled={saving} on:click={publish}
        >{saving ? "Publishing…" : variant.action}</button
      >
    </div></Modal
  >{/if}
