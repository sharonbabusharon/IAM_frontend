<script>
  import { createEventDispatcher } from "svelte";
  import Company_logo from "./company_logo.svelte";
  import Social_icon from "./social_icon.svelte";
  import Icon from "./icon.svelte";
  import Job_skill_match from "./job_skill_match.svelte";
  import { render_markdown } from "./markdown.js";
  import { job_details, apply_label } from "./job_detail_model.js";
  export let job;
  export let company = null;
  export let poster = null;
  export let metrics = null;
  export let currency = "INR";
  export let salary_text = "";
  export let maximum_salary_text = "";
  export let original_salary = "";
  export let preview = false;
  export let saved = false;
  export let closed = false;
  export let applied = false;
  export let rates_note = "";
  export let response_rate = null;
  export let location_label = (value) => value;
  const dispatch = createEventDispatcher();
  let match = null;
  $: details = job_details(job, location_label);
  $: linked = job.tier !== "Free" && company;
  $: company_name = linked?.name || job.company_name || "Confidential";
  $: action_text = apply_label({ preview, closed, applied, application: job.application });
  $: locked = preview || closed || applied;
  $: logistics = [
    ["Notice accepted", details.notice], ["Relocation", job.relocation || "Not specified"],
    ["Interviews", details.rounds], ["Application", job.application || "Easy apply"],
    ["Vacancies", details.vacancies], ["Posted", details.posted],
  ];
</script>

