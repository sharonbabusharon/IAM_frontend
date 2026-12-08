<script>
  import Predictive_input from "./predictive_input.svelte";
  import Skill_line from "./skill_line.svelte";
  import { profile, toast } from "./state.js";
  import { profile_api, to_store } from "./profile_api.js";
  import { sync_my_skills } from "./my_skills.js";
  import Modal from "./modal.svelte";
  import { skills as skill_terms } from "./reference.js";
  export let readonly = false;
  export let mobile = false;
  export let desktop = false;
  let all_open = false;
  $: mobile_skills = [...new Set(displayed.flatMap(group => group.skills))];
  $: core_skills = $profile.skill_groups?.length ? ($profile.skill_groups.find(group => /core/i.test(group.name))?.skills || []) : mobile_skills.slice(0, 2);
  // Mirrors the backend limits (findJobs domain/profiles: MaxSkills, MaxSkillGroups).
  const max_skills = 50;
  const max_groups = 20;
  let editing = false;
  let groups = [];
  let dragged = null;
  let query = "";
  let picker_open = false;
  let target_group = 0;
  const key = (name) => name.trim().replace(/\s+/g, " ").toLowerCase();
  $: displayed = $profile.skill_groups?.length
    ? $profile.skill_groups
    : $profile.skills?.length
      ? [{ name: "Core skills", skills: $profile.skills }]
      : [];
  $: total = groups.reduce((n, g) => n + g.skills.length, 0);
  $: taken = new Set(groups.flatMap((g) => g.skills.map(key)));
  $: typed = query.trim().replace(/\s+/g, " ");
  $: matches = typed
    ? $skill_terms
        .filter((t) => !taken.has(key(t.name)) && key(t.name).includes(key(typed)))
        .slice(0, 8)
    : [];
  $: exact = $skill_terms.find((t) => key(t.name) === key(typed));
  $: is_new = typed && !exact && !taken.has(key(typed));
  function open() {
    groups = displayed.length
      ? structuredClone(displayed)
      : [{ name: "Core skills", skills: [] }];
    editing = true;
    target_group = 0;
    query = "";
  }
  async function save() {
    const names = groups.map((g) => key(g.name));
    if (names.some((n) => !n)) return toast("Give each skill group a name.");
    if (new Set(names).size !== names.length)
      return toast("Give each skill group a different name.");
    const result = await profile_api.save({ ...$profile, skill_groups: groups });
    if (!result.ok) return toast(result.error);
    profile.set(to_store(result.data));
    sync_my_skills();
    editing = false;
    toast("Skill groups saved.");
  }
  // Global term name when one matches (so the profile links the master skill),
  // otherwise the typed text, which the backend adds as a pending term.
  function add(name) {
    const skill = ($skill_terms.find((t) => key(t.name) === key(name))?.name ?? name)
      .trim()
      .replace(/\s+/g, " ");
    if (!skill || !groups[target_group] || taken.has(key(skill))) return;
    if (total >= max_skills) return toast(`You can add up to ${max_skills} skills.`);
    groups[target_group].skills = [...groups[target_group].skills, skill];
    groups = groups;
    query = "";
  }
  function add_group() {
    if (groups.length >= max_groups) return toast(`You can have up to ${max_groups} groups.`);
    groups = [...groups, { name: "New group", skills: [] }];
    target_group = groups.length - 1;
  }
  function remove_group(i) {
    const n = groups[i].skills.length;
    if (n && !confirm(`Remove “${groups[i].name}” and its ${n} skill${n === 1 ? "" : "s"}?`)) return;
    groups = groups.filter((_, g) => g !== i);
    if (!groups.length) groups = [{ name: "Core skills", skills: [] }];
    target_group = Math.min(target_group, groups.length - 1);
  }
  function move_group(i, delta) {
    const next = i + delta;
    if (next < 0 || next >= groups.length) return;
    [groups[i], groups[next]] = [groups[next], groups[i]];
    groups = groups;
  }
  // Moves a skill to position `at` in group `to` (end of the group when omitted).
  function move_skill(from, index, to, at = groups[to].skills.length) {
    const [skill] = groups[from].skills.splice(index, 1);
    if (from === to && index < at) at--;
    groups[to].skills.splice(at, 0, skill);
    groups = groups;
  }
  function drop(group, at) {
    if (!dragged) return;
    if (dragged.type === "group") {
      const [moved] = groups.splice(dragged.index, 1);
      groups.splice(group, 0, moved);
      groups = groups;
    } else if (at !== undefined || dragged.group !== group)
      move_skill(dragged.group, dragged.index, group, at);
    dragged = null;
  }
  function on_key(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      // Exact term, else the top suggestion; a brand-new skill is added only
      // when nothing matches (or by clicking its option).
      add(exact?.name ?? matches[0]?.name ?? typed);
    } else if (e.key === "Escape") picker_open = false;
  }
