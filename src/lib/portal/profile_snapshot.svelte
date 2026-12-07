<script>
  import { createEventDispatcher } from "svelte";
  import { field_hidden } from "./review_rules.js";
  import { location_name } from "./filter_options.js";
  export let profile;
  export let public_view = false;
  export let compact = false;
  export let location_label = location_name;
  export let availability_text = "";
  export let skills_href = "/profile#profile-skills";
  const dispatch = createEventDispatcher();
  $: current_role = profile.experiences?.find((entry) => entry.current && !entry.end);
  $: availability = availability_text || (profile.is_serving_notice || profile.availability === "Serving notice"
    ? `Serving notice · ${profile.last_working_date || "Date not added"}`
    : profile.availability === "Available from date" ? profile.available_from || "Date not added"
    : profile.notice_unit ? `${profile.notice_value ?? 0} ${profile.notice_unit}` : profile.notice || "Not specified");
  $: skills = profile.skills || [];
  $: experience = profile.experience || (profile.experience_years == null ? "Experience not added" : `${profile.experience_years} years`);
  $: facts = [
    ["location", "Current location", profile.location],
    ["notice", "Availability", availability],
    ["preferred_locations", "Preferred locations", [...(profile.preferred_locations || []).map(location_label), ...(profile.open_to_remote ? ["Worldwide remote"] : [])].join(" · ")],
    ["target_roles", "Next role", profile.roles || profile.target_roles?.join(", ")],
  ];
</script>

<div class="candidate_snapshot" class:compact>
  <div class="snapshot_heading">
    <div><h1>{profile.name}</h1><p class="snapshot_role">{profile.title}<span> · {experience}</span></p></div>
    {#if !public_view && !compact}<button class="button button_outline button_small" on:click={() => dispatch("edit")}>Edit profile</button>{/if}
  </div>
  {#if !compact}
    <slot />
    <div class="snapshot_status"><span class:available={profile.open}>{profile.open ? "Open to opportunities" : "Not actively looking"}</span>{#if !field_hidden(profile, "current_work_type", public_view) && current_role}<span>Currently at <strong>{current_role.company}</strong></span>{/if}</div>
    <div class="snapshot_skills" aria-label="Key skills">{#each skills.slice(0, 4) as skill}<span>{skill}</span>{/each}{#if skills.length > 4}<a href={skills_href}>+{skills.length - 4} skills</a>{/if}</div>
    <dl class="snapshot_facts">{#each facts as [key, label, value]}<div><dt>{label}</dt><dd>{field_hidden(profile, key, public_view) ? "Private" : value || "Not specified"}</dd></div>{/each}</dl>
    <div class="snapshot_preferences"><span><small>Workplace</small>{field_hidden(profile, "work_mode", public_view) ? "Private" : profile.work_mode || "Not specified"}</span><span><small>Employment</small>{field_hidden(profile, "work_types", public_view) ? "Private" : profile.work_types?.join(" · ") || "Not specified"}</span>{#if !public_view}<button aria-label="Edit career preferences" on:click={() => dispatch("preferences")}>Edit ↗</button>{/if}</div>
  {/if}
</div>

<style>
  .candidate_snapshot{padding:24px 28px 0;border-top:4px solid #3453ef;border-radius:20px 20px 0 0;color:#17274b}.snapshot_heading{display:flex;justify-content:space-between;align-items:flex-start;gap:16px}.snapshot_heading>div{min-width:0}h1{font-size:34px;line-height:1.15;letter-spacing:-1px;margin:0 0 6px;overflow-wrap:anywhere}.snapshot_role{margin:0;font-size:16px;line-height:1.5}.snapshot_role span{color:#59677d;font-size:13px}.snapshot_status{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:12px 0;font-size:12px;color:#52627a;line-height:1.5}.snapshot_status>span:first-child{padding:4px 8px;background:#f0f2f7;border-radius:6px}.snapshot_status>span.available{background:#e9f2d5;color:#3d5a23}.snapshot_status strong{font-weight:550}.snapshot_skills{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:14px}.snapshot_skills span,.snapshot_skills a{font-size:12px;line-height:1.5;padding:4px 8px;background:#f0f3ff;border-radius:6px;color:#2d477d}.snapshot_skills a{display:inline-flex;align-items:center;min-height:36px;text-decoration:underline}.snapshot_facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px 20px;margin:0;padding:14px 0;border-top:1px solid #e2e7f1}.snapshot_facts div{min-width:0}.snapshot_facts dt{font-size:11px;color:#61708a;margin-bottom:4px}.snapshot_facts dd{margin:0;font-size:14px;font-weight:550;line-height:1.5;overflow-wrap:anywhere}.snapshot_preferences{display:flex;flex-wrap:wrap;align-items:center;gap:8px 20px;border-top:1px solid #edf0f6;padding:10px 0;font-size:12px;line-height:1.6}.snapshot_preferences>span{min-width:0;overflow-wrap:anywhere}.snapshot_preferences small{font-size:11px;color:#61708a;margin-right:7px}.snapshot_preferences button{font:inherit;color:#3453ef;background:none;border:0;min-height:44px;cursor:pointer;margin-left:auto;padding:0 4px}.compact{padding-bottom:16px}.compact h1{font-size:25px}
  @media(max-width:700px){.candidate_snapshot{padding:16px 16px 0}.snapshot_heading{gap:10px}.snapshot_heading .button{font-size:11px;padding:8px;min-height:44px;flex-shrink:0}h1{font-size:27px;letter-spacing:-.7px}.snapshot_role{font-size:14px}.snapshot_role span{font-size:12px}.snapshot_status{font-size:11px;margin:10px 0}.snapshot_skills{gap:5px;margin-bottom:10px}.snapshot_skills span,.snapshot_skills a{font-size:11px;padding:4px 7px}.snapshot_facts{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 16px;padding:12px 0}.snapshot_facts dd{font-size:12px;line-height:1.5}.snapshot_facts dt{font-size:10px}.snapshot_preferences{gap:4px 12px;font-size:11px;padding:8px 0}.snapshot_preferences small{font-size:10px}.compact{padding-bottom:12px}.compact h1{font-size:23px}}
  @media(max-width:360px){.snapshot_heading{flex-wrap:wrap}.snapshot_heading .button{margin-left:auto}.candidate_snapshot{padding-left:14px;padding-right:14px}}
</style>
