<script>
  import { createEventDispatcher as create_event_dispatcher } from 'svelte';
  import Icon from './icon.svelte';
  import Profile_photo from './profile_photo.svelte';
  import Profile_projects from './profile_projects.svelte';
  import Profile_skills from './profile_skills.svelte';
  import Social_icon from './social_icon.svelte';
  import Hidden_value from './hidden_value.svelte';
  import { field_hidden, profile_completion } from './review_rules.js';
  import { location_name } from './filter_options.js';
  import { career_entries, career_dates, about_parts } from './mobile_profile_model.js';
  export let profile;
  export let public_view = false;
  export let premium = false;
  export let current_tab = 'overview';
  export let contact_visible = true;
  export let resume_visible = true;
  export let location_label = location_name;
  export let availability = '';
  export let views = null;
  export let job_count = null;
  export let conversion = null;
  export let sample = false;
  export let tab_href = (tab) => `/profile?${public_view ? 'public=1&' : ''}tab=${tab}`;
  const dispatch = create_event_dispatcher();
  let expanded = {};
  let about_expanded = false;
  $: entries = career_entries(profile);
  $: education = [...(profile.education || [])].sort((a, b) => String(b.end || '').localeCompare(String(a.end || '')));
  $: current_role = entries.find(entry => entry.current);
  $: initials = (profile.name || '').split(/\s+/).map(part => part[0]).slice(0, 2).join('');
  $: experience = profile.experience || (profile.experience_years != null ? `${profile.experience_years} yrs` : '');
  $: about = about_parts(profile.about);
  $: notice = availability || (profile.is_serving_notice || profile.availability === 'Serving notice' ? `Serving notice · ${profile.last_working_date || 'Date not set'}` : profile.notice_unit ? `${profile.notice_value || 0} ${profile.notice_unit}` : profile.notice || 'Not specified');
  $: current_fields = [
    ['current_work_arrangement', 'Work mode', profile.current_work_arrangement || current_role?.work_arrangement],
    ['location', 'Location', profile.location],
    ['notice', 'Notice period', notice],
    ['current_work_type', 'Employment type', profile.current_work_type || current_role?.type],
  ];
  $: next_fields = [
    ['work_types', 'Engagement', profile.work_types?.join(' · ')],
    ['work_mode', 'Work mode', profile.work_mode],
    ['preferred_locations', 'Locations', [...(profile.preferred_locations || []).map(location_label), ...(profile.open_to_remote ? ['Worldwide remote'] : [])].join(' · ')],
    ['relocation', 'Relocate?', profile.relocation],
  ];
  $: privacy_labels = [...(!contact_visible ? ['Email and phone'] : []), ...(!resume_visible ? ['résumé'] : [])];
  $: website = profile.website ? (/^https?:\/\//i.test(profile.website) ? profile.website : `https://${profile.website}`) : '';
  function toggle(id) { expanded = { ...expanded, [id]: !expanded[id] }; }
</script>

<div class="mobile_profile">
  <section class="mp_hero" aria-label="Profile introduction">
    <svg class="mp_curves" viewBox="0 0 390 380" preserveAspectRatio="none" aria-hidden="true"><path d="M-20 260C95 220 82 130 238 104S370 46 410-12M-20 322C110 312 118 174 261 154S390 85 410 24"/><circle cx="330" cy="83" r="3"/><circle cx="190" cy="165" r="4"/></svg>
    <div class="mp_avatar_row"><div class="mp_avatar" class:mp_premium={premium}><Profile_photo {initials} readonly={public_view} {premium} />{#if premium}<span class="mp_pro">PRO</span>{/if}</div><span class="mp_status" class:mp_closed={!profile.open}><span></span>{profile.open ? 'Open to opportunities' : 'Not actively looking'}</span></div>
    <h1>{profile.name}</h1>
    <p class="mp_role">{profile.title}{#if !field_hidden(profile, 'current_work_type', public_view) && (profile.current_company || current_role?.company)}{" at "}<strong>{profile.current_company || current_role.company}</strong>{/if}{#if experience}{" · "}{experience.replace('years', 'yrs')}{/if}</p>
    <p class="mp_location"><Icon name="location" size={16} />{#if field_hidden(profile, 'location', public_view)}<Hidden_value />{:else}{profile.location || 'Location not added'}{/if}</p>
    {#if profile.pronouns}<p class="mp_pronouns">{profile.pronouns}</p>{/if}
    <div class="mp_contacts">
      {#if contact_visible && profile.email}<a class="mp_contact" href={`mailto:${profile.email}`} aria-label="Email"><Icon name="mail" /></a>{/if}
      {#if contact_visible && profile.phone}<a class="mp_contact" href={`tel:${profile.phone}`} aria-label="Call"><Icon name="phone" /></a>{/if}
      {#each profile.social_links || [] as link}<Social_icon {link} />{/each}
      {#if website}<a class="mp_contact" href={website} target="_blank" rel="noopener noreferrer" aria-label="Website"><Icon name="globe" /></a>{/if}
      {#if privacy_labels.length}<span class="mp_contact_private"><Icon name="lock" size={15} />{privacy_labels.join(' and ')} {privacy_labels.length > 1 || !contact_visible ? 'are' : 'is'} private</span>{/if}
    </div>
  </section>
  <section class="mp_glance" aria-label={sample ? 'At a glance · sample analytics' : 'At a glance'}>
    <div class="mp_metrics"><div><strong>{views ?? '—'}</strong><span>profile views<br>past 7 days</span></div><div><strong>{job_count ?? '—'}</strong><span>active {job_count === 1 ? 'job' : 'jobs'}</span></div><div><strong>{conversion == null ? '—' : `${conversion}%`}</strong><span>high-match<br>conversion</span></div></div>
    <div class="mp_completion"><progress max="100" value={profile_completion(profile)} aria-label="Profile completeness"></progress><span>Profile {profile_completion(profile)}% complete</span></div>
    {#if sample}<small class="mp_sample">Sample insights</small>{/if}
  </section>
  <nav class="mp_tabs" aria-label="Mobile profile sections">{#each [['overview','Overview'],['activity','Activity'],['jobs',public_view ? 'Jobs posted' : 'My jobs'],...(!public_view ? [['preferences','Settings']] : [])] as [tab,label]}<a href={tab_href(tab)} data-sveltekit-noscroll data-sveltekit-keepfocus aria-current={current_tab === tab ? 'page' : undefined} class:active={current_tab === tab}>{label}</a>{/each}</nav>
  {#if current_tab === 'overview'}
    <section class="mp_now" aria-label="Right now"><h2>Right now</h2><div class="mp_now_chips">{#each [['notice','Notice',notice],['work_mode','Wants',profile.work_mode],['current_work_type','',profile.current_work_type || current_role?.type]] as [key,label,value]}<span>{#if label}<span class="mp_muted">{label}</span>{/if}{#if field_hidden(profile,key,public_view)}<Hidden_value />{:else}<strong>{value || 'Not specified'}</strong>{/if}</span>{/each}</div></section>
    <section class="mp_card mp_pathway" aria-label="Career pathway">
      <div class="mp_heading"><h2>Career pathway</h2>{#if !public_view}<button class="mp_edit" aria-label="Edit career pathway" on:click={() => dispatch('edit','background')}><Icon name="edit" /></button>{/if}</div>
      <p class="mp_subtitle">{entries.length} {entries.length === 1 ? 'role' : 'roles'} · {education.length} {education.length === 1 ? 'degree' : 'degrees'}{#if experience} · {experience}{/if}</p>
      <ol class="mp_timeline">
        {#each entries as entry}<li class:mp_current={entry.current}><span class="mp_node" aria-hidden="true">{#if entry.current}<span></span>{:else}{entry.company?.[0] || '•'}{/if}</span><div class="mp_event"><p class="mp_date">{entry.current ? 'NOW · ' : ''}{career_dates(entry)}</p><h3>{entry.title || 'Role not added'}</h3><p class="mp_company">{entry.company}{#if entry.promoted}<span class="mp_pending">Promoted</span>{/if}{#if entry.verification === 'Verified'}<span class="mp_verified"><Icon name="shield" size={13} />Employer verified</span>{:else if entry.verification === 'Pending'}<span class="mp_pending">Pending review</span>{/if}</p><p class="mp_event_meta">{[entry.work_arrangement, entry.type, entry.location].filter(Boolean).join(' · ')}</p>
        {#if entry.description || entry.achievements.length}<div class="mp_description" class:mp_clamped={!expanded[entry.id]} id={`mobile-${entry.id}`}><p>{entry.description}</p>{#if entry.achievements.length}<ul>{#each entry.achievements as achievement}<li>{achievement}</li>{/each}</ul>{/if}</div>{/if}
        <div class="mp_event_actions">{#if entry.description || entry.achievements.length}<button class="mp_text_button" aria-expanded={!!expanded[entry.id]} aria-controls={`mobile-${entry.id}`} on:click={() => toggle(entry.id)}>{expanded[entry.id] ? 'Show less' : 'Show more'}</button>{/if}{#if !public_view && !['Verified','Pending'].includes(entry.verification)}<button class="mp_verify" on:click={() => dispatch('verify',entry.experience_index)}>Get it verified</button>{/if}</div></div></li>{/each}
        {#each education as entry}<li><span class="mp_node mp_education" aria-hidden="true"><Icon name="graduation" size={17} /></span><div class="mp_event"><p class="mp_date">{entry.start || '—'} – {entry.end || 'Present'} · Where it began</p><h3>{entry.degree || 'Education'}</h3><p class="mp_company">{[entry.institution,entry.field].filter(Boolean).join(' · ')}</p>{#if entry.grade || entry.honors}<p class="mp_event_meta">{[entry.grade, entry.honors].filter(Boolean).join(' · ')}</p>{/if}{#if entry.description}<p class="mp_body">{entry.description}</p>{/if}{#if entry.achievements?.length}<ul class="mp_body">{#each entry.achievements as achievement}<li>{achievement}</li>{/each}</ul>{/if}</div></li>{/each}
      </ol>{#if !entries.length && !education.length}<p class="mp_body">No career history added yet.</p>{/if}
    </section>
    <section class="mp_card mp_engagement"><div class="mp_heading"><span class="mp_tag">NOW</span><h2>Current engagement</h2>{#if !public_view}<button class="mp_edit" aria-label="Edit current engagement" on:click={() => dispatch('edit','preferences')}><Icon name="edit" /></button>{/if}</div><dl class="mp_fields">{#each current_fields as [key,label,value]}<div><dt>{label}</dt><dd>{#if field_hidden(profile,key,public_view)}<Hidden_value />{:else}{value || 'Not specified'}{/if}</dd></div>{/each}</dl></section>
    <div class="mp_connector" aria-hidden="true"><span></span><Icon name="chevron-down" size={20} /></div>
    <section class="mp_card mp_engagement mp_next"><div class="mp_heading"><span class="mp_tag">NEXT</span><h2>New engagement</h2>{#if !public_view}<button class="mp_edit" aria-label="Edit new engagement" on:click={() => dispatch('edit','preferences')}><Icon name="edit" /></button>{/if}</div><div class="mp_looking"><span>Looking for</span><p>{#if field_hidden(profile,'target_roles',public_view)}<Hidden_value />{:else}{profile.roles || profile.target_roles?.join(', ') || 'Not specified'}{/if}</p></div><dl class="mp_fields">{#each next_fields as [key,label,value]}<div><dt>{label}</dt><dd>{#if field_hidden(profile,key,public_view)}<Hidden_value />{:else}{value || 'Not specified'}{/if}</dd></div>{/each}</dl></section>
    <Profile_projects readonly={public_view} mobile />
    <section class="mp_card mp_about"><div class="mp_heading"><h2>In my words</h2>{#if !public_view}<button class="mp_edit" aria-label="Edit about me" on:click={() => dispatch('edit','about')}><Icon name="edit" /></button>{/if}</div>{#if about.quote}<blockquote>“{about.quote}”</blockquote>{:else}<p class="mp_body">No introduction added yet.</p>{/if}{#if about.rest}<p class="mp_about_rest" class:mp_clamped={!about_expanded}>{about.rest}</p><button class="mp_text_button" aria-expanded={about_expanded} on:click={() => about_expanded = !about_expanded}>{about_expanded ? 'Read less' : 'Read more'}</button>{/if}</section>
    <section class="mp_card mp_craft"><Profile_skills readonly={public_view} mobile /></section>
    <section class="mp_card mp_languages"><div class="mp_heading"><h2>Languages & authorization</h2>{#if !public_view}<button class="mp_edit" aria-label="Edit languages and authorization" on:click={() => dispatch('edit','background')}><Icon name="edit" /></button>{/if}</div><dl class="mp_fields"><div><dt>Languages</dt><dd>{#each profile.languages || [] as language}<p>{language.name}{#if language.proficiency} · {language.proficiency}{:else if ['read','write','speak'].some(key => language[key])} · {['read','write','speak'].filter(key => language[key]).join(', ')}{/if}</p>{:else}Not added{/each}</dd></div><div><dt>Work authorization</dt><dd>{#each profile.authorizations || [] as auth}<p>{auth.country} · {auth.type}<small>{auth.indefinite ? 'No expiry' : `Valid until ${auth.until}`}</small></p>{:else}{#if !public_view}<button class="mp_text_button" on:click={() => dispatch('edit','background')}>+ Add</button>{:else}Not added{/if}{/each}</dd></div></dl></section>
  {/if}
  <nav class="mp_dock" aria-label="Profile actions">{#if public_view}<button class="mp_dock_primary" on:click={() => dispatch('share')}><Icon name="link" size={19} />Copy link</button>{:else}<button class="mp_dock_primary" on:click={() => dispatch('resume')}><Icon name="file" size={19} />Résumé</button>{/if}<button class="mp_dock_share" on:click={() => dispatch('share')}><Icon name="share" size={19} />Share</button>{#if !public_view}<button class="mp_dock_edit" aria-label="Edit profile" on:click={() => dispatch('edit','profile')}><Icon name="edit" size={22} /></button>{/if}</nav>
</div>
