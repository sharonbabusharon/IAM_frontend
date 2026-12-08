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
  export let can_preview = true;
  $: preview_href = public_view ? '/profile' : '/profile?public=1';
</script>

<div class="desktop_profile">
  <section class="dp_hero" aria-label="Profile introduction">
    <svg class="dp_curves" viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true"><path d="M-30 240C240 230 315 90 680 78S1160 60 1470-40M-20 300C265 300 340 145 725 143S1170 85 1460 14"/><circle cx="1175" cy="40" r="3"/><circle cx="715" cy="142" r="4"/></svg>
    <div class="dp_hero_inner">
      <div class="dp_avatar" class:dp_premium={premium}><Profile_photo {initials} readonly={public_view} {premium} />{#if premium}<span class="dp_pro">PRO</span>{/if}</div>
      <div class="dp_identity">
        <span class="dp_status" class:dp_closed={!profile.open}><span></span>{profile.open ? 'Open to opportunities' : 'Not actively looking'}</span>
        <h1>{profile.name}</h1>
        <div class="dp_identity_meta"><p>{profile.title}{#if !field_hidden(profile,'current_work_type',public_view) && (profile.current_company || current_role?.company)}{' at '}<strong>{profile.current_company || current_role.company}</strong>{/if}{#if experience}{' · '}{experience.replace('years','yrs')}{/if}</p><p class="dp_location">{#if field_hidden(profile,'location',public_view)}<Hidden_value />{:else}{profile.location || 'Location not added'}{/if}</p></div>
        {#if profile.pronouns}<p class="dp_pronouns">{profile.pronouns}</p>{/if}
      </div>
      <div class="dp_connections">
        <nav class="dp_actions" aria-label="Profile actions">
          {#if !public_view || (resume_visible && profile.resume)}<button class="dp_primary" on:click={() => dispatch('resume')}><Icon name="file" size={18} />View résumé</button>{:else}<button class="dp_primary" on:click={() => dispatch('share')}><Icon name="link" size={18} />Copy link</button>{/if}
          <button class="dp_secondary" on:click={() => dispatch('share')}><Icon name="share" size={18} />Share</button>
          {#if !public_view}<button class="dp_edit_profile" on:click={() => dispatch('edit','profile')}><Icon name="edit" size={18} />Edit profile</button>{/if}
        </nav>
        <div class="dp_contacts">
          {#if contact_visible && profile.email}<a class="dp_email" href={`mailto:${profile.email}`}>{profile.email}</a>{/if}
          {#if contact_visible && profile.phone}<a class="dp_contact" href={`tel:${profile.phone}`} aria-label="Call"><Icon name="phone" size={18} /></a>{/if}
          {#each profile.social_links || [] as link}<Social_icon {link} />{/each}
          {#if website}<a class="dp_contact" href={website} target="_blank" rel="noopener noreferrer" aria-label="Website"><Icon name="globe" size={18} /></a>{/if}
          {#if can_preview}<a class="dp_preview" href={preview_href} data-sveltekit-noscroll>{public_view ? 'Back to editing' : 'Preview as visitor'} ↗</a>{/if}
          {#if privacy_labels.length}<p class="dp_private"><Icon name="lock" size={15} />{privacy_labels.join(' and ')} {privacy_labels.length > 1 || !contact_visible ? 'are' : 'is'} private</p>{/if}
        </div>
      </div>
    </div>
  </section>

  <div class="dp_container">
    <section class="dp_glance" aria-label={sample ? 'At a glance · sample analytics' : 'At a glance'}>
      <div class="dp_metric"><strong>{views ?? '—'}</strong><span>profile views · past 7 days</span></div>
      <div class="dp_metric"><strong>{job_count ?? '—'}</strong><span>active {job_count === 1 ? 'job' : 'jobs'}</span></div>
      <div class="dp_metric"><strong>{conversion == null ? '—' : `${conversion}%`}</strong><span>high-match conversion</span></div>
      <div class="dp_essentials"><div class="dp_completion_label"><span>Profile essentials</span><strong>{profile_completion(profile)}% complete</strong></div><progress max="100" value={profile_completion(profile)} aria-label="Profile completeness"></progress><div class="dp_now">{#each [['notice','Notice',notice],['work_mode','Wants',profile.work_mode],['current_work_type','',profile.current_work_type || current_role?.type]] as [key,label,value]}<span>{#if label}<span>{label}</span>{/if}{#if field_hidden(profile,key,public_view)}<Hidden_value />{:else}<strong>{value || 'Not specified'}</strong>{/if}</span>{/each}</div></div>
      {#if sample}<small class="dp_sample">Sample insights</small>{/if}
    </section>
    <nav class="dp_tabs" aria-label="Profile sections">{#each [['overview','Overview'],['activity','Activity'],['jobs','Jobs posted'],...(!public_view ? [['preferences','Preferences']] : [])] as [tab,label]}<a href={tab_href(tab)} data-sveltekit-noscroll data-sveltekit-keepfocus aria-current={current_tab === tab ? 'page' : undefined} class:active={current_tab === tab}>{label}</a>{/each}</nav>

    {#if current_tab === 'overview'}<div class="dp_columns">
      <div class="dp_main">
        <section class="dp_card dp_pathway" aria-label="Career pathway">
          <div class="dp_heading"><h2>Career pathway</h2>{#if !public_view}<button class="dp_edit" aria-label="Edit career pathway" on:click={() => dispatch('edit','background')}><Icon name="edit" size={20} /></button>{/if}</div>
          <p class="dp_subtitle">{entries.length} {entries.length === 1 ? 'role' : 'roles'} · {education.length} {education.length === 1 ? 'degree' : 'degrees'}{#if experience} · {experience}{/if}</p>
          <ol class="dp_timeline">
            {#each entries as entry}<li class:dp_current={entry.current}>
              <div class="dp_dates">{#if entry.current}<strong>NOW</strong>{/if}<span>{career_dates(entry).split(' · ')[0]}</span>{#if career_dates(entry).includes(' · ')}<small>{career_dates(entry).split(' · ')[1]}</small>{/if}</div>
              <span class="dp_node" aria-hidden="true">{#if entry.current}<span></span>{:else}{entry.company?.[0] || '•'}{/if}</span>
              <div class="dp_event"><h3>{entry.title || 'Role not added'}</h3><p class="dp_company">{entry.company}{#if entry.promoted}<span class="dp_badge">Promoted</span>{/if}{#if entry.verification === 'Verified'}<span class="dp_badge"><Icon name="shield" size={14} />Employer verified</span>{:else if entry.verification === 'Pending'}<span class="dp_badge">Pending review</span>{/if}</p><p class="dp_event_meta">{[entry.work_arrangement,entry.type,entry.location].filter(Boolean).join(' · ')}</p>
                {#if entry.description}<p class="dp_description">{entry.description}</p>{/if}{#if entry.achievements.length}<ul class="dp_description">{#each entry.achievements as achievement}<li>{achievement}</li>{/each}</ul>{/if}
                {#if !public_view && !['Verified','Pending'].includes(entry.verification)}<button class="dp_verify" on:click={() => dispatch('verify',entry.experience_index)}>Get it verified</button>{/if}
              </div>
            </li>{/each}
            {#each education as entry}<li><div class="dp_dates"><span>{entry.start || '—'} – {entry.end || 'Present'}</span><small>Where it began</small></div><span class="dp_node dp_education" aria-hidden="true"><Icon name="graduation" size={19} /></span><div class="dp_event"><h3>{entry.degree || 'Education'}</h3><p class="dp_company">{[entry.institution,entry.field].filter(Boolean).join(' · ')}</p>{#if entry.grade || entry.honors}<p class="dp_event_meta">{[entry.grade,entry.honors].filter(Boolean).join(' · ')}</p>{/if}{#if entry.description}<p class="dp_description">{entry.description}</p>{/if}{#if entry.achievements?.length}<ul class="dp_description">{#each entry.achievements as achievement}<li>{achievement}</li>{/each}</ul>{/if}</div></li>{/each}
          </ol>{#if !entries.length && !education.length}<p class="dp_description">No career history added yet.</p>{/if}
        </section>
        <Profile_projects readonly={public_view} desktop />
        <div class="dp_personal">
          <section class="dp_card dp_about"><div class="dp_heading"><h2>In my words</h2>{#if !public_view}<button class="dp_edit" aria-label="Edit about me" on:click={() => dispatch('edit','about')}><Icon name="edit" size={20} /></button>{/if}</div>{#if about.quote}<blockquote>“{about.quote}”</blockquote>{:else}<p class="dp_description">No introduction added yet.</p>{/if}{#if about.rest}<p class="dp_about_rest" class:dp_clamped={!about_expanded}>{about.rest}</p><button class="dp_text_button" aria-expanded={about_expanded} on:click={() => about_expanded = !about_expanded}>{about_expanded ? 'Read less' : 'Read more'}</button>{/if}</section>
          <section class="dp_card dp_craft"><Profile_skills readonly={public_view} desktop /></section>
        </div>
      </div>
      <aside class="dp_sidebar" aria-label="Engagement and background">
        <div class="dp_engagements">
          <section class="dp_card dp_engagement"><div class="dp_heading"><span class="dp_tag">NOW</span><h2>Current engagement</h2>{#if !public_view}<button class="dp_edit" aria-label="Edit current engagement" on:click={() => dispatch('edit','preferences')}><Icon name="edit" size={20} /></button>{/if}</div><dl class="dp_fields">{#each current_fields as [key,label,value]}<div><dt>{label}</dt><dd>{#if field_hidden(profile,key,public_view)}<Hidden_value />{:else}{value || 'Not specified'}{/if}</dd></div>{/each}</dl></section>
          <div class="dp_connector" aria-hidden="true"><span></span><Icon name="chevron-down" size={20} /></div>
          <section class="dp_card dp_engagement dp_next"><div class="dp_heading"><span class="dp_tag">NEXT</span><h2>New engagement</h2>{#if !public_view}<button class="dp_edit" aria-label="Edit new engagement" on:click={() => dispatch('edit','preferences')}><Icon name="edit" size={20} /></button>{/if}</div><div class="dp_looking"><span>Looking for</span><p>{#if field_hidden(profile,'target_roles',public_view)}<Hidden_value />{:else}{profile.roles || profile.target_roles?.join(', ') || 'Not specified'}{/if}</p></div><dl class="dp_fields">{#each next_fields as [key,label,value]}<div><dt>{label}</dt><dd>{#if field_hidden(profile,key,public_view)}<Hidden_value />{:else}{value || 'Not specified'}{/if}</dd></div>{/each}</dl></section>
        </div>
        <section class="dp_card dp_languages"><div class="dp_heading"><h2>Languages & authorization</h2>{#if !public_view}<button class="dp_edit" aria-label="Edit languages and authorization" on:click={() => dispatch('edit','background')}><Icon name="edit" size={20} /></button>{/if}</div><dl class="dp_fields"><div><dt>Languages</dt><dd>{#each profile.languages || [] as language}<p>{language.name}{#if language.proficiency} · {language.proficiency}{:else if ['read','write','speak'].some(key => language[key])} · {['read','write','speak'].filter(key => language[key]).join(', ')}{/if}</p>{:else}Not added{/each}</dd></div><div><dt>Work authorization</dt><dd>{#each profile.authorizations || [] as auth}<p>{auth.country} · {auth.type}<small>{auth.indefinite ? 'No expiry' : `Valid until ${auth.until}`}</small></p>{:else}{#if !public_view}<button class="dp_text_button" on:click={() => dispatch('edit','background')}>+ Add</button>{:else}Not added{/if}{/each}</dd></div></dl></section>
      </aside>
    </div>{/if}
  </div>
</div>
