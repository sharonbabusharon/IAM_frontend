<script>
  export let stages = [];
  function update(index, key, value) { stages = stages.map((s, i) => i === index ? { ...(typeof s === "string" ? { title: s } : s), [key]: value } : s); }
</script>
<fieldset class="interview_editor"><legend>Interview process · {stages.length} {stages.length === 1 ? "round" : "rounds"}</legend>
  <p class="form_caption">Describe each conversation. The number of rounds is calculated from this list.</p>
  {#each stages as stage, i}<div class="interview_edit_row">
    <span class="round_number">{String(i + 1).padStart(2, "0")}</span>
    <div class="form_grid">
      <label class="field_label">Round name<input class="field_input" aria-label={`Round ${i + 1} name`} required maxlength="120" value={typeof stage === "string" ? stage : stage.title} on:input={(e) => update(i, "title", e.currentTarget.value)} /></label>
      <label class="field_label">Duration<input class="field_input" aria-label={`Round ${i + 1} duration`} maxlength="60" placeholder="e.g. 30 minutes" value={stage.duration || ""} on:input={(e) => update(i, "duration", e.currentTarget.value)} /></label>
      <label class="field_label full_width">What to expect<textarea class="field_input" aria-label={`Round ${i + 1} details`} rows="2" maxlength="1000" value={stage.description || ""} on:input={(e) => update(i, "description", e.currentTarget.value)}></textarea></label>
    </div><button type="button" class="icon_button" aria-label={`Remove round ${i + 1}`} on:click={() => (stages = stages.filter((_, n) => n !== i))}>×</button>
  </div>{/each}
  <button type="button" class="button button_outline button_small" disabled={stages.length >= 20} on:click={() => (stages = [...stages, { title: "", duration: "", description: "" }])}>Add an interview round +</button>
</fieldset>
