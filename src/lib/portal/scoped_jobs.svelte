<script>
  import { validate_form } from "$lib/portal/validate_form.js";
 import { browser } from "$app/environment";
 import { default_filters } from "./search.js";
 import Filter_panel from "./filter_panel.svelte";
 import Designation_picker from "./designation_picker.svelte";
 import Location_search from "./location_search.svelte";
 import Job_card from "./job_card.svelte";
 import { jobs_api, to_card, to_criteria } from "./jobs_api.js";
 import { rates, location_label, skills, designations } from "./reference.js";
 import { my_skill_names } from "./my_skills.js";
 import { skill_match } from "./membership_rules.js";
 export let poster_id = "";
 export let company_id = "";
 let filters = default_filters();
 let applied = default_filters();
 let show_filters = false;
 let results = [];
 let loading = false;
 let error = "";
 let page_number = 1;
 let has_more = false;
 let request = 0;
 $: if (browser) load(applied, poster_id, company_id, page_number, $rates);
 async function load(values, poster, company, page, currency_rates) {
  const current_request = ++request;
  if (!poster && !company) { results = []; error = "Public job listings are not available for this profile yet."; return; }
  loading = true;
  const result = await jobs_api.search({
   ...to_criteria(values, { rates: currency_rates, page, page_size: 20,
    skill_ids: Object.fromEntries($skills.map((s) => [s.name, s.id])),
    designation_ids: Object.fromEntries($designations.map((s) => [s.name, s.id])) }),
   recruiter_id: poster, company,
  });
  if (current_request !== request) return;
  loading = false;
  error = result.ok ? "" : result.error;
  const rows = result.ok ? result.data.jobs || [] : [];
  has_more = rows.length === 20;
  results = rows.map((job) => to_card(job, $location_label)).filter((job) =>
   (!poster || String(job.recruiter_id) === String(poster)) &&
   (!company || job.company === company) && job.tier !== "Free" &&
   (!values.min_match || skill_match(job, $my_skill_names) >= values.min_match));
 }
 function search() { page_number = 1; applied = structuredClone(filters); }
 function reset() { filters = default_filters(); search(); }
</script>
<div class="scoped_jobs">
 <form use:validate_form class="scoped_search" on:submit|preventDefault={search}>
  <div class="scoped_search_fields"><Designation_picker bind:selected={filters.designations} bind:query={filters.query} /><Location_search bind:selected={filters.locations} bind:worldwide={filters.worldwide} bind:query={filters.location} /></div>
  <div class="scoped_search_actions"><button type="button" class="button button_outline button_small" aria-expanded={show_filters} on:click={() => (show_filters = !show_filters)}>Filters {show_filters ? "−" : "+"}</button><label class="field_label"><span class="sr_only">Sort jobs</span><select class="field_input" bind:value={filters.sort}><option value="newest">Newest first</option><option value="salary">Highest salary</option><option value="title">Job title</option></select></label><button type="button" class="text_link" on:click={reset}>Reset</button><button class="button button_dark">Search jobs ↗</button></div>
  {#if show_filters}<Filter_panel bind:filters scope="scoped-jobs" />{/if}
 </form>
 {#if loading}<p role="status">Searching…</p>{:else if error}<p role="alert">{error}</p><button class="text_link" on:click={search}>Try again</button>{/if}
 <p class="work_note" aria-live="polite">{results.length} matching opportunities · {company_id ? "From this company" : "From this profile"}</p>
 <div class="results_jobs grid_view">{#each results as job (job.id)}<Job_card {job} />{:else}<p class="workspace_hint">{loading ? "Loading opportunities…" : error ? "Listings unavailable." : "No searchable roles match these filters."}</p>{/each}</div>
 <div class="form_actions"><button class="button button_outline button_small" disabled={page_number === 1 || loading} on:click={() => page_number--}>Previous</button><span>Page {page_number}</span><button class="button button_outline button_small" disabled={!has_more || loading} on:click={() => page_number++}>Next</button></div>
</div>
