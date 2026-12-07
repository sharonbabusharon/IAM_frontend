<script>
  import { createEventDispatcher } from "svelte";
  import Hidden_value from "./hidden_value.svelte";
  import { field_hidden } from "./review_rules.js";
  import { location_name } from "./filter_options.js";
  export let profile;
  export let public_view = false;
  export let location_label = location_name;
  export let availability_text = "";
  export let skills_href = "/profile#profile-skills";
  const dispatch = createEventDispatcher();
  $: current_role = profile.experiences?.find((entry) => entry.current);
  $: availability = availability_text || (profile.is_serving_notice
    ? `Serving notice · ${profile.last_working_date || "Date not added"}`
    : profile.notice_unit ? `${profile.notice_value || 0} ${profile.notice_unit}` : profile.notice || "Not specified");
  $: facts = [
    ["location", "Based in", profile.location],
    ["preferred_locations", "Open to locations", [...(profile.preferred_locations || []).map(location_label), ...(profile.open_to_remote ? ["Worldwide remote"] : [])].join(" · ")],
    ["target_roles", "Next move", profile.roles || profile.target_roles?.join(", ")],
    ["notice", "Availability", availability],
    ["work_mode", "Preferred workplace", profile.work_mode],
    ["work_types", "Looking for", profile.work_types?.join(" · ")],
  ];
</script>

<div class="candidate_snapshot">
  <div class="snapshot_heading">
    <div><span class="snapshot_eyebrow">THE PERSON AT A GLANCE</span><h1>{profile.name}</h1><p class="snapshot_role">{profile.title} <span>· {profile.experience || `${profile.experience_years || 0} years`}</span></p></div>
    {#if !public_view}<button class="button button_outline button_small" on:click={() => dispatch("edit")}>Edit profile</button>{/if}
  </div>
  <div class="snapshot_status"><span class:available={profile.open}>{profile.open ? "Open to opportunities" : "Not actively looking"}</span><span>{#if field_hidden(profile, "current_work_type", public_view)}<Hidden_value label="Employment details private" />{:else}{current_role ? `${current_role.title} at ${current_role.company}` : "No current role listed"}{/if}</span></div>
  <div class="snapshot_skills" aria-label="Key skills">{#each profile.skills.slice(0, 5) as skill}<span>{skill}</span>{/each}{#if profile.skills.length > 5}<a href={skills_href}>+{profile.skills.length - 5} more</a>{/if}</div>
  <dl class="snapshot_facts">{#each facts as [key, label, value]}<div><dt>{label}</dt><dd>{#if field_hidden(profile, key, public_view)}<Hidden_value />{:else}{value || "Not specified"}{/if}</dd></div>{/each}</dl>
  {#if !public_view}<button class="snapshot_edit" on:click={() => dispatch("preferences")}>Edit career preferences ↗</button>{/if}
</div>

<style>
  .candidate_snapshot{padding:28px 30px 18px;border-top:4px solid #3453ef;border-radius:20px 20px 0 0}
  .snapshot_heading{display:flex;justify-content:space-between;align-items:center;gap:16px}.snapshot_heading>div{min-width:0}.snapshot_eyebrow{font-size:10px;letter-spacing:.13em;color:#536481;font-weight:650}
  h1{font-size:36px;line-height:1.15;letter-spacing:-1.2px;margin:10px 0 7px;overflow-wrap:anywhere}.snapshot_role{margin:0;font-size:17px;line-height:1.5}.snapshot_role span{color:#59677d;font-size:14px}
  .snapshot_status{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:16px 0;font-size:12px;color:#52627a;line-height:1.5}.snapshot_status>span:first-child{padding:5px 10px;background:#f0f2f7;border-radius:6px}.snapshot_status>span.available{background:#e9f2d5;color:#3d5a23}
  .snapshot_skills{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:18px}.snapshot_skills span,.snapshot_skills a{font-size:12px;line-height:1.5;padding:5px 9px;background:#f0f3ff;border-radius:6px;color:#2d477d}.snapshot_skills a{display:inline-flex;align-items:center;text-decoration:underline;min-height:32px}
  .snapshot_facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px 24px;margin:0;padding-top:18px;border-top:1px solid #e2e7f1}.snapshot_facts div{min-width:0}.snapshot_facts dt{font-size:11px;color:#61708a;margin-bottom:5px}.snapshot_facts dd{margin:0;font-size:14px;font-weight:550;line-height:1.5;overflow-wrap:anywhere}.snapshot_edit{background:none;border:0;padding:12px 0 0;min-height:40px;font:inherit;font-size:12px;color:#3155ed;text-align:left;cursor:pointer}
  @media(max-width:700px){.candidate_snapshot{padding:18px 18px 10px}.snapshot_heading{align-items:flex-start}.snapshot_heading .button{font-size:11px;padding:8px 10px;min-height:40px;flex-shrink:0}h1{font-size:28px;margin-top:7px;letter-spacing:-.8px}.snapshot_role{font-size:15px}.snapshot_role span{font-size:12px}.snapshot_facts{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 16px;padding-top:14px}.snapshot_facts dd{font-size:13px}.snapshot_status{margin:12px 0}.snapshot_skills{margin-bottom:14px}}
  @media(max-width:360px){.snapshot_heading{flex-wrap:wrap}.snapshot_heading .button{margin-left:auto}.candidate_snapshot{padding:16px 14px 8px}}
</style>
