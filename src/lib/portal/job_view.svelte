<script>
  import { createEventDispatcher } from "svelte";
  import Company_logo from "./company_logo.svelte";
  import Social_icon from "./social_icon.svelte";
  import Job_skill_match from "./job_skill_match.svelte";
  import { render_markdown } from "./markdown.js";
  import { interview_steps } from "./review_rules.js";
  export let job;
  export let company = null;
  export let poster = null;
  export let metrics = null;
  export let currency = "INR";
  export let salary_text = "";
  export let original_salary = "";
  export let preview = false;
  export let saved = false;
  export let closed = false;
  export let applied = false;
  export let rates_note = "";
  export let location_label = (value) => value;
  const dispatch = createEventDispatcher();
  $: linked = job.tier !== "Free" && company;
  $: name = linked?.name || job.company_name || "Confidential";
  $: stages = interview_steps(job);
  $: locations = [...new Set((job.locations || job.location_ids || []).map(location_label))];
  $: description = job.description || [job.summary, ...(job.responsibilities?.length ? ["## What you will do", ...job.responsibilities.map((s) => `- ${s}`)] : []), ...(job.requirements?.length ? ["## What you bring", ...job.requirements.map((s) => `- ${s}`)] : [])].filter(Boolean).join("\n\n");
</script>
<div class:job_preview_shell={preview} class="job_view">
  <section class="detail_hero">
    <div class="detail_arch_art" aria-hidden="true"><span></span><i>✳</i></div>
    <div class="portal_container">
      <div class="detail_company_line"><div class="company_identity">{#if linked}<Company_logo id={company.id || company.slug || job.company} src={company.logo_url || ""} size={48} />{/if}<div><span class="detail_company_name">{name}</span><span class="job_posted">{linked?.sector || linked?.industry || (job.tier === "Free" ? "Independent listing" : "An opportunity to explore")}</span></div></div>
        <div class="detail_actions"><span class="detail_tier">{job.tier || "Free"} listing</span>{#if !preview}<button class="button button_outline button_small" aria-pressed={saved} on:click={() => dispatch("save")}>{saved ? "Saved ✓" : "Save role"}</button><button class="icon_button" aria-label="Share this job" on:click={() => dispatch("share")}>↗</button>{/if}</div></div>
      <div class="detail_title_line"><div><h1>{job.title || "Your next great hire"}<span>.</span></h1>{#if job.summary}<p>{job.summary}</p>{/if}</div></div>
      <div class="detail_location"><span>{job.worldwide || job.location_type === "world_remote" ? "Worldwide remote" : locations.join(" · ") || job.location || "Location not specified"}</span><span>{job.vacancies ? `${job.vacancies} ${job.vacancies === 1 ? "vacancy" : "vacancies"}` : "Vacancies not specified"}</span><span>{Number.isFinite(job.posted) ? job.posted === 0 ? "Posted today" : `Posted ${job.posted} days ago` : ""}</span><span>{preview ? "Candidate preview" : closed ? "Applications closed" : "Actively hiring"}</span></div>
      <div class="detail_currency"><label for={preview ? "preview_salary_currency" : "job_salary_currency"}>View salary in</label><select id={preview ? "preview_salary_currency" : "job_salary_currency"} bind:value={currency}><option>INR</option><option>USD</option><option>EUR</option><option>GBP</option></select>{#if rates_note}<small>{rates_note}</small>{/if}</div>
      <div class="job_facts_strip">
        <div><span>COMPENSATION<strong>{salary_text || "Not specified"}</strong>{#if original_salary}<small>Posted in {job.currency}: {original_salary}</small>{/if}</span></div>
        <div><span>WORK MODE<strong>{job.mode || job.modes?.join(" · ") || job.work_modes?.join(" · ") || "Not specified"}</strong></span></div>
        <div><span>EMPLOYMENT TYPE<strong>{job.type || job.types?.join(" · ") || job.work_types?.join(" · ") || "Not specified"}</strong></span></div>
        <div><span>EXPERIENCE<strong>{job.min_experience ?? job.experience_years ?? 0}+ years</strong></span></div>
      </div>
      {#if metrics}<div class="detail_stats" aria-label="Job posting activity"><div><strong>{metrics.views ?? 0}</strong><small>Role views</small></div><div><strong>{metrics.applications ?? metrics.applicants ?? 0}</strong><small>{job.application === "External" ? "Recorded applications" : "Applications"}</small></div><div><strong>{metrics.recruiter_actions ?? 0}</strong><small>Recruiter actions</small></div>{#if metrics.high_fit != null}<div><strong>{metrics.high_fit}</strong><small>Applications above 70% match</small></div>{/if}{#if metrics.preview}<small>Sample activity</small>{/if}</div>{/if}
    </div>
  </section>
  <div class="portal_container detail_grid">
    <article class="job_description">
      <nav class="detail_tabs" aria-label="Job sections"><a href="#job-overview">The opportunity</a><a href="#job-interviews">Hiring process</a>{#if linked}<a href="#job-company">The company</a>{/if}</nav>
      <section id="job-overview" class="description_section"><span class="eyebrow_label">A LITTLE ABOUT THE ROLE</span><div class="job_preview_description">{@html render_markdown(description || "A description has not been added yet.")}</div>
        <dl class="requirement_facts"><div><dt>Notice periods accepted</dt><dd>{(job.notice || job.notice_periods || []).join(" · ") || "Not specified"}</dd></div><div><dt>Relocation support</dt><dd>{job.relocation || "Not specified"}</dd></div><div><dt>Interview rounds</dt><dd>{stages.length || job.interview_rounds || job.rounds || 0}</dd></div><div><dt>Application method</dt><dd>{job.application || "Easy apply"}</dd></div><div><dt>Vacancies</dt><dd>{job.vacancies || "Not specified"}</dd></div></dl>
      </section>
      <section id="job-interviews" class="description_section"><span class="eyebrow_label">KNOW WHAT COMES NEXT</span><h2>A conversation, step by step.</h2><ol class="hiring_steps">{#each stages as stage, i}<li><span class="step_number">{String(i + 1).padStart(2, "0")}</span><div><h3>{stage.title}<span>{stage.duration || ""}</span></h3>{#if stage.description}<p>{stage.description}</p>{/if}</div></li>{:else}<li><p>The employer has not added interview details yet.</p></li>{/each}</ol></section>
      {#if linked}<section id="job-company" class="description_section"><span class="eyebrow_label">THE PEOPLE BEHIND THE WORK</span><h2>{company.name}</h2><p>{company.description || company.about || ""}</p>{#if company.benefits?.length}<ul class="description_list">{#each company.benefits as benefit}<li>{typeof benefit === "string" ? benefit : benefit.title || benefit.name}</li>{/each}</ul>{/if}</section>{/if}
      <section class="apply_section"><div><span class="eyebrow_label">SEE YOURSELF HERE?</span><h2>Let’s open that door.</h2></div><slot name="apply"><button class="button button_terracotta" disabled={preview || closed || applied} on:click={() => dispatch("apply")}>{preview ? "Apply · preview only" : closed ? "Applications closed" : applied ? "Already applied" : "Apply for this role"}</button></slot></section>
      <slot name="management" />
      {#if !preview}<div class="report_row"><span>Something doesn’t look right?</span><button on:click={() => dispatch("report")}>Report this listing ↗</button></div>{/if}
    </article>
    <aside class="detail_sidebar">
      {#if job.tier === "Premium" && poster}<section class="detail_company_card job_poster_card"><span class="eyebrow_label">YOUR FIRST CONNECTION</span><div class="poster_identity">{#if poster.photo}<img src={poster.photo} alt="" width="52" height="52" />{:else}<span class="person_initials">{poster.name?.slice(0, 1) || "R"}</span>{/if}<div><h2>{poster.name || "Recruiter"}</h2><p>{poster.title || "Hiring team"}</p></div></div>{#if poster.href}<a class="text_link" href={poster.href}>View profile ↗</a>{/if}<div class="profile_socials">{#each poster.social_links || [] as link}<Social_icon {link} />{/each}</div></section>{/if}
      <section class="detail_skills_card"><Job_skill_match {job} readonly={preview} /></section>
      {#if linked}<section class="detail_company_card"><span class="eyebrow_label">MEET YOUR NEXT TEAM</span><h2>{company.name}</h2><p>{company.description || company.about || ""}</p><a class="button button_outline button_full" href={`/company/${company.slug || company.id}`}>Explore the company ↗</a></section>{/if}
    </aside>
  </div>
</div>
