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
    <div class="snapshot_portrait"><slot name="portrait" /></div><div class="snapshot_identity"><h1>{profile.name}</h1><p class="snapshot_role">{profile.title}<span> · {experience}</span></p>{#if profile.pronouns}<small class="snapshot_pronouns">{profile.pronouns}</small>{/if}</div>
    {#if !public_view && !compact}<button class="snapshot_edit" aria-label="Edit profile" on:click={() => dispatch("edit")}>Edit</button>{/if}
  </div>
  {#if !compact}
    <div class="snapshot_status"><span class:available={profile.open}>{profile.open ? "Open to opportunities" : "Not actively looking"}</span>{#if !field_hidden(profile, "current_work_type", public_view) && current_role}<span>Currently at <strong>{current_role.company}</strong></span>{/if}</div>
    <div class="snapshot_brief"><section class="snapshot_current" aria-label="Current details"><div class="snapshot_skills" aria-label="Key skills">{#each skills.slice(0, 4) as skill}<span>{skill}</span>{/each}{#if skills.length > 4}<a href={skills_href}>+{skills.length - 4} skills</a>{/if}</div>
    <dl class="snapshot_facts">{#each facts.slice(0, 2) as [key, label, value]}<div><dt>{label}</dt><dd>{field_hidden(profile, key, public_view) ? "Private" : value || "Not specified"}</dd></div>{/each}</dl></section><section class="snapshot_next" aria-label="Next opportunity"><div class="snapshot_next_heading"><span>NEXT OPPORTUNITY</span>{#if !public_view}<button aria-label="Edit career preferences" on:click={() => dispatch("preferences")}>Edit ↗</button>{/if}</div><dl class="snapshot_facts">{#each [facts[3], facts[2]] as [key, label, value]}<div><dt>{label}</dt><dd>{field_hidden(profile, key, public_view) ? "Private" : value || "Not specified"}</dd></div>{/each}</dl>
    <div class="snapshot_preferences"><span><small>Workplace</small>{field_hidden(profile, "work_mode", public_view) ? "Private" : profile.work_mode || "Not specified"}</span><span><small>Employment</small>{field_hidden(profile, "work_types", public_view) ? "Private" : profile.work_types?.join(" · ") || "Not specified"}</span></div></section></div>
    <slot />
  {/if}
</div>

<style>
.candidate_snapshot{padding:20px 28px 0;border-top:3px solid #3453ef;border-radius:20px 20px 0 0;color:#17274b}
.snapshot_heading{display:flex;align-items:center;gap:14px}.snapshot_identity{min-width:0;flex:1}.snapshot_portrait{flex-shrink:0}.snapshot_portrait :global(.profile_avatar){position:static!important;margin:0!important;width:60px!important;height:60px!important;font-size:22px!important;border:3px solid white;box-shadow:0 0 0 1px #dce3ef}
h1{font-size:30px;line-height:1.2;letter-spacing:-.8px;margin:0 0 4px;overflow-wrap:anywhere}.snapshot_role{margin:0;font-size:15px;line-height:1.5}.snapshot_role span{color:#59677d;font-size:13px;display:inline-block;margin-left:3px}.snapshot_pronouns{font-size:11px;color:#61708a}
.snapshot_edit,.snapshot_next_heading button{font:inherit;border:0;background:none;color:#3153dc;min-height:44px;min-width:44px;cursor:pointer;font-size:12px;padding:4px;text-align:right}
.snapshot_status{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin:10px 0;font-size:11px;line-height:1.5;color:#52627a}.snapshot_status>span:first-child{padding:2px 6px;background:#f0f2f7;border-radius:4px}.snapshot_status>span.available{background:#e9f2d5;color:#3d5a23}.snapshot_status strong{font-weight:600}
.snapshot_brief{display:grid;grid-template-columns:1fr 1.2fr;gap:22px;align-items:stretch;margin:14px 0}.snapshot_current{grid-column:2;grid-row:1;display:flex;flex-direction:column;justify-content:center;gap:12px}.snapshot_current .snapshot_facts{order:-1}.snapshot_next{grid-column:1;grid-row:1;padding-right:20px;border-right:1px solid #e2e7f1}.snapshot_next_heading{display:flex;align-items:center;justify-content:space-between;min-height:30px;margin-bottom:4px}.snapshot_next_heading>span{font-size:9px;font-weight:650;letter-spacing:.09em;color:#3153dc}.snapshot_next_heading button{min-height:30px;font-size:11px}
.snapshot_facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 16px;margin:0}.snapshot_facts div{min-width:0}.snapshot_facts dt{font-size:11px;color:#61708a;margin-bottom:4px}.snapshot_facts dd{margin:0;font-size:14px;font-weight:550;line-height:1.45;overflow-wrap:anywhere}
.snapshot_skills{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.snapshot_skills span,.snapshot_skills a{font-size:12px;line-height:1.5;padding:3px 7px;background:#f0f3ff;border-radius:5px;color:#2d477d}.snapshot_skills a{min-height:36px;display:inline-flex;align-items:center;text-decoration:underline}
.snapshot_preferences{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px;margin-top:10px;font-size:12px;line-height:1.45}.snapshot_preferences>span{min-width:0;overflow-wrap:anywhere}.snapshot_preferences small{display:block;font-size:11px;color:#61708a;margin-bottom:3px}.compact{padding-bottom:16px}.compact h1{font-size:25px}
button:focus-visible,a:focus-visible{outline:2px solid #3453ef;outline-offset:2px}
@media(max-width:700px){.candidate_snapshot{padding:14px 14px 0}.snapshot_heading{gap:10px;align-items:flex-start}.snapshot_portrait :global(.profile_avatar){width:46px!important;height:46px!important;font-size:17px!important}.snapshot_edit{min-width:30px;font-size:12px;padding:0}.snapshot_identity h1{font-size:23px;letter-spacing:-.5px}.snapshot_role{font-size:13px}.snapshot_role span{font-size:12px}.snapshot_status{font-size:10px;margin:8px 0}.snapshot_brief{display:flex;flex-direction:column;gap:8px;margin:10px 0}.snapshot_current{gap:8px}.snapshot_next{border-right:0;border-top:1px solid #e2e7f1;padding:0}.snapshot_next_heading{margin-bottom:3px}.snapshot_next_heading button{min-height:36px}.snapshot_facts{gap:8px 12px}.snapshot_facts dd{font-size:12px;line-height:1.45}.snapshot_facts dt{font-size:10px;margin-bottom:3px}.snapshot_skills{gap:5px}.snapshot_skills span,.snapshot_skills a{font-size:11px;padding:3px 6px}.snapshot_skills a{min-height:32px}.snapshot_preferences{margin-top:8px;font-size:11px;gap:6px 12px}.snapshot_preferences small{font-size:10px}.compact{padding-bottom:12px}}
</style>
