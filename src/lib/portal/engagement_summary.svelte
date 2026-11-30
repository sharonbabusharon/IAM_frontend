<script>
  import { createEventDispatcher } from "svelte";
  import Hidden_value from "./hidden_value.svelte";
  import { engagement_privacy, field_hidden } from "./review_rules.js";
  export let profile;
  export let public_view = false;
  export let format_amount = (value) => `${profile.salary_currency || "INR"} ${Number(value || 0).toLocaleString()}`;
  export let location_label = (value) => value;
  const dispatch = createEventDispatcher();
  function value_for(key) {
    if (["current_salary", "expected_salary", "hourly_rate"].includes(key))
      return profile[key] ? format_amount(profile[key]) + (key === "hourly_rate" ? " / hour" : key === "current_salary" ? ` / ${profile.current_salary_period || "year"}` : " / year") : "Not specified";
    if (key === "target_roles") return profile.roles || profile.target_roles?.join(", ") || "Not specified";
    if (key === "preferred_locations") return [...(profile.preferred_locations || []).map(location_label), ...(profile.open_to_remote ? ["Worldwide remote"] : [])].join(" · ") || "No preference";
    if (key === "current_work_arrangement") return profile.current_work_arrangement || profile.experiences?.find((e) => e.current)?.work_arrangement || "Not specified";
    if (key === "current_work_type") return profile.current_work_type || profile.experiences?.find((e) => e.current)?.type || "Not currently employed";
    if (key === "notice" && (profile.is_serving_notice || profile.availability === "Serving notice")) return `Serving notice · ${profile.last_working_date || "Date not set"}`;
    if (key === "notice" && profile.notice_unit) return `${profile.notice_value || 0} ${profile.notice_unit}`;
    const value = profile[key];
    return (Array.isArray(value) ? value.join(" · ") : value) || "Not specified";
  }
</script>
{#each [{ title: "Current engagement", rows: engagement_privacy.slice(0, 5) }, { title: "New engagement", rows: engagement_privacy.slice(5) }] as group}
  <section class="profile_side_card engagement_card">
    <div class="side_card_heading"><h2>{group.title}</h2>{#if !public_view}<button class="icon_button" aria-label={`Edit ${group.title.toLowerCase()}`} on:click={() => dispatch("edit")}>↗</button>{/if}</div>
    <dl class="career_preferences">
      {#each group.rows as [key, label]}<div><dt>{label}</dt><dd>{#if field_hidden(profile, key, public_view)}<Hidden_value />{:else}{value_for(key)}{/if}</dd></div>{/each}
    </dl>
  </section>
{/each}
