<script>
  import { createEventDispatcher, onMount as on_mount } from "svelte";
  import { toast } from "./state.js";
  import { compare_skills } from "./job_detail_model.js";
  import { page } from "$app/stores";
  import { my_skill_names, toggle_my_skill } from "./my_skills.js";
  export let job;
  export let readonly = false;
  const dispatch = createEventDispatcher();
  let busy = false;
  $: names = $my_skill_names;
  $: signed_in = !!$page.data.user;
  $: comparison = compare_skills(job.skills || [], names);
  $: dispatch("match", { signed_in, score: comparison.score, present: comparison.present.length, total: comparison.total });
  on_mount(() => dispatch("match", { signed_in, score: comparison.score, present: comparison.present.length, total: comparison.total }));
  async function toggle(skill) {
    if (readonly || busy || !signed_in) return;
    const same = (value) => value.trim().toLowerCase() === skill.trim().toLowerCase();
    const removing = names.some(same);
    const index = (job.skills || []).findIndex(same);
    const id = job.skill_ids?.[index];
    if (!id) { toast("Edit this skill from your profile."); return; }
    busy = true;
    try {
      const error = await toggle_my_skill(id, skill);
      if (error) { toast(error); return; }
    } finally { busy = false; }
    toast(`${skill} ${removing ? "removed from" : "added to"} your profile.`);
  }
</script>

<div class="skills_heading"><div><h2>{readonly ? "Required skills" : "Profile compatibility"}</h2><p>{readonly ? "Candidates will see their own skill match here." : signed_in ? "Your skills against this role’s requirements." : "Sign in to compare this role with your profile."}</p></div>{#if signed_in && !readonly && comparison.total}<strong aria-live="polite">{comparison.score}%<small>skill match</small></strong>{/if}</div>
{#if !comparison.total}<p class="skills_note">The employer has not listed specific skills yet.</p>
{:else if readonly}<div class="skill_chips">{#each job.skills || [] as skill}<span>{skill}</span>{/each}</div>
{:else if !signed_in}<div class="skill_chips">{#each [...comparison.present, ...comparison.missing] as skill}<span>{skill}</span>{/each}</div><a class="skills_login" href="/login">Sign in to compare skills →</a>
{:else}
  <div class="skills_progress" role="progressbar" aria-label="Required skills on your profile" aria-valuemin="0" aria-valuemax={comparison.total} aria-valuenow={comparison.present.length}><span style={`width:${comparison.score}%`}></span></div>
  <p class="skills_count" aria-live="polite">{comparison.present.length} of {comparison.total} required skills on your profile</p>
  <div class="skills_groups">
    {#each [{ label: "Present", items: comparison.present, present: true }, { label: "Absent", items: comparison.missing, present: false }] as group}
      <div class="skill_group" class:present={group.present}><h3>{group.label}<span>{group.items.length}</span></h3><div class="skill_chips">
        {#each group.items as skill (skill)}<button disabled={readonly || busy} aria-label={`${group.present ? "Remove" : "Add"} ${skill} ${group.present ? "from" : "to"} your profile`} on:click={() => toggle(skill)}><span>{skill}</span><span aria-hidden="true">{group.present ? "−" : "+"}</span></button>{/each}
        {#if !group.items.length}<p>{group.present ? "No matching skills yet." : "All listed skills are on your profile."}</p>{/if}
      </div></div>
    {/each}
  </div>
  <p class="skills_note">{readonly ? "Skills are read-only in this preview." : "Add only skills you have. Add and remove update your profile."}</p>
{/if}

<style>
  .skills_heading{display:flex;justify-content:space-between;gap:16px;align-items:flex-start}.skills_heading h2{margin:0;font-size:21px;line-height:1.35;letter-spacing:-.5px;color:#142443}.skills_heading p{font-size:12px;line-height:1.6;color:#62708a;margin:8px 0 0}.skills_heading>strong{font-size:28px;line-height:1.2;color:#3453ef;text-align:right;flex-shrink:0}.skills_heading small{display:block;font-size:10px;font-weight:500;color:#62708a;margin-top:5px}.skills_progress{height:6px;background:#edf0f7;border-radius:6px;overflow:hidden;margin-top:20px}.skills_progress span{display:block;height:100%;background:#3453ef;border-radius:6px}.skills_count{font-size:11px;color:#62708a;margin:9px 0 20px}.skills_groups{display:grid;grid-template-columns:1fr 1fr;gap:16px}.skill_group{padding:16px;background:#fff7f4;border:1px solid #f0dfd8;border-radius:10px}.skill_group.present{background:#f2f8ef;border-color:#dce8d5}.skill_group h3{display:flex;gap:9px;align-items:center;font-size:12px;font-weight:600;color:#714c3d;margin:0 0 12px}.skill_group.present h3{color:#41663a}.skill_group h3>span{font-size:10px;border:1px solid currentColor;border-radius:5px;padding:1px 5px}.skill_chips{display:flex;flex-wrap:wrap;gap:8px}.skill_chips button,.skill_chips>span{font:inherit;font-size:12px;line-height:1.4;background:white;border:1px solid #dec6bd;color:#714c3d;border-radius:7px;padding:9px 10px;min-height:44px;display:flex;align-items:center;gap:12px;max-width:100%;text-align:left;overflow-wrap:anywhere}.skill_chips button{cursor:pointer}.present .skill_chips button{color:#41663a;border-color:#ccddc3}.skill_chips button:focus-visible{outline:3px solid #879aff;outline-offset:3px}.skill_chips button:disabled{cursor:default}.skill_chips p{font-size:12px;line-height:1.6;color:#62708a;margin:0}.skills_note{font-size:11px;line-height:1.7;color:#62708a;margin:16px 0 0}.skills_login{display:inline-flex;align-items:center;min-height:44px;color:#3453ef;font-size:13px;margin-top:12px}
  @media(max-width:600px){.skills_heading h2{font-size:18px}.skills_heading>strong{font-size:25px}.skills_groups{grid-template-columns:1fr;gap:12px}.skill_group{padding:14px}.skills_heading p{font-size:11px}.skills_progress{margin-top:16px}}
</style>
