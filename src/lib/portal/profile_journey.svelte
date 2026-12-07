<script>
  import { createEventDispatcher } from "svelte";
  import Icon from "./icon.svelte";
  import { profile_milestones } from "./profile_journey_model.js";

  export let profile;
  export let public_preview = false;
  const dispatch = createEventDispatcher();
  let expanded = false;
  $: steps = profile_milestones(profile);
  $: visible_steps = expanded ? steps : steps.slice(-3);
  $: earlier_count = Math.max(0, steps.length - 3);
</script>

<section class="journey_ribbon" aria-labelledby="journey-heading">
  <div class="ribbon_heading">
    <div><span class="ribbon_eyebrow">THE STORY SO FAR</span><h2 id="journey-heading">Career journey<span aria-hidden="true">↗</span></h2></div>
    {#if steps.length}<a class="ribbon_experience" href="#profile-experience">View experience <Icon name="arrow-right" size={14} /></a>{/if}
  </div>

  {#if steps.length}
    <ol class="milestone_track" class:expanded aria-label="Career milestones, oldest to newest">
      {#each visible_steps as step (step.id)}
        <li class:current={step.current}>
          <a class="milestone_link" href={step.href} aria-label={`${step.title}, ${step.organisation}, ${step.date}. View details.`}>
            <span class="milestone_marker" aria-hidden="true"><Icon name={step.kind === "education" ? "spark" : step.kind === "promotion" ? "chart" : "briefcase"} size={16} /></span>
            <span class="milestone_content">
              <span class="milestone_meta"><span>{step.date}</span>{#if step.current}<span class="current_flag">NOW</span>{/if}{#if step.kind === "promotion"}<span class="promotion_flag">Promoted</span>{/if}</span>
              <strong>{step.title}</strong>
              {#if step.organisation}<span class="milestone_company">{step.organisation}</span>{/if}
              {#if step.kind === "education"}<span class="milestone_kind">{step.badge}</span>{/if}
            </span>
            <span class="milestone_arrow" aria-hidden="true">↗</span>
          </a>
        </li>
      {/each}
    </ol>
    {#if earlier_count}<button class="journey_expand" aria-expanded={expanded} on:click={() => expanded = !expanded}>{expanded ? "Show recent milestones" : `Show ${earlier_count} earlier ${earlier_count === 1 ? "milestone" : "milestones"}`}<Icon name="chevron-down" size={15} /></button>{/if}
  {:else}
    <p class="journey_empty">Education and experience will appear here as they’re added.</p>
    {#if !public_preview}<button class="journey_expand" on:click={() => dispatch("edit")}>Add your first chapter <Icon name="plus" size={15} /></button>{/if}
  {/if}
</section>

<style>
  :global(.recruiter_first #profile-experience){scroll-margin-top:100px}
  :global(.recruiter_first .experience_timeline article:target){background:#f2f5ff;outline:1px solid #dce4fa;outline-offset:8px;border-radius:6px}
  .journey_ribbon{position:relative;isolation:isolate;margin:20px -28px 18px;padding:22px 28px 26px;color:#fff;background:#3153ee;overflow:hidden}
  .journey_ribbon::before{content:"";position:absolute;z-index:-1;width:240px;height:240px;right:-120px;top:-150px;border:38px solid #ffffff08;border-radius:50%;pointer-events:none}
  .ribbon_heading{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:18px}
  .ribbon_eyebrow{display:block;font-size:9px;letter-spacing:.13em;font-weight:600;color:#d8e2ff;margin-bottom:6px}
  .ribbon_heading h2{display:flex;align-items:center;gap:12px;font-size:21px;letter-spacing:-.5px;line-height:1.25;margin:0;color:#fff}
  .ribbon_heading h2>span{color:#daf69d;font-size:24px;font-weight:400}
  .ribbon_experience{display:inline-flex;align-items:center;gap:8px;min-height:44px;font-size:11px;text-decoration:none;color:#edf2ff;white-space:nowrap}
  .milestone_track{display:flex;list-style:none;margin:0;padding:0;gap:0;overflow-x:auto;scrollbar-color:#c0ceff #3153ee;scrollbar-width:thin}
  .milestone_track>li{flex:1;min-width:0;position:relative}
  .milestone_track.expanded>li{min-width:195px}
  .milestone_track>li:not(:last-child)::after{content:"";position:absolute;top:17px;left:34px;right:0;height:1px;background:#9fb2ff;opacity:.65;pointer-events:none}
  .milestone_link{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:12px;padding:0 20px 4px 0;text-decoration:none;color:#fff;height:100%;border-radius:6px;min-height:44px}
  .milestone_marker{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:34px;height:34px;flex-shrink:0;border:1px solid #afc0ff;border-radius:50%;background:#3153ee;color:#e6edff}
  .current .milestone_marker{color:#203b8b;border-color:#e0f9af;background:#e0f9af;box-shadow:0 0 0 5px #dff6ac18}
  .milestone_content{display:flex;flex-direction:column;gap:5px;min-width:0;width:100%}
  .milestone_meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 9px;font-size:10px;line-height:1.5;color:#dce5ff}
  .promotion_flag{color:#e5f8b8;font-size:10px}
  .milestone_meta .current_flag{font-size:8px;letter-spacing:.08em;border:1px solid #dff6ac60;padding:1px 5px;border-radius:4px;color:#e5f8b8;font-weight:700}
  .milestone_content strong{font-size:17px;line-height:1.35;letter-spacing:-.25px;font-weight:600;color:#fff;overflow-wrap:anywhere}
  .milestone_company{font-size:12px;line-height:1.5;color:#e1e9ff;overflow-wrap:anywhere}
  .milestone_kind{font-size:10px;line-height:1.5;color:#cad8ff}
  .milestone_arrow{position:absolute;right:12px;top:49px;color:#d7e1ff;font-size:15px;opacity:0;transition:opacity .15s}
  .milestone_link:hover .milestone_arrow,.milestone_link:focus-visible .milestone_arrow{opacity:1}
  .milestone_link:hover .milestone_content strong{text-decoration:underline;text-underline-offset:4px}
  .journey_ribbon a:focus-visible,.journey_ribbon button:focus-visible{outline:2px solid #e0f9af;outline-offset:-2px}
  .journey_expand{display:flex;align-items:center;gap:8px;min-height:44px;margin:14px 0 -10px;padding:0;font:inherit;font-size:12px;background:none;border:0;color:#fff;cursor:pointer;text-align:left}
  .journey_empty{font-size:13px;line-height:1.6;margin:0;color:#e1e9ff}
  @media(max-width:700px){
    .journey_ribbon{margin:14px -16px 12px;padding:16px}
    .ribbon_heading{margin-bottom:14px;gap:10px}.ribbon_eyebrow{font-size:8px;margin-bottom:4px}.ribbon_heading h2{font-size:18px;gap:8px}.ribbon_heading h2>span{font-size:20px}.ribbon_experience{font-size:10px;gap:5px;min-height:44px}
    .milestone_track{display:block;overflow:visible}.milestone_track>li,.milestone_track.expanded>li{min-width:0}
    .milestone_track>li:not(:last-child)::after{left:12px;right:auto;top:25px;bottom:0;width:1px;height:auto}
    .milestone_link{display:flex;flex-direction:row;gap:12px;padding:0 0 14px;border-radius:4px}
    .milestone_track>li:last-child .milestone_link{padding-bottom:0}
    .milestone_marker{width:25px;height:25px;margin-top:0}.milestone_marker :global(svg){width:13px;height:13px}
    .current .milestone_marker{box-shadow:0 0 0 3px #dff6ac18}
    .milestone_content{gap:2px}.milestone_meta{font-size:10px;gap:8px;min-height:15px}.milestone_content strong{font-size:14px;line-height:1.35;padding-right:12px}
    .milestone_company{font-size:11px;line-height:1.4}.milestone_kind{display:none}.milestone_arrow{opacity:.8;right:0;top:18px;font-size:13px}
    .journey_expand{margin-top:9px;margin-bottom:-6px;font-size:11px}
  }
  @media(max-width:360px){.journey_ribbon{margin-left:-14px;margin-right:-14px;padding-left:14px;padding-right:14px}.ribbon_experience{font-size:10px}.ribbon_heading h2{font-size:17px}.ribbon_heading h2>span{display:none}}
  @media(prefers-reduced-motion:reduce){.milestone_arrow{transition:none}}
</style>
