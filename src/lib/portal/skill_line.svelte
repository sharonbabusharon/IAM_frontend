<script>
  export let skills = [];
  let expanded = false;
  export let always_open = false;
</script>

<div class="skill_line" class:expanded={always_open || expanded}>
  <div class="skill_line_items">
    {#each skills as skill}<span>{skill}</span>{/each}
  </div>
  {#if !always_open && skills.length > 1}<button
      class="text_link"
      type="button"
      aria-expanded={expanded}
      on:click={() => (expanded = !expanded)}
      >{expanded ? "Less" : `Show all (${skills.length})`}</button
    >{/if}
</div>
