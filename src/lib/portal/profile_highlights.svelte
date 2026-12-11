<script>
  import Icon from './icon.svelte';
  export let items = [];
  export let sample = false;
  export let align = 'start';
</script>

{#if items.length}<div class="profile_highlights" class:highlights_end={align === 'end'}>
  <ul aria-label={sample ? 'Profile highlights · sample analytics' : 'Profile highlights'}>
    {#each items as item, index (item.id)}<li style={`--highlight_index:${index}`}><a href={item.href} data-sveltekit-noscroll aria-label={item.description} title={item.description}><span class="highlight_icon"><Icon name={item.icon} size={14} /></span><strong>{item.value}</strong><span class="highlight_label">{item.label}</span></a></li>{/each}
  </ul>
  {#if sample}<p class="highlight_sample">Sample insights</p>{/if}
</div>{/if}

<style>
  .profile_highlights{display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-width:0;max-width:100%}
  ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-width:0;max-width:100%}
  li{min-width:0;max-width:100%;animation:highlight_in .5s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--highlight_index) * 110ms + 150ms)}
  a{position:relative;display:inline-flex;align-items:center;gap:7px;min-height:32px;max-width:100%;padding:5px 11px 5px 6px;border-radius:99px;background:#ffffff14;border:1px solid #ffffff2b;color:#dfe5fa;font-size:12px;line-height:1.2;text-decoration:none;overflow:hidden;transition:background .2s,border-color .2s,transform .2s}
  a:after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,#ffffff26 50%,transparent 70%);transform:translateX(-110%);animation:highlight_shine 1.1s ease-out both;animation-delay:calc(var(--highlight_index) * 110ms + 650ms);pointer-events:none}
  a:hover{background:#ffffff22;border-color:#c0d88780;transform:translateY(-1px)}
  a:focus-visible{outline:2px solid #c0d887;outline-offset:2px}
  .highlight_icon{display:grid;place-items:center;width:22px;height:22px;flex-shrink:0;border-radius:50%;background:#c0d887;color:#1e2c05}
  strong{color:#fff;font-size:14px;font-weight:700;letter-spacing:-.2px;white-space:nowrap}
  .highlight_label{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
  .highlight_sample{margin:0 4px;color:#8e9cc8;font-size:10px}
  @keyframes highlight_in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
  @keyframes highlight_shine{to{transform:translateX(110%)}}
  @media(prefers-reduced-motion:reduce){li,a:after{animation:none}a{transition:none}a:hover{transform:none}}
  @media(min-width:1000px){.highlights_end,.highlights_end ul{align-items:flex-end}}
  @media(max-width:360px){.highlight_icon{display:none}a{padding-left:11px}}
</style>
