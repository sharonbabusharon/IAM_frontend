<script>
  import Job_view from "./job_view.svelte";
  import { normalise_job_post } from "./job_post_rules.js";
  import { converted_salary } from "./currency.js";
  import { profile } from "./state.js";
  import { rates } from "./reference.js";
  export let form;
  export let company = null;
  export let location_label = (id) => id;
  let currency = "INR";
  $: job = normalise_job_post(form);
  $: poster = { name: $profile.name, title: $profile.title, social_links: $profile.social_links, href: "/profile" };
</script>
<Job_view {job} company={job.tier === "Premium" ? company : null} {poster} preview bind:currency {location_label} salary_text={converted_salary(job, currency, $rates)} maximum_salary_text={converted_salary({ ...job, salary_min: null }, currency, $rates).replace(/^Up to /, "")} original_salary={converted_salary(job, job.currency, $rates)} />
