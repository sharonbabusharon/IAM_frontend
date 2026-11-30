import {test} from 'node:test';
import assert from 'node:assert/strict';
import {field_hidden, employment_signature, employment_status, profile_completion, interview_steps, workforce_metrics, matching_conversion} from '../src/lib/portal/review_rules.js';
test('private engagement values stay hidden in public views',()=>{
 assert.equal(field_hidden({current_salary_private:true},'current_salary',true),true);
 assert.equal(field_hidden({current_salary_visibility:'hidden'},'current_salary',true),true);
 assert.equal(field_hidden({current_salary_visibility:'applied'},'current_salary',true),true);
 assert.equal(field_hidden({current_salary_private:true},'current_salary',false),false);
});
test('employment and completeness handle career breaks',()=>{
 assert.equal(employment_status({current:true,end:''}),'Current');
 assert.equal(employment_status({current:false,end:'2025-12'}),'Past');
 assert.equal(profile_completion({name:'A',title:'Engineer',about:'My work',skills:['CSS'],experiences:[]}),100);
 const entry={company:'A',title:'Engineer',start:'2024-01',current:true};
 assert.notEqual(employment_signature(entry),employment_signature({...entry,title:'Lead'}));
 assert.notEqual(employment_signature(entry),employment_signature({...entry,start:'2023-01'}));
});
test('interview descriptions survive the legacy API shape',()=>{
 assert.deepEqual(interview_steps({interview_stages:['Chat']}),[{title:'Chat',description:'',duration:''}]);
 assert.equal(interview_steps({interview_stages:['Chat'],interview_details:[{title:'Chat',duration:'30 min',description:'Meet us'}]})[0].duration,'30 min');
});
test('workforce rates use opening headcount and approved employment dates',()=>{
 const m=workforce_metrics([{start:'2024-01-01',status:'current'},{start:'2024-01-01',end:'2025-05-01',status:'past'},{start:'2025-01-01',status:'current'},{start:'2025-03-01',status:'pending'}],'2025-01-01','2025-12-31');
 assert.equal(m.opening,2);assert.equal(m.closing,2);assert.equal(m.joined,1);assert.equal(m.left,1);assert.equal(m.hiring_rate,50);assert.equal(m.turnover_rate,50);
 assert.equal(matching_conversion(384,48),12.5);assert.equal(matching_conversion(0,0),null);
});
