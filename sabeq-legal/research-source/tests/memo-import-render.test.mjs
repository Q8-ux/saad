import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const require=createRequire(import.meta.url);
function load(path,deps={}){const exports={};vm.runInNewContext(ts.transpileModule(readFileSync(new URL(path,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,{exports,require:name=>name.endsWith("/legal-drafting-routes")?load("../lib/legal-drafting-routes.ts"):name in deps?deps[name]:require(name),URL,Intl});return exports;}
const handoff=load('../lib/memo-handoff.ts'),procedure=load('../lib/procedural-position.ts');
const journey=load('../lib/memo-journey.ts',{'./procedural-position':procedure});
const dictation=load('../lib/memo-dictation.ts',{'./pleading-document':{pleadingFields:{}}});
const localization=load('../lib/interface-language.ts');
const VoiceInput=load('../app/memo-voice-input.tsx',{'@/lib/legal-voice':{MAX_AUDIO_BYTES:12000000},'@/lib/memo-dictation':dictation,'@/lib/interface-language':localization}).default;
const source=readFileSync(new URL('../app/sabeq-site.tsx',import.meta.url),'utf8');
const ast=ts.createSourceFile('sabeq-site.tsx',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
const functions=ast.statements.filter(node=>ts.isFunctionDeclaration(node)&&['Field','CustomComboBox','MemoWizard'].includes(node.name?.text)).map(node=>node.getText(ast)).join('\n');
const exports={};
vm.runInNewContext(ts.transpileModule('import {useState,useEffect,useMemo,useRef} from "react";\n'+functions+'\nexport {MemoWizard};',{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require,...load("../lib/legal-drafting-routes.ts"),...handoff,...procedure,...journey,...dictation,...require('lucide-react'),...load('../lib/sadad-client.ts'),...load('../lib/memo-generation.ts'),...load('../lib/memo-submission.ts'),interfaceLabel:localization.interfaceLabel,tr:localization.interfaceText,pleadingFields:{},selectPleadingKind:()=>"memorandum",emptyAnalysisFields:{},MemoContactFields:load('../app/memo-contact-fields.tsx',{'@/lib/memo-contact':load('../lib/memo-contact.ts')}).default,MemoVoiceInput:VoiceInput,ProceduralPositionView:()=>null,Intl});
const {copy}=load('../app/site-content.ts');
const state={memoPrefill:{facts:'وقائع اصطناعية سبق ذكرها في المحادثة',requests:'طلب اصطناعي سبق ذكره',clientName:'اسم اصطناعي أول',otherParty:'اسم اصطناعي ثان',caseType:'مدني',court:'المحكمة الكلية',partyRole:'مدعٍ'}};
const render=(intake,language='ar')=>renderToStaticMarkup(React.createElement(exports.MemoWizard,{t:copy[language],language,token:'',active:true,initialData:null,assistantSession:{messages:[{role:'user',content:'قضية اصطناعية'}],intake},openAssistant(){}}));
test('alternate memo entry renders previously supplied details and a collapsed optional story editor',()=>{
 const html=render(state);
 for(const name of ['clientName','otherParty','caseType','court','partyRole'])assert.ok(html.includes(`value="${state.memoPrefill[name]}"`),name);
 assert.match(html,/<dd>وقائع اصطناعية سبق ذكرها في المحادثة<\/dd>/);
 assert.match(html,/<dd>طلب اصطناعي سبق ذكره<\/dd>/);
 assert.match(html,/<details><summary>تعديل الوقائع والطلبات<\/summary>/);
 assert.match(html,/أوافق وأولّد المذكرة/);
});
test('missing requests remain visible for completion without erasing known facts',()=>{
 const html=render({...state,memoPrefill:{...state.memoPrefill,requests:''}});
 assert.match(html,/<details open=""><summary>تعديل الوقائع والطلبات<\/summary>/);
 assert.match(html,/وقائع اصطناعية سبق ذكرها في المحادثة/);
});
test('optional editing retains English and Urdu labels',()=>{
 assert.match(render(state,'en'),/<details><summary>Edit facts and requests<\/summary>/);
 assert.match(render(state,'ur'),/<details><summary>حقائق اور مطالبات میں ترمیم<\/summary>/);
});
test('manual editing keeps unanalysed input on cancel and applies separate fields offline', () => {
 const state = [];
 let cursor = 0;
 const react = {
  useState(initial) { const index = cursor++; if (!(index in state)) state[index] = initial; return [state[index], value => { state[index] = value; }]; },
  useEffect() {},
  useRef(initial) { return { current: initial }; },
 };
 const ManualInput = load('../app/memo-voice-input.tsx', {react, '@/lib/legal-voice':{MAX_AUDIO_BYTES:12000000}, '@/lib/memo-dictation':dictation, '@/lib/interface-language':localization}).default;
 const applied = [];
 const props = {language:'ar', disabled:false, initialText:'قصة اصطناعية', facts:'وقائع سابقة', requests:'طلب سابق', onBusy(){}, request(){assert.fail('AI request');}, apply(){assert.fail('automatic apply');}, applyManual(...values){applied.push(values);}};
 const walk = node => node?.props ? [node, ...React.Children.toArray(node.props.children).flatMap(walk)] : [];
 const renderInput = () => {cursor = 0; return walk(ManualInput(props));};
 const button = (tree, label) => tree.find(node => node.type === 'button' && node.props.children === label);
 const field = (tree, id) => tree.find(node => node.props.id === id);
 const input = value => ({target:{value}});
 assert.equal(field(renderInput(), 'memo-case-story').props.maxLength, undefined);
 field(renderInput(), 'memo-case-story').props.onChange(input('وقائع محدثة لم تجرِ معالجتها'));
 button(renderInput(), 'تعديل يدوي').props.onClick();
 assert.equal(field(renderInput(), 'memo-manual-facts').props.value, 'وقائع محدثة لم تجرِ معالجتها');
 assert.equal(field(renderInput(), 'memo-manual-requests').props.value, 'طلب سابق');
 field(renderInput(), 'memo-manual-facts').props.onChange(input('تحرير لن يحفظ'));
 button(renderInput(), 'إلغاء').props.onClick();
 assert.equal(field(renderInput(), 'memo-case-story').props.value, 'وقائع محدثة لم تجرِ معالجتها');
 button(renderInput(), 'تعديل يدوي').props.onClick();
 field(renderInput(), 'memo-manual-requests').props.onChange(input(''));
 assert.equal(button(renderInput(), 'حفظ التعديل').props.disabled, true);
 field(renderInput(), 'memo-manual-requests').props.onChange(input('طلب جديد'));
 button(renderInput(), 'حفظ التعديل').props.onClick();
 assert.deepEqual(applied, [['وقائع محدثة لم تجرِ معالجتها', 'طلب جديد', 'وقائع محدثة لم تجرِ معالجتها\n\nطلب جديد']]);
 button(renderInput(), 'تعديل يدوي').props.onClick();
 const longFacts = 'وقائع عربية اصطناعية '.repeat(2600)+'آخر سطر';
 field(renderInput(), 'memo-manual-facts').props.onChange(input(longFacts));
 assert.equal(button(renderInput(), 'حفظ التعديل').props.disabled, false);
 button(renderInput(), 'حفظ التعديل').props.onClick();
 assert.equal(applied.at(-1)[0], longFacts);
});
test('the existing review shows the civil expert route and preserves the supplied draft',()=>{
 const html=render({...state,memoPrefill:{...state.memoPrefill,requests:'ندب خبير لفحص الحسابات الاصطناعية.'}});
 assert.match(html,/مسار الصياغة/);assert.match(html,/المدني — ندب خبير/);assert.match(html,/وقائع اصطناعية سبق ذكرها في المحادثة/);
});
test('conflicting criminal and administrative classifications display a question instead of claiming a civil form',()=>{
 const html=render({...state,courtCircuit:'الإدارية',memoPrefill:{...state.memoPrefill,caseType:'جنح',courtCircuit:'الإدارية',partyRole:'متهم'}});
 assert.match(html,/يُحدد بعد مراجعة المسار/);assert.match(html,/اختلف نوع القضية عن الدائرة/);
});

test('assistant review requires phone and makes email optional above an unchecked accuracy acknowledgement in every language',()=>{
 for(const language of ['ar','en','ur']){
  const html=render(state,language);
  for(const name of ['contactPhone','contactEmail']){const input=html.match(/<input\b[^>]*>/g).find(tag=>tag.includes('name="'+name+'"'));assert.ok(input);assert.match(input,/dir="ltr"/);if(name==='contactPhone')assert.match(input,/required=""/);else assert.doesNotMatch(input,/required=""/);}
  assert.match(html,/اختياري|optional|اختیاری/);
  assert.ok(html.indexOf('name="contactEmail"')<html.indexOf('class="memo-generation-approval"'));
  const approval=html.match(/<input\b[^>]*>/g).find(tag=>tag.includes('name="informationConfirmed"'));assert.match(approval,/type="checkbox"/);assert.match(approval,/required=""/);
  assert.doesNotMatch(html,/<input type="checkbox"[^>]*checked=/);
 }
});
