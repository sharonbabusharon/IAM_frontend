<script>
  import { profile, toast } from "./state.js";
  import { skill_match } from "./membership_rules.js";
  import { page } from "$app/stores";
  import { my_skill_names, toggle_my_skill } from "./my_skills.js";
  import Modal from "./modal.svelte";
  export let job;
  export let readonly = false;
  let pending = "";
  $: names = $my_skill_names;
  $: signed_in = !!$page.data.user;
  $: owned = new Set(names.map((s) => s.toLowerCase()));
  $: score = skill_match(job, names);
  async function add() {
    const value = pending;
    if (!value || owned.has(value.toLowerCase())) { pending = ""; return; }
    const id = job.skill_ids?.[job.skills.indexOf(value)];
    if (!id) { toast("Add this skill from your profile."); pending = ""; return; }
    const error = await toggle_my_skill(id, value);
    if (error) { toast(error); return; }
    pending = "";
    toast(`${value} added to your profile.`);
  }
</script>
<span class="eyebrow_label">THE CRAFT YOU’LL BRING</span>
{#if signed_in}<div class="job_match" class:high={score >= 70}><strong>{score}% skill match</strong><span>{readonly ? "Your current skills" : "Your profile"}</span></div>{:else}<p class="small_text">Sign in to compare your skills.</p>{/if}
<div class="matching_skills expanded">{#each job.skills || [] as skill}<button class:owned={signed_in && owned.has(skill.toLowerCase())} class:missing={signed_in && !owned.has(skill.toLowerCase())} disabled={readonly || !signed_in || owned.has(skill.toLowerCase())} title={owned.has(skill.toLowerCase()) ? "Already on your profile" : "Add to your profile"} on:click={() => (pending = skill)}>{signed_in ? owned.has(skill.toLowerCase()) ? "✓" : "+" : ""} {skill}</button>{/each}</div>
{#if pending}<Modal title={`Add ${pending}?`} on:close={() => (pending = "")}><p>Only add skills you have experience with. This updates your profile and match score.</p><div class="form_actions"><button class="button button_outline" on:click={() => (pending = "")}>Cancel</button><button class="button button_dark" on:click={add}>Add to my skills</button></div></Modal>{/if}