<div class="jd_page" class:jd_preview={preview}>
  {#if metrics}<div class="jd_activity" aria-label="Listing activity"><div class="jd_container">
    <span><strong>{metrics.views ?? "—"}</strong> views</span><span><strong>{metrics.applications ?? metrics.applicants ?? "—"}</strong> applications</span><span><strong>{metrics.recruiter_actions ?? "—"}</strong> HR actions</span>{#if metrics.high_fit != null}<span><strong>{metrics.high_fit}</strong> above 70% match</span>{/if}{#if metrics.preview}<small>Sample activity</small>{/if}
  </div></div>{/if}
  <header class="jd_hero"><div class="jd_container">
    <nav class="jd_breadcrumb" aria-label="Breadcrumb">{#if preview}<span>Jobs</span>{:else}<a href="/jobs">Jobs</a>{/if}<span aria-hidden="true">/</span><span>{company_name}</span></nav>
    <h1>{job.title || "Untitled role"}</h1>
    {#if job.summary}<p class="jd_summary">{job.summary}</p>{/if}
    <div class="jd_identity">
      {#if linked}<a class="jd_company_link" href={`/company/${company.slug || company.id}`}><Company_logo id={company.id || company.slug || job.company} src={company.logo_url || ""} size={24} />{company_name}</a>{:else}<span>{company_name}</span>{/if}
      {#if linked?.sector || linked?.industry}<span class="jd_sector">{linked.sector || linked.industry}</span>{/if}
      <span class="jd_tier" class:premium={job.tier === "Premium"}>{job.tier || "Free"} listing</span>
      <a class="jd_match_link" href="#job-skills">{preview ? "Required skills" : match?.signed_in && match?.score != null ? `${match.score}% skill match` : "Compare your skills"}<span aria-hidden="true"> ↓</span></a>
      {#if closed || applied || preview}<span class="jd_status">{preview ? "Candidate preview" : closed ? "Applications closed" : "Already applied"}</span>{/if}
    </div>
  </div></header>

  <div class="jd_container jd_content">
    <section class="jd_overview jd_card" aria-labelledby="job-overview-heading">
      <div class="jd_section_heading"><h2 id="job-overview-heading">Role overview & logistics</h2><label class="jd_currency">Currency<select aria-label="View salary in" bind:value={currency}><option>INR</option><option>USD</option><option>EUR</option><option>GBP</option></select></label></div>
      <dl class="jd_primary_facts">
        <div class="jd_salary"><dt>{job.salary_hidden || job.salary_max == null ? "Salary" : "Maximum offered salary"}</dt><dd>{maximum_salary_text || salary_text || "Not specified"}</dd>{#if original_salary && !job.salary_hidden && (currency !== job.currency || job.salary_min != null)}<small>Posted: {original_salary}</small>{/if}{#if rates_note}<small>{rates_note}</small>{/if}</div>
        <div><dt>Workplace</dt><dd>{details.mode}</dd><small>{details.location}</small></div>
        <div><dt>Employment</dt><dd>{details.type}</dd></div>
        <div><dt>Experience</dt><dd>{details.experience}</dd></div>
      </dl>
      <dl class="jd_logistics">{#each logistics as [label, value]}<div><dt>{label}</dt><dd>{value}</dd></div>{/each}</dl>
        {#if response_rate && response_rate.rate != null}<div class="jd_response" class:premium={job.tier === "Premium"}><strong>{response_rate.rate}%</strong><span>Applications acted on<small>{job.tier === "Premium" ? "Above 70% match only" : "All applications"} · Past 90 days{metrics?.preview ? " · Sample" : ""}</small></span></div>{/if}
    </section>

    <div class="jd_columns"><div class="jd_main">
      <nav class="jd_sections" aria-label="Job sections"><a href="#job-opportunity">The role</a><a href="#job-skills">Skills</a><a href="#job-interviews">Interviews</a>{#if linked}<a href="#job-company">Company</a>{/if}{#if poster && job.tier === "Premium"}<a href="#job-poster">Posted by</a>{/if}</nav>
      <section id="job-opportunity" class="jd_card jd_opportunity"><h2>The opportunity</h2><div class="jd_description">{@html render_markdown(details.description)}</div></section>
      <section id="job-skills" class="jd_card"><Job_skill_match {job} readonly={preview} on:match={(event) => match = event.detail} /></section>
      <section id="job-interviews" class="jd_card"><div class="jd_section_heading"><h2>Interview process</h2><span class="jd_muted">{details.rounds}</span></div>
        {#if details.stages.length}<ol class="jd_interviews">{#each details.stages as stage, i}<li><span class="jd_step" aria-hidden="true">{i + 1}</span><div><h3>{stage.title}</h3>{#if stage.duration}<small>{stage.duration}</small>{/if}{#if stage.description}<p>{stage.description}</p>{/if}</div></li>{/each}</ol>{:else}<p class="jd_empty">{details.rounds === "0 rounds" ? "No interview rounds listed." : "The employer has not shared the interview stages yet."}</p>{/if}
      </section>
      {#if linked}<section id="job-company" class="jd_card"><div class="jd_section_heading"><h2>About {company.name}</h2><a href={`/company/${company.slug || company.id}`}>Company profile ↗</a></div><p class="jd_company_description">{company.description || company.about || "Company information has not been added yet."}</p>{#if company.benefits?.length}<ul class="jd_benefits">{#each company.benefits as benefit}<li>{typeof benefit === "string" ? benefit : benefit.title || benefit.name}</li>{/each}</ul>{/if}</section>{/if}
      {#if job.tier === "Premium" && poster}<section id="job-poster" class="jd_card jd_poster"><div class="jd_poster_identity">{#if poster.photo}<img src={poster.photo} alt="" width="48" height="48" />{:else}<span class="jd_poster_initial" aria-hidden="true">{poster.name?.slice(0, 1) || "R"}</span>{/if}<div><span class="jd_muted">Job posted by</span><h2>{poster.name || "Recruiter"}</h2>{#if poster.title}<p>{poster.title}</p>{/if}</div>{#if poster.href}<a href={poster.href}>View profile ↗</a>{/if}</div>
        {#if poster.social_links?.length}<div class="jd_socials">{#each poster.social_links as link}<Social_icon {link} />{/each}</div>{/if}

      </section>{/if}
      <slot name="management" />
      {#if !preview}<div class="jd_report"><button on:click={() => dispatch("report")}>Report a problem with this listing</button></div>{/if}
    </div>
    <aside class="jd_aside"><div class="jd_card jd_checklist"><h2>Before you apply</h2><ul><li><Icon name="location" size={16} /><span><strong>{details.mode}</strong>{details.location}</span></li><li><Icon name="briefcase" size={16} /><span><strong>{job.application || "Easy apply"}</strong>{job.application === "External" ? "Continue on the employer’s website" : job.application === "Email" ? "Send an application by email" : "Review your details before submitting"}</span></li><li><Icon name="check" size={16} /><span><strong>{match?.signed_in && match?.total ? `${match.present} of ${match.total} skills on your profile` : "Check the role’s requirements"}</strong><a href="#job-skills">Review your skills ↓</a></span></li></ul><p>A skill match compares listed skills. It isn’t an assessment or a hiring decision.</p></div></aside>
    </div>
  </div>

  <div class="jd_action_bar" role="region" aria-label="Job actions"><div class="jd_action_inner"><div class="jd_action_role"><strong>{job.title || "Untitled role"}</strong><span>{company_name}</span></div><div class="jd_action_buttons">
    <button class="jd_secondary" disabled={preview} on:click={() => dispatch("share")}><Icon name="share" size={17} /><span>Share</span></button>
    <button class="jd_secondary" disabled={preview} aria-pressed={saved} on:click={() => dispatch("save")}><Icon name={saved ? "check" : "bookmark"} size={17} /><span>{saved ? "Saved" : "Save"}</span></button>
    <slot name="apply"><button class="jd_primary" disabled={locked} on:click={() => dispatch("apply")}>{action_text}{#if !locked}<Icon name="arrow-up-right" size={17} />{/if}</button></slot>
  </div></div></div>
</div>

<style>
  :global(.portal:has(.jd_page:not(.jd_preview)) .portal_footer){padding-bottom:calc(110px + env(safe-area-inset-bottom))}
  :global(.portal:has(.jd_page:not(.jd_preview)) .toast_region){bottom:calc(110px + env(safe-area-inset-bottom))}
  .jd_page{--jd_ink:#142443;--jd_line:#dfe5f0;--jd_muted:#62708a;color:var(--jd_ink);padding-bottom:100px;background:#f5f7fc}.jd_container{max-width:1240px;margin:0 auto;padding:0 32px}.jd_activity{background:#eef2fb;border-bottom:1px solid var(--jd_line);font-size:11px;color:#52637e}.jd_activity>.jd_container{display:flex;flex-wrap:wrap;align-items:center;gap:8px 24px;min-height:36px;padding-top:8px;padding-bottom:8px}.jd_activity small{margin-left:auto;font-size:10px}.jd_activity strong{color:#243756}
  .jd_hero{background:#132441;color:#fff;padding:26px 0 30px}.jd_breadcrumb{display:flex;gap:10px;font-size:11px;color:#c3cce0;margin-bottom:15px;line-height:1.5}.jd_breadcrumb a{color:inherit}.jd_hero h1{margin:0;font-size:clamp(28px,3.2vw,42px);letter-spacing:-1.2px;line-height:1.18;color:#fff;overflow-wrap:anywhere}.jd_summary{max-width:780px;line-height:1.6;font-size:14px;color:#d8e1f3;margin:12px 0 0}.jd_identity{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-top:20px;font-size:12px}.jd_identity>span,.jd_company_link,.jd_match_link{padding:7px 11px;border:1px solid #46556e;border-radius:8px;line-height:1.5}.jd_company_link{display:flex;gap:9px;align-items:center;color:white;text-decoration:none}.jd_identity .jd_sector{border-color:transparent;color:#c6d2e8}.jd_identity .jd_tier{background:#e9edf6;color:#35435b;border-color:transparent}.jd_identity .premium{background:#d5f591;color:#253b18}.jd_match_link{color:#e2e5ff;background:#343b74;text-decoration:none}.jd_identity .jd_status{color:#fff1bb}
  .jd_content{padding-top:24px}.jd_card{background:#fff;border:1px solid var(--jd_line);border-radius:16px;padding:24px;min-width:0}.jd_card h2{font-size:21px;letter-spacing:-.5px;line-height:1.35;margin:0;color:var(--jd_ink)}.jd_section_heading{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:20px}.jd_section_heading>a,.jd_poster_identity>a{font-size:12px;color:#3453ed;text-decoration:none;min-height:40px;display:flex;align-items:center}.jd_section_heading h2{font-size:17px}.jd_currency{display:flex;align-items:center;gap:9px;font-size:11px;color:var(--jd_muted)}.jd_currency select{font:inherit;font-size:13px;border:1px solid #dce2ed;color:#213553;background:#f8faff;border-radius:8px;min-height:38px;padding:7px 10px}.jd_primary_facts{display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:20px;padding:18px 0 24px;margin:0;border-top:1px solid #edf0f6}.jd_primary_facts div,.jd_logistics div{min-width:0}.jd_primary_facts dt,.jd_logistics dt{font-size:11px;color:var(--jd_muted);margin-bottom:7px;line-height:1.5}.jd_primary_facts dd{font-size:17px;line-height:1.4;font-weight:650;margin:0;letter-spacing:-.25px;overflow-wrap:anywhere}.jd_primary_facts small{display:block;font-size:11px;color:var(--jd_muted);line-height:1.6;margin-top:6px;overflow-wrap:anywhere}.jd_logistics{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;padding:0;margin:0}.jd_logistics>div{background:#f6f8fc;border:1px solid #edf0f6;border-radius:9px;padding:12px}.jd_logistics dd{font-size:12px;line-height:1.6;font-weight:550;margin:0;overflow-wrap:anywhere}
  .jd_columns{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:24px;margin-top:24px;align-items:start}.jd_main{display:grid;gap:18px;min-width:0}.jd_main>section{scroll-margin-top:105px}.jd_sections{display:flex;gap:22px;overflow-x:auto;white-space:nowrap;border-bottom:1px solid var(--jd_line);padding:0 4px}.jd_sections a{color:#4c5f81;text-decoration:none;min-height:44px;display:flex;align-items:center;font-size:12px;font-weight:550}.jd_sections a:hover{color:#3453ed}.jd_description{font-size:14px;line-height:1.8;color:#495972}.jd_description :global(h3){font-size:16px;line-height:1.5;margin:22px 0 10px;color:#15284c;font-weight:650;letter-spacing:-.25px}.jd_description :global(ul){padding-left:20px;margin:10px 0 0}.jd_description :global(li){padding-left:4px;margin:7px 0}.jd_description :global(p){margin:14px 0}.jd_description :global(li::marker){color:#3453ed}.jd_empty{color:var(--jd_muted);font-size:13px;line-height:1.6;margin:0}.jd_muted{font-size:11px;color:var(--jd_muted)}.jd_interviews{list-style:none;padding:0;margin:0;display:grid;gap:20px}.jd_interviews li{display:flex;gap:14px}.jd_step{height:28px;width:28px;border-radius:8px;background:#edf1ff;color:#3453ed;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:12px;flex-shrink:0}.jd_interviews h3{font-size:14px;line-height:1.5;margin:1px 0 5px}.jd_interviews small{font-size:12px;color:var(--jd_muted)}.jd_interviews p{font-size:13px;line-height:1.7;color:#53627c;margin:7px 0 0}.jd_company_description{font-size:14px;line-height:1.8;color:#53627c;margin:0}.jd_benefits{list-style:none;display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:18px 0 0}.jd_benefits li{font-size:11px;background:#eef3e5;color:#425b2d;padding:6px 10px;border-radius:6px}
  .jd_poster_identity{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.jd_poster_identity>div{flex:1;min-width:130px}.jd_poster_identity h2{font-size:18px;margin:4px 0}.jd_poster_identity p{font-size:12px;color:var(--jd_muted);margin:0}.jd_poster_identity img{border-radius:12px;object-fit:cover}.jd_poster_initial{width:48px;height:48px;background:#e8eaff;color:#3453ed;display:flex;align-items:center;justify-content:center;border-radius:12px;font-size:20px}.jd_socials{display:flex;gap:10px;margin-top:18px}.jd_response{display:flex;align-items:center;gap:12px;border:1px solid #efc7c0;background:#fff0ed;color:#95332b;padding:12px;border-radius:10px;margin-top:20px}.jd_response.premium{background:#fff6de;border-color:#e8d39c;color:#72500b}.jd_response>strong{font-size:24px}.jd_response>span{font-size:12px;line-height:1.5}.jd_response small{font-size:10px;display:block;margin-top:4px}.jd_report{display:flex;justify-content:flex-start}.jd_report button{font:inherit;font-size:12px;color:#65748d;background:none;border:0;padding:8px 0;min-height:44px;text-align:left;cursor:pointer}
  .jd_aside{position:sticky;top:105px}.jd_checklist{padding:20px}.jd_checklist h2{font-size:15px}.jd_checklist ul{list-style:none;padding:0;margin:20px 0;display:grid;gap:20px}.jd_checklist li{display:flex;gap:10px;font-size:12px;color:#61708b;line-height:1.6}.jd_checklist li :global(svg){flex-shrink:0;margin-top:3px}.jd_checklist strong{display:block;color:#223454;font-size:12px;margin-bottom:4px}.jd_checklist a{color:#3453ed}.jd_checklist p{border-top:1px solid var(--jd_line);padding-top:14px;margin:0;font-size:11px;line-height:1.7;color:#65748d}
  .jd_action_bar{position:fixed;bottom:0;left:0;right:0;z-index:45;border-top:1px solid #dce2ef;background:rgba(255,255,255,.98);padding:12px 24px calc(12px + env(safe-area-inset-bottom));box-shadow:0 -4px 18px #14244308}.jd_action_inner{max-width:1176px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:24px}.jd_action_role{display:grid;gap:4px;min-width:0}.jd_action_role strong{font-size:14px;max-width:440px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.jd_action_role span{font-size:11px;color:#61708b}.jd_action_buttons{display:flex;gap:10px}.jd_action_buttons button{font:inherit;font-size:13px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:9px;min-height:44px;padding:11px 22px;border-radius:10px;cursor:pointer;line-height:1.4}.jd_action_buttons .jd_secondary{border:1px solid #d5ddeb;background:#fff;color:#283958}.jd_action_buttons .jd_secondary[aria-pressed=true]{background:#edf1ff;border-color:#b6c2f3;color:#2949d5}.jd_action_buttons .jd_primary{border:1px solid #3453ef;background:#3453ef;color:#fff;min-width:180px}.jd_action_buttons button:disabled{cursor:default;opacity:.65}.jd_action_buttons button:focus-visible,.jd_sections a:focus-visible,.jd_report button:focus-visible{outline:3px solid #879aff;outline-offset:3px}.jd_preview{padding-bottom:0}.jd_preview .jd_action_bar{position:static;margin-top:24px}.jd_preview .jd_container{padding:0 20px}.jd_preview .jd_columns{grid-template-columns:1fr}.jd_preview .jd_aside{display:none}.jd_preview .jd_action_role{display:none}.jd_preview .jd_action_inner{justify-content:center}.jd_preview .jd_primary_facts{grid-template-columns:repeat(2,minmax(0,1fr))}.jd_preview .jd_logistics{grid-template-columns:repeat(3,minmax(0,1fr))}
  @media(max-width:900px){.jd_columns{grid-template-columns:1fr}.jd_aside{display:none}.jd_logistics{grid-template-columns:repeat(3,minmax(0,1fr))}.jd_primary_facts{grid-template-columns:repeat(2,minmax(0,1fr))}.jd_action_role strong{max-width:250px}}
  @media(max-width:600px){.jd_page{padding-bottom:88px}.jd_container{padding:0 16px}.jd_activity>.jd_container{gap:5px 13px;font-size:10px;min-height:34px}.jd_activity small{margin-left:0}.jd_hero{padding:18px 0 22px}.jd_breadcrumb{margin-bottom:12px}.jd_hero h1{font-size:29px;letter-spacing:-.9px}.jd_summary{font-size:13px;line-height:1.65;margin-top:10px}.jd_identity{gap:8px;margin-top:16px;font-size:11px}.jd_identity>span,.jd_company_link,.jd_match_link{padding:6px 9px}.jd_identity .jd_sector{display:none}.jd_content{padding-top:16px}.jd_card{padding:18px;border-radius:13px}.jd_section_heading{margin-bottom:14px;gap:10px}.jd_section_heading h2{font-size:15px}.jd_currency{font-size:10px}.jd_currency select{min-height:40px;font-size:16px;max-width:88px;padding:5px 7px}.jd_primary_facts{gap:16px;padding:16px 0 18px;grid-template-columns:1fr 1fr}.jd_primary_facts .jd_salary{grid-column:1/-1}.jd_primary_facts dd{font-size:15px}.jd_primary_facts .jd_salary dd{font-size:20px}.jd_primary_facts dt{font-size:10px}.jd_primary_facts small{font-size:11px}.jd_logistics{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.jd_logistics>div{padding:10px}.jd_logistics dt{font-size:10px;margin-bottom:4px}.jd_logistics dd{font-size:12px}.jd_columns{margin-top:14px;gap:0}.jd_main{gap:14px}.jd_sections{gap:22px}.jd_card h2{font-size:18px}.jd_section_heading h2{font-size:15px}.jd_description,.jd_company_description{font-size:13px;line-height:1.75}.jd_description :global(h3){font-size:15px;margin-top:18px}.jd_poster_identity{gap:12px}.jd_poster_identity>a{margin-left:60px;min-height:32px}.jd_action_bar{padding:10px 12px calc(10px + env(safe-area-inset-bottom))}.jd_action_role{display:none}.jd_action_inner{display:block}.jd_action_buttons{display:grid;grid-template-columns:auto auto minmax(0,1fr);gap:8px}.jd_action_buttons button{font-size:12px;padding:10px 12px;gap:6px;min-height:46px;min-width:0}.jd_action_buttons .jd_primary{min-width:0}.jd_primary :global(svg){display:none}.jd_main>section{scroll-margin-top:85px}.jd_preview .jd_logistics{grid-template-columns:repeat(2,minmax(0,1fr))}.jd_preview{padding-bottom:0}}
  @media(prefers-reduced-motion:reduce){.jd_page{scroll-behavior:auto}}
</style>
