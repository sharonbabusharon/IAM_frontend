<script>
  import { createEventDispatcher } from "svelte";
  export let value = "";
  export let options = [];
  export let label = "Search";
  export let placeholder = "Start typing…";
  export let required = false;
  export let disabled = false;
  export let maxlength = 150;
  let open = false;
  let active = -1;
  const dispatch = createEventDispatcher();
  $: matches = [...new Set(options.map((o) => typeof o === "string" ? o : o.name))].filter((o) => o && o.toLowerCase().includes(value.trim().toLowerCase())).slice(0, 8);
  function choose(option) { value = option; open = false; active = -1; dispatch("select", option); }
  function keydown(event) {
    if (event.key === "Escape") open = false;
    if (["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault(); open = true;
      active = Math.max(0, Math.min(matches.length - 1, active + (event.key === "ArrowDown" ? 1 : -1)));
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (open && active >= 0 && matches[active]) choose(matches[active]);
      else { open = false; dispatch("submit", value); }
    }
  }
</script>
<div class="predictive_input">
  <input class="field_input" aria-label={label} aria-expanded={open && matches.length > 0} aria-autocomplete="list" autocomplete="off" bind:value {placeholder} {required} {disabled} {maxlength} on:input={() => { open = true; active = -1; }} on:focus={() => (open = true)} on:blur={() => (open = false)} on:keydown={keydown} />
  {#if open && matches.length}<div class="predictive_options" aria-label={`${label} suggestions`}>
    {#each matches as option, i}<button type="button" class:active={i === active} on:mousedown|preventDefault on:click={() => choose(option)}>{option}<span>↗</span></button>{/each}
  </div>{/if}
</div>