</script>

{#if mobile || desktop}
<div class="mp_heading"><h2>The craft</h2><span class="mp_skill_count">{mobile_skills.length} skills</span></div>
<div class="mp_skill_chips">{#each mobile_skills as skill}<span class:core={core_skills.includes(skill)}>{skill}</span>{:else}<p class="mp_body">No skills added yet.</p>{/each}</div>
<div class="mp_skill_actions">{#if mobile_skills.length}<button on:click={() => all_open = true}>See all {mobile_skills.length}</button>{/if}{#if !readonly}<button on:click={open}>+ Add a skill</button>{/if}</div>
{:else}<div class="profile_section_heading">
  <h2>Skills</h2>
  {#if !readonly}<button
      class="button button_outline button_small"
      on:click={open}>{displayed.length ? "Edit skills ✎" : "Add skills"}</button
    >{/if}
</div>
{#each displayed as group}<div style="margin-bottom:18px">
    <h3 style="font-size:13px;margin-bottom:12px">{group.name}</h3>
    <Skill_line skills={group.skills} always_open />
  </div>{:else}<p class="form_helper">
    {readonly
      ? "No skills added yet."
      : "Add the skills you work with and group them the way you’d like to be seen."}
  </p>{/each}
{/if}
{#if all_open}<Modal title="The craft" on:close={() => all_open = false}>{#each displayed as group}<section style="margin-bottom:18px"><h3>{group.name}</h3><Skill_line skills={group.skills} always_open /></section>{/each}{#if !readonly}<button class="button button_outline" on:click={() => { all_open = false; open(); }}>Edit skills</button>{/if}</Modal>{/if}
{#if editing}<Modal title="Your skills" wide on:close={() => (editing = false)}>
 <div class="skill_add_row">
  <div class="field_label">Add a skill<Predictive_input label="Search skills" placeholder="Try Figma or project management" bind:value={query} options={$skill_terms.map((t) => t.name)} on:submit={() => add(query)} /></div>
  <label class="field_label">Group<select class="field_input" bind:value={target_group}>{#each groups as group, i}<option value={i}>{group.name}</option>{/each}</select></label>
  <button class="button button_dark" on:click={() => add(query)}>Add skill +</button>
 </div>
 {#each groups as group, i}<section class="skill_edit_group">
  <input class="field_input" aria-label={`Group ${i + 1} name`} maxlength="60" bind:value={group.name} />
  <div class="editable_skill_chips">{#each group.skills as skill, j}<button class="skill_remove_chip" aria-label={`Remove ${skill}`} on:click={() => {group.skills = group.skills.filter((_, n) => n !== j); groups = [...groups];}}>{skill}<span aria-hidden="true">×</span></button>{:else}<p class="form_helper">Add your first skill above.</p>{/each}</div>
 </section>{/each}
 <div class="form_actions"><button class="button button_outline" on:click={add_group}>Add group +</button><button class="button button_dark" on:click={save}>Save skills</button></div>
 </Modal>{/if}
