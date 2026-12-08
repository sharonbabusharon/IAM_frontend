<script>
  import { createEventDispatcher as create_event_dispatcher } from "svelte";
  export let ids = [];
  export let selected_id = "";
  export let candidate_name = "";
  const dispatch = create_event_dispatcher();
  $: index = ids.indexOf(selected_id);
</script>

<nav class="application_review_nav" aria-label="Review applicants">
  <button disabled={index <= 0} on:click={() => dispatch("select", ids[index - 1])}>← Previous</button>
  <span aria-live="polite">{index + 1} of {ids.length}<span class="sr_only">: {candidate_name}</span></span>
  <button disabled={index < 0 || index >= ids.length - 1} on:click={() => dispatch("select", ids[index + 1])}>Next →</button>
</nav>

<style>
  .application_review_nav{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 0 12px;margin-bottom:14px;border-bottom:1px solid #e2e7f1}
  button{font:inherit;font-size:13px;min-height:44px;padding:8px 12px;background:#f4f6ff;color:#294bd4;border:1px solid #dce3f4;border-radius:8px;cursor:pointer}
  button:disabled{opacity:.45;cursor:default}button:focus-visible{outline:2px solid #3453ef;outline-offset:2px}
  span{font-size:12px;color:#60708b;white-space:nowrap}
</style>
