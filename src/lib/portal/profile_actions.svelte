<script>
  import { createEventDispatcher as create_event_dispatcher } from 'svelte';
  import Icon from './icon.svelte';
  export let public_view = false;
  export let show_resume = true;
  const dispatch = create_event_dispatcher();
</script>

<nav class="profile_icon_actions" aria-label="Profile actions">
  {#if show_resume}<button type="button" aria-label="View résumé" title="View résumé" on:click={() => dispatch('resume')}><Icon name="file" size={18} /></button>{/if}
  <button type="button" aria-label="Copy profile link" title="Copy profile link" on:click={() => dispatch('copy')}><Icon name="link" size={18} /></button>
  <button type="button" aria-label="Share profile" title="Share profile" on:click={() => dispatch('share')}><Icon name="share" size={18} /></button>
  {#if !public_view}<button type="button" class="action_edit" aria-label="Edit profile" title="Edit profile" on:click={() => dispatch('edit')}><Icon name="edit" size={18} /><span>Edit</span></button>{/if}
</nav>

<style>
  nav{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
  button{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:40px;height:40px;padding:0;border-radius:11px;border:1px solid #ffffff2b;background:#ffffff12;color:#fff;cursor:pointer;font:inherit;transition:background .2s,border-color .2s}
  button:hover{background:#ffffff24;border-color:#ffffff4d}
  button:focus-visible{outline:2px solid #c0d887;outline-offset:2px}
  .action_edit{width:auto;padding:0 13px;background:#3155ed;border-color:#3155ed;font-size:13px;font-weight:650}
  .action_edit:hover{background:#2847d4;border-color:#2847d4}
  @media(max-width:700px){button{width:44px;height:44px;border-radius:12px}.action_edit{width:44px;padding:0}.action_edit span{display:none}}
</style>
