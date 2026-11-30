<script>
  export let member;
  $: entries = member.experiences || [member.experience || member];
</script>
<p class="form_helper">Review the employment details before approving this claim.</p>
{#each entries as entry}<section class="claim_details">
  <h3>{entry.company_name || member.company_name || "Employment claim"}</h3>
  <dl class="career_preferences">
    <div><dt>Employment period</dt><dd>{entry.start || entry.started_on || entry.since || "Not provided"} — {entry.end || entry.ended_on || (entry.current ? "Present" : "Not provided")}</dd></div>
    <div><dt>Employment type</dt><dd>{entry.type || entry.work_type || "Not provided"}</dd></div>
    <div><dt>Work mode</dt><dd>{entry.work_arrangement || "Not provided"}</dd></div>
    <div><dt>Location / remote origin</dt><dd>{entry.location || "Not provided"}</dd></div>
  </dl>
  {#each entry.roles || [{ title: entry.title, start: entry.start, end: entry.end, promoted: !!entry.promoted_from, responsibilities: entry.description }] as role}
    <article class="claim_role"><h4>{role.title || "Designation not provided"}{#if role.promoted} <span class="workspace_badge">Promotion</span>{/if}</h4>
      <p>{role.start || "Date not provided"} — {role.end || (entry.current ? "Present" : "Date not provided")}</p>
      {#if entry.promoted_from}<p>Previously {entry.promoted_from}{entry.promotion_date ? ` · Promoted ${entry.promotion_date}` : ""}</p>{/if}
      {#if role.responsibilities}<p class="preserve_lines">{role.responsibilities}</p>{/if}
      {#if role.achievements?.length}<ul>{#each role.achievements as achievement}<li>{achievement}</li>{/each}</ul>{/if}
    </article>
  {/each}
</section>{/each}
