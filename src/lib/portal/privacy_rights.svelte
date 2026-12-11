<script>
  import { createEventDispatcher as create_event_dispatcher } from "svelte";
  import Delete_account from "./delete_account.svelte";
  import { privacy_email } from "$lib/config.js";
  const dispatch = create_event_dispatcher();
  const mail = (subject, body) => `mailto:${privacy_email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const nominee_body = "I want to nominate someone to exercise my data rights if I die or can't act myself.\n\nNominee's full name:\nRelationship to me:\nNominee's email or phone:\n\nMy Referise profile link:";
  const complaint_body = "Please describe your concern about how Referise handled your personal data:\n\n\nMy Referise profile link:";
</script>

<section class="profile_section privacy_rights" aria-labelledby="privacy_rights_heading">
  <div class="profile_section_heading"><h2 id="privacy_rights_heading">Your data, your rights.</h2></div>
  <p class="preferences_description">Under India’s Digital Personal Data Protection Act you can see, correct and erase your data, withdraw consent, name a nominee and raise a complaint.</p>
  {#if !privacy_email}<p class="workspace_hint warning" role="note">The privacy contact isn’t set up yet. Requests that need it are unavailable until the team adds one (PUBLIC_PRIVACY_EMAIL).</p>{/if}
  <ul class="rights_list">
    <li><div><strong>See your data</strong><p>Download what Referise holds about you, including which employers received your profile when you applied.</p></div><a class="button button_outline button_small" href="/profile/my-data" download>Download my data</a></li>
    <li><div><strong>Correct your data</strong><p>Edit anything on your profile at any time.</p></div><button type="button" class="button button_outline button_small" on:click={() => dispatch("edit")}>Edit profile</button></li>
    <li><div><strong>Name a nominee</strong><p>Choose someone to act on your data if you die or can’t act yourself.</p></div>{#if privacy_email}<a class="button button_outline button_small" href={mail("Nominee request", nominee_body)}>Name a nominee</a>{/if}</li>
    <li><div><strong>Raise a privacy complaint</strong><p>Tell us what went wrong. If we don’t resolve it, you can complain to the Data Protection Board of India.</p></div>{#if privacy_email}<a class="button button_outline button_small" href={mail("Privacy complaint", complaint_body)}>Contact {privacy_email}</a>{/if}</li>
    <li class="rights_withdraw"><div><strong>Withdraw consent and erase your data</strong><p>Referise can’t run your account without your consent, so withdrawing it closes your account and deletes your profile, applications and saved jobs. To share less instead, change what others see above.</p></div></li>
  </ul>
  <Delete_account />
</section>

<style>
  .rights_list{list-style:none;margin:18px 0 8px;padding:0;display:grid;gap:0}
  .rights_list li{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 0;border-top:1px solid #e3e8f5}
  .rights_list li:first-child{border-top:0}
  .rights_list p{margin:4px 0 0;font-size:13px;line-height:1.5;color:#5b6782}
  .rights_list li>div{min-width:0}
  .rights_list li>:not(div){flex-shrink:0}
  @media(max-width:560px){.rights_list li{flex-direction:column;align-items:flex-start;gap:10px}}
</style>
