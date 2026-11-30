<script>
  import { workforce_metrics } from "./review_rules.js";
  export let records = [];
  export let sample = false;
  export let loading = false;
  export let error = "";
  let year = new Date().getFullYear();
  $: years = [...new Set([new Date().getFullYear(), ...records.flatMap((r) => [r.start || r.started_on || r.since, r.end || r.ended_on || r.left_on]).filter(Boolean).map((date) => Number(String(date).slice(0,4)))])].sort((a,b) => b-a);
  $: totals = workforce_metrics(records, `${year}-01-01`, `${year}-12-31`);
  $: months = Array.from({length:12}, (_, index) => {
    const month = String(index + 1).padStart(2, "0");
    return { name: new Date(year, index, 1).toLocaleString("en", {month:"short"}), ...workforce_metrics(records, `${year}-${month}-01`, `${year}-${month}-31`) };
  });
  $: scale = Math.max(1, ...months.flatMap((month) => [month.joined, month.left]));
</script>
<section class="workspace_panel workforce_analytics">
 <div class="panel_heading"><div><span class="eyebrow_label">PEOPLE & GROWTH</span><h2>A team in motion.</h2></div><label class="field_label">Year<select class="field_input" bind:value={year}>{#each years as value}<option {value}>{value}</option>{/each}</select></label></div>
 <p class="form_helper">{sample ? "Sample employee records" : "Approved employee records"} · Joinings and departures by employment date.</p>
 {#if loading}<p role="status">Loading employee records…</p>{:else if error}<p role="alert">{error}</p>{:else if !records.length}<p>No employment records are available yet.</p>{:else}
 <div class="stat_grid">{#each [[totals.joined,"Joined"],[totals.left,"Left"],[totals.hiring_rate === null ? "—" : `${totals.hiring_rate.toFixed(1)}%`,"Hiring rate"],[totals.turnover_rate === null ? "—" : `${totals.turnover_rate.toFixed(1)}%`,"Turnover rate"]] as [value,label]}<div class="stat_card"><span>{label}</span><strong>{value}</strong></div>{/each}</div>
 <div class="workforce_chart" role="img" aria-label={`Monthly employee movements in ${year}. ${months.map((m) => `${m.name}: ${m.joined} joined, ${m.left} left`).join(". ")}`}>
 {#each months as month}<div class="workforce_month"><div class="workforce_bars"><i style:height={`${month.joined / scale * 130}px`} title={`${month.joined} joined`}></i><i class="departures" style:height={`${month.left / scale * 130}px`} title={`${month.left} left`}></i></div><span>{month.name}</span><small>{month.joined} / {month.left}</small></div>{/each}
 </div><p class="chart_legend"><span>● Joined</span><span>● Left</span></p>
 <p class="form_helper">Hiring rate = joined ÷ opening headcount. Turnover = left ÷ average opening and closing headcount. A dash means there is no headcount to compare.</p>
 {#if totals.missing_dates}<p class="workspace_hint">{totals.missing_dates} employment record(s) have missing dates. These figures may be incomplete.</p>{/if}
 {/if}
</section>
