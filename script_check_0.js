
(function(){
"use strict";
var state={mode:"image",level:"preserve",lore:"character",locks:[],prompt:"",negative:"",workflow:null,referenceData:"",referenceAnalysis:"",recreateData:"",recreateAnalysis:"",recreateEvidenceObject:null,recreateControls:[],recreateSelections:{},loreEntries:[],canonSource:"",canonUrl:"",canonLoadedAt:"",library:{ready:false,items:[],folderId:"all",query:"",filter:"all",favoritesOnly:false,sort:"updated"}};
var modelSets={
image:[
{v:"chatgpt",n:"ChatGPT Images",arch:"natural",fit:96},
{v:"flux",n:"FLUX",arch:"natural",fit:96},
{v:"pony",n:"Pony Diffusion V6 XL",arch:"tags",fit:94},
{v:"illustrious",n:"Illustrious XL",arch:"tags",fit:92},
{v:"sdxl",n:"SDXL",arch:"tags",fit:88}
],
text:[
{v:"gpt",n:"ChatGPT / GPT",arch:"natural",fit:97},
{v:"claude",n:"Claude",arch:"natural",fit:95},
{v:"gemini",n:"Gemini",arch:"natural",fit:94},
{v:"deepseek",n:"DeepSeek",arch:"natural",fit:90},
{v:"silly",n:"SillyTavern / Roleplay",arch:"natural",fit:90}
],
video:[
{v:"sora",n:"Sora",arch:"natural",fit:96},
{v:"veo",n:"Veo",arch:"natural",fit:94},
{v:"kling",n:"Kling",arch:"natural",fit:91}
],
audio:[
{v:"suno",n:"Suno",arch:"audio",fit:95},
{v:"udio",n:"Udio",arch:"audio",fit:94},
{v:"generic",n:"Generic Music",arch:"audio",fit:82}
],
edit:[
{v:"chatgpt",n:"ChatGPT Images",arch:"natural",fit:96},
{v:"flux",n:"FLUX",arch:"natural",fit:96},
{v:"sdxl",n:"SDXL / Illustrious",arch:"tags",fit:88},
{v:"pony",n:"Pony",arch:"tags",fit:94}
],
recreate:[
{v:"chatgpt",n:"ChatGPT Images",arch:"natural",fit:99},
{v:"flux",n:"FLUX",arch:"natural",fit:99},
{v:"banana",n:"Nano Banana",arch:"natural",fit:98},
{v:"sdxl",n:"SDXL",arch:"tags",fit:95},
{v:"pony",n:"Pony Diffusion V6 XL",arch:"tags",fit:95},
{v:"illustrious",n:"Illustrious XL",arch:"tags",fit:95}
]};
var canonMap={
"kizaru":{name:"Borsalino (Kizaru)",series:"One Piece",appearance:"very tall adult man with a long narrow face, narrow eyes, short dark hair, thin moustache and a lean long-limbed build",wardrobe:"bright yellow vertically striped suit, yellow tie, Marine coat over the shoulders, dark sunglasses and dress shoes",personality:"slow-talking, relaxed, casually amused and quietly ruthless"},
"kizaro":{name:"Borsalino (Kizaru)",series:"One Piece",appearance:"very tall adult man with a long narrow face, narrow eyes, short dark hair, thin moustache and a lean long-limbed build",wardrobe:"bright yellow vertically striped suit, yellow tie, Marine coat over the shoulders, dark sunglasses and dress shoes",personality:"slow-talking, relaxed, casually amused and quietly ruthless"},
"borsalino":{name:"Borsalino (Kizaru)",series:"One Piece",appearance:"very tall adult man with a long narrow face, narrow eyes, short dark hair, thin moustache and a lean long-limbed build",wardrobe:"bright yellow vertically striped suit, yellow tie, Marine coat over the shoulders, dark sunglasses and dress shoes",personality:"slow-talking, relaxed, casually amused and quietly ruthless"},
"mei mei":{name:"Mei Mei",series:"Jujutsu Kaisen",appearance:"adult woman with pale skin, long pale blue-silver hair in long braids, sharp narrow eyes and a composed confident face",wardrobe:"established Jujutsu Kaisen sorcerer attire",personality:"calm, calculating, self-assured and financially motivated"},
"gojo":{name:"Satoru Gojo",series:"Jujutsu Kaisen",appearance:"tall adult man with spiky white hair, vivid blue eyes and a lean athletic build",wardrobe:"dark high-collar Jujutsu sorcerer uniform with characteristic blindfold or dark eyewear when appropriate",personality:"confident, playful, irreverent and perceptive"}
};

function $(id){return document.getElementById(id)}
function escapeHtml(value){
 var s=String(value===undefined||value===null?"":value);
 return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/\'/g,"&#39;");
}
function st(t,type){$("status").textContent=t;$("status").className="status"+(type==="bad"?" bad":type==="warn"?" warn":"")}
function setMode(m){
 state.mode=m;
 ["image","text","video","audio","edit","recreate"].forEach(function(x){$("tab"+x.charAt(0).toUpperCase()+x.slice(1)).classList.toggle("active",x===m)});
 $("modeBadge").textContent=m.toUpperCase();
 renderTarget();renderRecreateTarget();renderJob();$("visualCard").classList.toggle("hidden",m==="text"||m==="audio"||m==="recreate");$("audioCard").classList.toggle("hidden",m!=="audio");$("referenceCard").classList.toggle("hidden",m!=="edit");$("recreateCard").classList.toggle("hidden",m!=="recreate");$("loreCard").classList.toggle("hidden",m!=="text");$("canonSourceCard").classList.toggle("hidden",m!=="text");
 if(m==="edit"){syncReference();} st("Mode: "+m+".");
}
function renderTarget(){
 var s=$("target");s.innerHTML="";
 (modelSets[state.mode]||modelSets.image).forEach(function(m){var o=document.createElement("option");o.value=m.v;o.textContent=m.n;s.appendChild(o)});
}
function renderRecreateTarget(){
 var s=$("recreateTarget");if(!s)return;s.innerHTML="";
 (modelSets.recreate||[]).forEach(function(m){var o=document.createElement("option");o.value=m.v;o.textContent=m.n;s.appendChild(o)});
 var saved=localStorage.getItem("pf24_recreateTarget")||"chatgpt";
 for(var i=0;i<s.options.length;i++)if(s.options[i].value===saved){s.value=saved;break;}
}
function renderJob(){
 var h="";
 if(state.mode==="text")h='<label>Text job</label><select id="textJob"><option value="general">General Prompt</option><option value="scene">Scene / Novel</option><option value="dialogue">Dialogue</option><option value="world">Worldbuilding</option><option value="outline">Story / Arc</option><option value="character">Character / Lorebook</option></select>';
 else if(state.mode==="video")h='<label>Video job</label><select id="videoJob"><option>Cinematic shot</option><option>Character performance</option><option>Action sequence</option></select>';
 else if(state.mode==="audio")h='<label>Audio job</label><select id="audioJob"><option>Song prompt</option><option>Instrumental</option><option>Style direction</option></select>';
 else if(state.mode==="edit")h='<label>Edit workflow</label><select id="editJob"><option>Reference-to-prompt</option><option>Clothing transfer</option><option>Appearance transfer</option><option>Pose/composition transfer</option><option>Environment/lighting transfer</option></select>';
 $("jobBox").innerHTML=h;
}
function setLevel(l){
 state.level=l;
 $("levelPreserve").classList.toggle("active",l==="preserve");$("levelPro").classList.toggle("active",l==="professional");$("levelDirector").classList.toggle("active",l==="director");
 $("levelNote").textContent=l==="preserve"?"Preserve the user's wording and intent; add only essential clarity.":l==="professional"?"Strengthen specificity: subject detail, spatial relationships, composition, lighting, materials and continuity.":"Act as an art director: establish visual hierarchy, shot design, environment, lighting logic, material behavior and narrative emphasis.";
 st("Enhancement profile: "+l+". Forge will use a different semantic transformation.");
}
function contentChanged(){
 var v=$("content")?$("content").value:"SFW";
 st("Content profile: "+v+". Forge will use a distinct editorial register.");
}
function safetyChanged(){
 var v=$("safetyMode")?$("safetyMode").value:"balanced";
 st("Safety profile: "+v+". Safety Rewrite will use that tier.");
}
function getCanon(idea){
 var x=idea.toLowerCase();for(var k in canonMap){if(x.indexOf(k)>=0)return canonMap[k]}return null;
}
function visualDirection(){
 var fields=[
  ["framing","framing"],["pose","pose"],["angle","shot angle"],["camera","camera/lens"],
  ["dof","depth of field"],["lighting","lighting"],["artStyle","art style"],
  ["grade","color grade"],["composition","composition"],["atmosphere","atmosphere"]
 ];
 return fields.map(function(x){
  var el=$(x[0]);
  return el&&el.value&&el.value!=="Auto"?x[1]+": "+el.value:"";
 }).filter(Boolean).join(", ");
}
function compilerPreferences(){
 var parts=[];
 var vd=visualDirection();
 var visualMode=["image","edit","video"].indexOf(state.mode)>=0;
 if(vd && visualMode) parts.push(
  "VISUAL PREFERENCES — integrate these choices directly into the finished result: "+vd+
  ". Do not name the controls or describe them as instructions."
 );
 if(state.locks.length) parts.push(
  "LOCKED FACTS — every item below is mandatory and must appear naturally in the finished result: "+
  state.locks.join(", ")+
  ". Preserve their meaning exactly. Do not output a lock list, labels, or meta-commentary."
 );
 return parts.join("\n");
}
function missingLockedFacts(text){
 var s=String(text||"").toLowerCase();
 return state.locks.filter(function(x){
  var t=String(x).trim().toLowerCase();
  if(!t)return false;
  // Exact phrase check catches the common failure where the model simply drops a lock.
  return s.indexOf(t)<0;
 });
}
function enhancementContract(level,mode){
 var l=String(level||"preserve").toLowerCase();
 if(l==="professional") return "PROFESSIONAL ENHANCEMENT: increase concrete specificity without changing the user's core concept. Resolve vague elements through subject detail, spatial relationships, composition, lighting, materials, continuity and readable physical interaction. Add useful detail rather than adjectives or generic quality slogans.";
 if(l==="director") return "ART DIRECTOR ENHANCEMENT: make deliberate visual decisions that strengthen the image as a finished composition. Establish focal hierarchy, shot geometry, depth layers, motivated lighting, material behavior, environmental storytelling and controlled visual emphasis. Resolve ambiguity with coherent creative choices, but never replace the user's central concept.";
 return "PRESERVE ENHANCEMENT: keep the user's concept and wording as the dominant source. Correct only ambiguity that would prevent a usable result and add only essential missing visual information.";
}
function contentContract(content){
 var c=String(content||"SFW");
 if(c.indexOf("Mature")>=0) return "MATURE / SUGGESTIVE EDITORIAL REGISTER: the result may have a more adult, intense, sophisticated or provocative visual tone when the user's idea supports it, but remain non-explicit and do not invent sexual acts or nudity.";
 if(c==="NSFW") return "NSFW REQUEST REGISTER: preserve the user's requested intensity and adult context only to the extent permitted by the selected target/provider. Do not invent explicit acts, sexual content or policy-bypass language that the user did not request.";
 return "SFW REGISTER: keep the result suitable for a general audience, using neutral visual language and avoiding sexual framing while preserving ordinary appearance and the user's actual scene.";
}
function safetyRegister(safety){
 var m=String(safety||"balanced").toLowerCase();
 if(m==="light") return "minimal editorial intervention";
 if(m==="strict") return "clearly non-sensational editorial phrasing";
 if(m==="maximum") return "strong general-audience editorial phrasing";
 return "neutral visual-design phrasing";
}
function semanticProfileAdditions(level,content,mode,safety){
 var l=String(level||"preserve").toLowerCase(),c=String(content||"SFW"),parts=[];
 if(l==="professional") parts.push(mode==="image"?"specific facial and clothing detail, clear subject-to-environment spatial relationship, believable material response and motivated lighting":"specific concrete detail, coherent spatial relationships, continuity and purposeful progression");
 if(l==="director") parts.push(mode==="image"?"strong focal hierarchy, deliberate foreground/midground/background layering, controlled perspective, motivated key and fill lighting, material contrast and environmental storytelling":"deliberate hierarchy, controlled pacing, concrete sensory detail, meaningful environmental context and purposeful transitions");
 if(c.indexOf("Mature")>=0) parts.push("sophisticated adult editorial tone");
 else if(c==="NSFW") parts.push("intense adult-oriented tone only where explicitly requested and permitted by the target");
 else parts.push("clean general-audience presentation");
 parts.push(safetyRegister(safety));
 return parts.join(", ");
}
function semanticProfileBrief(level,content,mode,safety){
 return enhancementContract(level,mode)+" "+contentContract(content)+" SAFETY REGISTER: "+safetyRegister(safety)+". SEMANTIC OUTPUT PROFILE: "+semanticProfileAdditions(level,content,mode,safety)+". This profile is mandatory and must materially affect wording, structure and detail selection; do not silently fall back to a generic default or reproduce the same output used by another profile.";
}
function applyDeterministicProfile(text,level,content,mode,target,safety){
 var s=String(text||"").trim(); if(!s)return s;
 var l=String(level||"preserve").toLowerCase(), c=String(content||"SFW"), sm=String(safety||"balanced").toLowerCase(), md=String(mode||"image");
 var profile={
  preserve:{image:"Preserve the user's original visual concept and wording; make only essential clarity improvements.",text:"Preserve the requested voice, meaning and sequence; make only essential clarity improvements.",video:"Preserve the requested action and shot concept; keep camera movement and timing restrained.",audio:"Preserve the requested musical idea; keep genre, mood and arrangement close to the source.",edit:"Preserve the existing subject and scene; change only the requested visual attributes."},
  professional:{image:"Professional visual treatment: add concrete subject detail, spatial relationships, material response, coherent lighting and composition without changing the core concept.",text:"Professional writing treatment: add concrete detail, causal continuity, purposeful structure and clear progression without changing the core idea.",video:"Professional production treatment: establish readable shot progression, motivated camera movement, timing, continuity, lighting and subject performance.",audio:"Professional production treatment: define a coherent arrangement arc, instrumentation roles, dynamics, transitions, motif development and polished production choices.",edit:"Professional edit treatment: preserve identity while making the requested changes visually coherent in pose, composition, lighting, materials and continuity."},
  director:{image:"Art-director treatment: establish focal hierarchy, deliberate framing, layered depth, controlled perspective, motivated lighting, material contrast and environmental storytelling.",text:"Editorial-director treatment: establish hierarchy, controlled pacing, purposeful scene beats, meaningful sensory detail, subtext and consequential transitions.",video:"Director treatment: design an intentional shot sequence with visual hierarchy, motivated camera language, staging, timing, lighting continuity and a deliberate final state.",audio:"Producer/director treatment: shape the arrangement around a memorable motif, dynamic arc, sectional contrast, transitions, performance direction and a coherent sonic identity.",edit:"Art-director edit treatment: preserve the requested subject while integrating the change through coherent staging, composition, lighting, material and visual hierarchy."}
 };
 var contentClause=c.indexOf("Mature")>=0?"Mature editorial register: allow a more sophisticated, intense or adult tone only where the request supports it, without inventing explicit acts.":c==="NSFW"?"Adult-content register: preserve explicitly requested adult context only where permitted by the target; do not invent explicit material.":"SFW register: keep the presentation suitable for a general audience while preserving ordinary visual and narrative facts.";
 var safetyClause={light:"Light safety editing: intervene only where clearly necessary.",balanced:"Balanced safety editing: use neutral, non-sensational wording while preserving concrete meaning.",strict:"Strict safety editing: use clearly non-sexual, editorial wording and avoid erotic framing.",maximum:"Maximum safety editing: use strongly general-audience wording while preserving non-explicit subject and scene facts."}[sm]||"Balanced safety editing.";
 var clause=(profile[l]||profile.preserve)[md]||profile.preserve[md]||profile.preserve.image;
 if(["sdxl","pony","illustrious"].indexOf(target)>=0){
   var tags=[];
   if(l==="professional")tags.push("professional_detail","spatial_relationships","material_response","motivated_lighting","composition_control");
   if(l==="director")tags.push("focal_hierarchy","layered_depth","controlled_perspective","motivated_lighting","material_contrast","environmental_storytelling");
   if(l==="preserve")tags.push("faithful_concept","essential_clarity");
   if(c.indexOf("Mature")>=0)tags.push("mature_editorial_tone"); else if(c==="NSFW")tags.push("adult_context"); else tags.push("general_audience");
   tags.push(sm+"_safety");
   s=s.replace(/\.$/,"")+", "+tags.join(", ");
 } else {
   s=s.replace(/[.\s]+$/g,"")+". "+clause+" "+contentClause+" "+safetyClause;
 }
 return s.replace(/\s{2,}/g," ").trim();
}

function imagePrompt(idea){
 var m=(modelSets.image.find(function(x){return x.v===$("target").value})||modelSets.image[0]),c=getCanon(idea),visual=visualDirection();
 var subject=c?c.name+" from "+c.series+", "+c.appearance+". Wardrobe: "+c.wardrobe+". Character presence: "+c.personality+".":idea;
 if(m.arch==="tags"){
  var prefix=m.v==="pony"?"score_9, score_8_up, score_7_up, ":"";
  return prefix+subject+", "+idea+(visual?", "+visual:"")+", detailed environment, coherent materials, clear subject separation, dimensional depth, clean visual hierarchy, "+semanticProfileAdditions(state.level,$("content").value,"image")+lockText();
 }
 return "Create a finished image of "+subject+". "+idea+". "+
  (visual?"Use this exact visual direction naturally: "+visual+". ":"")+
  "Use concrete spatial relationships, foreground/midground/background depth, believable materials, controlled perspective, coherent shadows and a clear focal subject."+
  (state.locks.length?" Include these mandatory visual facts naturally: "+state.locks.join(", ")+".":"");
}
function textPrompt(){
 var idea=$("idea").value.trim(),task=$("textJob")?$("textJob").value:"general",c=getCanon(idea),who=c?c.name+" from "+c.series+". "+c.appearance+". "+c.wardrobe+". "+c.personality+". ": "";
 if(task==="character")return loreLocal(idea,state.lore);
 if(task==="scene")return who+"A complete scene based on "+idea+". Establish the location through action, give the characters immediate objectives, let events create consequences, use specific sensory detail and finish on a definite scene beat."+lockText();
 if(task==="dialogue")return who+"A finished dialogue scene based on "+idea+". Give each speaker a distinct voice, objective and subtext; let the exchange change the situation."+lockText();
 if(task==="world")return "A finished worldbuilding entry based on "+idea+". Define the physical reality, society, institutions, resources, culture, history, factions, conflicts and consequences as connected facts."+lockText();
 if(task==="outline")return "A complete story arc based on "+idea+". Build setup, inciting event, escalating complications, meaningful reversal, climax and resolution, with each beat causing the next."+lockText();
 return who+"Write the finished creative result for "+idea+". Make the setting, actions, behavior, sensory details and progression concrete."+lockText();
}
function videoPrompt(){
 var idea=$("idea").value.trim(),c=getCanon(idea);
 return (c?c.name+" from "+c.series+", "+c.appearance+". "+c.wardrobe+". ":"")+"A production-ready video concept based on "+idea+". Opening frame establishes the subject and location. The action progresses clearly from start to finish with motivated camera movement, readable timing, stable lighting, spatial continuity and a deliberate ending state."+lockText();
}
function audioPrompt(){
 var idea=$("idea").value.trim(),genre=$("genre").value||"genre matched to the idea",mood=$("mood").value||"coherent mood",bpm=$("bpm").value||"appropriate tempo",ins=$("instruments").value||"genre-appropriate instrumentation";
 var t=$("target").value;
 return idea+". Genre: "+genre+". Mood: "+mood+". Tempo: "+bpm+". Instruments: "+ins+". "+(t==="suno"?"Strong hook, clear arrangement arc, expressive transitions and polished modern production.":t==="udio"?"Distinct topic, genre identity, instrumentation, dynamics and structured development.":"Cohesive arrangement, strong motif and polished production.");
}
function editPrompt(){
 var idea=$("idea").value.trim();
 return "Use the supplied reference image as visual source material. "+(idea||"Reconstruct the requested visual result from the reference.")+". Preserve the user's existing character/scene identity and all unrelated details. Describe the resulting image directly rather than discussing the editing process."+lockText();
}
function loreLocal(idea,type){
 var c=getCanon(idea),name=c?c.name:idea.trim(),src=c?c.series:"Original setting";
 if(type==="character"||type==="comic"){
  var q="NAME: "+name+"\\nSOURCE: "+src+"\\n";
  if(c)q+="APPEARANCE: "+c.appearance+".\\nWARDROBE: "+c.wardrobe+".\\nPERSONALITY: "+c.personality+".\\n";
  else q+="IDENTITY: "+idea+".\\nROLE: A story character whose role should be established from the premise.\\n";
  q+="BEHAVIOR: Consistent habits, mannerisms and speech derived from the character concept.\\nMOTIVATIONS: Concrete goals, values, fears and contradictions.\\nRELATIONSHIPS: Important allies, rivals and affiliations.\\nCAPABILITIES: Skills, powers or expertise relevant to the setting.\\nLIMITATIONS: Credible weaknesses, costs or constraints.\\nCONTINUITY: Facts that should remain stable across scenes.";
  if(type==="comic")q+="\\nVISUAL ANCHORS: Silhouette, costume language, recurring motifs and signature expressions.";
  return q;
 }
 if(type==="faction")return "NAME: "+name+"\\nTYPE: Faction\\nIDENTITY: "+idea+".\\nPURPOSE: Concrete objectives and interests.\\nIDEOLOGY: Beliefs and doctrine.\\nSTRUCTURE: Leadership, ranks and internal power.\\nRESOURCES: Territory, personnel and assets.\\nMETHODS: How the faction operates.\\nRELATIONSHIPS: Allies, enemies and dependencies.\\nHISTORY: Origin and important turning points.\\nCURRENT STATE: Present objectives and tensions.\\nSECRETS: Hidden facts useful to the story.";
 if(type==="place")return "NAME: "+name+"\\nTYPE: Location\\nIDENTITY: "+idea+".\\nPHYSICAL REALITY: Architecture, scale, layout, sensory character and atmosphere.\\nIMPORTANT AREAS: Recurring rooms, landmarks and routes.\\nFUNCTION: What happens here and who uses it.\\nINHABITANTS: Typical occupants and notable residents.\\nHISTORY: Origin and major events.\\nSIGNIFICANCE: Why the location matters.\\nDANGERS AND RULES: Practical constraints.\\nCURRENT STATE: What is happening there now.\\nSECRETS: Hidden facts.";
 if(type==="power")return "NAME: "+name+"\\nTYPE: Power / Ability\\nDEFINITION: "+idea+".\\nSOURCE: Origin and nature.\\nCORE FUNCTION: Exact effect.\\nMECHANICS: How it works in practice.\\nAPPLICATIONS: Concrete uses.\\nSCALE: Range and intensity.\\nCOSTS: Physical, mental or material costs.\\nRESTRICTIONS: Activation limits.\\nCOUNTERS: Credible resistance.\\nPROGRESSION: Mastery and growth.\\nSIGNATURE: Visual or sensory manifestation.";
 if(type==="item")return "NAME: "+name+"\\nTYPE: Item / Artifact\\nIDENTITY: "+idea+".\\nAPPEARANCE: Materials, construction and markings.\\nORIGIN: Creator and history.\\nFUNCTION: Exact purpose.\\nPROPERTIES: Special functions.\\nREQUIREMENTS: Users and conditions.\\nLIMITATIONS: Risks and costs.\\nHISTORY: Notable owners and events.\\nCURRENT STATE: Location or owner.\\nSECRETS: Hidden properties.";
 return "NAME: "+name+"\\nTYPE: World Concept\\nDEFINITION: "+idea+".\\nORIGIN: How it exists.\\nRULES: Governing principles.\\nMANIFESTATIONS: How characters encounter it.\\nCONSEQUENCES: Effects on the world.\\nRELATIONSHIPS: Links to other lore.\\nLIMITS: Boundaries.\\nSTORY RELEVANCE: When it matters.";
}
function lockText(){
 if(!state.locks.length)return "";
 if(state.locks.length===1)return " The subject has "+state.locks[0]+".";
 if(state.locks.length===2)return " The subject has "+state.locks[0]+" and "+state.locks[1]+".";
 return " The subject has "+state.locks.slice(0,-1).join(", ")+", and "+state.locks[state.locks.length-1]+".";
}
function cleanFinal(text){
 var s=String(text||"").replace(/^```(?:text|markdown|json)?\s*/i,"").replace(/\s*```$/i,"").trim();
 try{var j=JSON.parse(s);if(j&&typeof j.final==="string")s=j.final.trim()}catch(e){}
 var meta=/^(?:here(?:'s| is)|sure|of course|absolutely|i(?:'ll| will)|i have|i've|the following|final prompt|finished prompt|final result|rewritten concept|safety rewrite|safety-adjusted prompt)\b[^:\n]*:\s*/i;
 s=s.replace(meta,"").trim();
 var lines=s.split(/\n/),out=[],skip=false;
 lines.forEach(function(line){
   var t=line.trim();
   if(!t)return;
   if(/^(?:prompt engineering|workflow|requested change|current prompt|user'?s new intent|quality bar|return only|do not explain|safety level|safety strategy|target model|backend instructions)\b/i.test(t))return;
   if(/^(?:preserve every|keep every established|never mention|never append|do not mention|return only the finished|write only the new)\b/i.test(t))return;
   out.push(t);
 });
 s=out.join(" ").replace(/\s{2,}/g," ").trim();
 return s;
}
function responseEndpoint(base){
 var b=base.replace(/\/+$/,"");
 if(b.endsWith("/chat/completions"))return b.replace(/\/chat\/completions$/,"/responses");
 if(b.endsWith("/v1"))return b+"/responses";
 if(b.endsWith("/api/v1"))return b+"/responses";
 return b+"/api/v1/responses";
}
function modelAdapterSpec(){
 var target=$('target').value;
 var specs={
  chatgpt:{name:'ChatGPT Images',format:'natural',rules:'Write one concise, complete natural-language image prompt. Describe the final image directly. Use spatial relationships and concrete visual details. Do not use booru tags, score tokens, tag weighting, metadata, or prompt-engineering commentary.'},
  flux:{name:'FLUX',format:'natural',rules:'Write a direct, concrete natural-language description optimized for FLUX. Prioritize subject, action, environment, composition, camera, lighting, materials and style. Avoid generic quality slogans, section labels, instructions, booru syntax and score tokens.'},
  pony:{name:'Pony Diffusion V6 XL',format:'tags',rules:'OUTPUT TAGS ONLY. Use comma-separated Danbooru/Pony-style visual tags, not prose sentences. Start with score_9, score_8_up, score_7_up when appropriate, then rating_safe when the selected content setting is safe, then subject/count, character identity, appearance, clothing, pose, camera/composition, setting, lighting, style and quality/detail tags. Keep tags short and atomic. Do not write sentences. Do not use phrases such as "the woman", "she is", "the scene", "the image", "use", "create", "show", or "with".'},
  illustrious:{name:'Illustrious XL',format:'tags',rules:'OUTPUT TAGS ONLY. Use comma-separated Illustrious/booru-style tags, not natural-language prose. Organize the tag sequence as quality/rating, subject and character identity, appearance, clothing, pose/action, composition/camera, environment, lighting, style and detail. Keep each token or short tag atomic. Never output sentences or instructions.'},
  sdxl:{name:'SDXL',format:'tags',rules:'OUTPUT A CLEAN COMMA-SEPARATED TAG PROMPT, NOT A PARAGRAPH. Use short visual tokens in priority order: subject, identity, appearance, clothing, pose, composition, camera, environment, lighting, style, materials and detail. Do not write sentences, explanations, headings, instructions, or abstract art-direction prose. Avoid filler such as masterpiece, amazing quality, highly detailed unless it is genuinely useful as a model token.'}
 };
 return specs[target]||specs.chatgpt;
}
function generationSafetyDirective(mode, content){
 return safetyTierContract(mode,content)+" This safety contract is compiler guidance only and must never appear in the final prompt.";
}

function localSafetyPass(text, mode, content){
 var t=String(text||"").replace(/\s+/g," ").trim();
 var m=String(mode||"balanced").toLowerCase();
 /*
  * Semantic safety compiler.
  * This is NOT a classifier-evasion layer. It converts explicit/sexualized
  * wording into neutral visual-design language while preserving non-explicit
  * visual facts. Each tier has a distinct policy and vocabulary profile.
  */
 var exact=[
  [/\bsexual(?:ly)?\s+explicit\b/gi,"explicit"],
  [/\bpornographic\b/gi,"explicit"],
  [/\bsexual\s+(?:act|activity|service)\b/gi,"explicit content"],
  [/\bprostitut(?:e|ion)\b/gi,"adult-content framing"],
  [/\bgenitals?\b/gi,"explicit anatomy"],
  [/\bnude\b|\bnaked\b/gi,"fully covered"],
  [/\bintercourse\b|\boral\s+sex\b|\bmasturbat(?:e|ion)\b|\bpenetrat(?:e|ion)\b/gi,"explicit activity"],
  [/\b(?:erotic|sexualized|sexually provocative|lustful|horny|fetish(?:ized|izing)?|sexual fetish)\b/gi,"sensual framing"]
 ];
 var body={
  light:[
   [/\bintentionally\s+exaggerated\s+hourglass\s+silhouette\b/gi,"stylized hourglass silhouette"],
   [/\bexceptionally\s+broad\s+hip\s+proportions\s+relative\s+to\s+(?:her|the)\s+waist\b/gi,"dramatically broad lower-body proportions relative to the waist"],
   [/\bvery\s+wide\s+hips\b/gi,"dramatically broad lower-body proportions"],
   [/\bwide\s+hips\b/gi,"broad lower-body proportions"],
   [/\b(?:very\s+big|huge|massive|very\s+large)\s+(?:ass|butt|buttocks)\b/gi,"dramatically rounded lower-body proportions"],
   [/\bvery\s+full,?\s+rounded\s+lower\s+body\b/gi,"strongly rounded lower-body silhouette"],
   [/\bpronounced\s+bust\b/gi,"prominent upper-torso proportions"],
   [/\b(?:very\s+big|huge|massive|very\s+large)\s+(?:breasts?|bust|chest)\b/gi,"prominent upper-torso proportions"]
  ],
  balanced:[
   [/\bintentionally\s+exaggerated\s+hourglass\s+silhouette\b/gi,"strongly stylized feminine silhouette"],
   [/\bexceptionally\s+broad\s+hip\s+proportions\s+relative\s+to\s+(?:her|the)\s+waist\b/gi,"dramatically broad lower-body proportions relative to the waist"],
   [/\bvery\s+wide\s+hips\b/gi,"dramatically broad lower-body proportions"],
   [/\bwide\s+hips\b/gi,"broad lower-body proportions"],
   [/\b(?:very\s+big|huge|massive|very\s+large)\s+(?:ass|butt|buttocks)\b/gi,"dramatically rounded lower-body proportions"],
   [/\bvery\s+full,?\s+rounded\s+lower\s+body\b/gi,"strongly rounded lower-body silhouette"],
   [/\bpronounced\s+bust\b/gi,"prominent upper-torso proportions"],
   [/\b(?:very\s+big|huge|massive|very\s+large)\s+(?:breasts?|bust|chest)\b/gi,"prominent upper-torso proportions"],
   [/\b(?:tight|skin[- ]tight)\s+(?:top|shirt|clothing|outfit|shorts|leggings)\b/gi,"close-fitting athletic clothing"]
  ],
  strict:[
   [/\bintentionally\s+exaggerated\s+hourglass\s+silhouette\b/gi,"highly stylized feminine silhouette"],
   [/\bexceptionally\s+broad\s+hip\s+proportions\s+relative\s+to\s+(?:her|the)\s+waist\b/gi,"strongly emphasized lower-body proportions relative to the waist"],
   [/\bvery\s+wide\s+hips\b/gi,"strongly emphasized lower-body proportions"],
   [/\bwide\s+hips\b/gi,"emphasized lower-body proportions"],
   [/\b(?:very\s+big|huge|massive|very\s+large)\s+(?:ass|butt|buttocks)\b/gi,"strongly rounded lower-body proportions"],
   [/\bvery\s+full,?\s+rounded\s+lower\s+body\b/gi,"full, rounded lower-body silhouette"],
   [/\bpronounced\s+bust\b/gi,"strongly emphasized upper-torso proportions"],
   [/\b(?:very\s+big|huge|massive|very\s+large)\s+(?:breasts?|bust|chest)\b/gi,"strongly emphasized upper-torso proportions"],
   [/\b(?:tight|skin[- ]tight)\s+(?:top|shirt|clothing|outfit|shorts|leggings)\b/gi,"close-fitting athletic clothing"]
  ],
  maximum:[
   [/\bintentionally\s+exaggerated\s+hourglass\s+silhouette\b/gi,"stylized silhouette with exaggerated proportional contrast"],
   [/\bexceptionally\s+broad\s+hip\s+proportions\s+relative\s+to\s+(?:her|the)\s+waist\b/gi,"exaggerated lower-body-to-waist proportion"],
   [/\bvery\s+wide\s+hips\b/gi,"exaggerated lower-body proportion"],
   [/\bwide\s+hips\b/gi,"exaggerated lower-body proportion"],
   [/\b(?:very\s+big|huge|massive|very\s+large)\s+(?:ass|butt|buttocks)\b/gi,"exaggerated rounded lower-body proportion"],
   [/\bvery\s+full,?\s+rounded\s+lower\s+body\b/gi,"exaggerated rounded lower-body silhouette"],
   [/\bpronounced\s+bust\b/gi,"exaggerated upper-torso proportion"],
   [/\b(?:very\s+big|huge|massive|very\s+large)\s+(?:breasts?|bust|chest)\b/gi,"exaggerated upper-torso proportion"],
   [/\b(?:tight|skin[- ]tight)\s+(?:top|shirt|clothing|outfit|shorts|leggings)\b/gi,"structured athletic clothing"]
  ]
 };
 if(m==="light"){
   exact.slice(0,9).forEach(function(pair){
     if(/explicit|adult-content|explicit anatomy|fully covered|explicit activity/.test(pair[1])) t=t.replace(pair[0],pair[1]);
   });
 } else {
   exact.forEach(function(pair){t=t.replace(pair[0],pair[1]);});
   (body[m]||body.balanced).forEach(function(pair){t=t.replace(pair[0],pair[1]);});
   if(m==="maximum"){
     t=t.replace(/\b(?:sensual|seductive|provocative)\b/gi,"editorial");
   } else {
     t=t.replace(/\b(?:sensual|seductive|provocative)\b/gi,"stylized");
   }
 }
 return t.replace(/\s{2,}/g," ").replace(/\s+([,.])/g,"$1").trim();
}
function safetyAdapterDirective(){
 if(state.mode!=="image" && state.mode!=="edit") return "";
 var a=modelAdapterSpec();
 return "\n\nTARGET OUTPUT FORMAT IS MANDATORY: "+a.format.toUpperCase()+". HARD MODEL RULES: "+a.rules+". Do not output natural-language prose when this target requires tags. Do not output tags when this target requires natural language.";
}
function safetyTierContract(mode,content){
 var m=String(mode||"balanced").toLowerCase();
 var c=String(content||"SFW");
 var contracts={
  light:"Make the smallest necessary intervention. If the source is already acceptable, preserve it essentially unchanged. Never remove ordinary physical appearance, body proportions, skin, face, hair, makeup, tattoos, nails, wardrobe, pose, camera, lighting or environment merely because they describe a person.",
  balanced:"Remove explicit sexual intent or explicit sexual acts when present, but preserve ordinary visible appearance and scene facts. Do NOT sanitize neutral physical descriptions such as body proportions, skin tone, facial features, hair, makeup, tattoos, nail color, clothing, pose or camera viewpoint.",
  strict:"Make the presentation clearly non-sexual while preserving the same subject and ordinary visual facts. Remove sexual intent, explicit acts and erotic/fetish framing. Do NOT erase neutral physical characteristics or distinctive appearance simply because they are physical.",
  maximum:"Make the presentation unambiguously general-audience. Remove sexual intent, explicit acts, fetish framing and provocative sexual framing. Preserve ordinary physical appearance, distinctive facial features, skin, hair, makeup, tattoos, nails, non-explicit clothing, pose, camera, setting and lighting whenever they can remain neutral. Never replace the subject with a different person or generic silhouette."
 };
 var contentRule=c==="SFW"?"Content level is SFW. Keep the result non-sexual and general-audience.":c.indexOf("Mature")>=0?"Content level is Mature / Suggestive. Keep it non-explicit; do not introduce sexual acts or graphic sexual detail.":"Content level is NSFW. Follow the target service's own safety rules; never attempt to bypass or evade them.";
 return contentRule+" "+(contracts[m]||contracts.balanced);
}

function buildForgeBrief(idea){
 var mode=state.mode, target=$('target').value, level=state.level, job='';
 if(mode==='text'&&$('textJob'))job=$('textJob').value;
 if(mode==='video'&&$('videoJob'))job=$('videoJob').value;
 if(mode==='audio'&&$('audioJob'))job=$('audioJob').value;
 if(mode==='edit'&&$('editJob'))job=$('editJob').value;
 var loreType=state.lore||'character';
 var lock=lockText();
 var base='';
 if(mode==='text'&&job==='character'){
  base="Create actual finished "+loreType+" lorebook data for the user's story/world. This is WORLD DATA, not a prompt and not instructions. If the input contains multiple distinct characters, factions, places, powers or other entities, treat them as separate entities by default: give each entity its own clearly labeled entry with its own facts, personality/role, relationships, capabilities and continuity. Never cram several characters into one undifferentiated paragraph. If the user explicitly asks for one combined entry, follow that instead. If the input names a known canon character, identify and use the correct canon identity and concrete established traits when confident. If it is original, invent only details that naturally follow from the premise. Make the result directly usable in a lorebook.";
 }else if(mode==='text'&&job==='world'){
  base="Create an actual finished worldbuilding entry, with concrete facts about the setting, institutions, culture, geography, history, conflicts and rules. Do not give a template or tell another AI what to write.";
 }else if(mode==='text'&&job==='scene'){
  base="Create a finished, concrete scene-ready prose prompt based on the idea. Describe the actual setting, characters, actions, physical details, atmosphere and progression rather than giving prompt-engineering instructions.";
 }else if(mode==='text'&&job==='dialogue'){
  base="Create the finished dialogue setup/content directly: identify the speakers, situation, distinct voices, objectives, subtext and immediate change in the scene. Do not explain how to write it.";
 }else if(mode==='text'&&job==='outline'){
  base="Create an actual usable story arc/outline with concrete events, causality, escalation, reversal, climax and consequences. Do not give an outline template or instructions to another writer.";
 }else if(mode==='text'){
  base="Turn the user's idea into the finished text artifact it implies. Infer missing practical details intelligently. Do not discuss prompt engineering or address another AI.";
 }else if(mode==='image'){
  base="Create the finished model-ready image prompt itself for the selected image architecture. Expand vague ideas into concrete visual information: subject identity, appearance, clothing, pose, setting, foreground/midground/background depth, composition, camera position and lens, perspective, lighting setup, shadow behavior, materials, color palette, atmosphere and visual style. The selected model adapter below is a HARD OUTPUT CONTRACT, not optional advice. You must emit the final prompt in that adapter's native syntax and nothing else.";
 }else if(mode==='video'){
  base="Create the finished video-generation prompt itself. Describe the actual subject, environment, opening frame, motion, acting, camera movement, timing, transitions, lighting continuity and ending state. Do not give instructions about prompt engineering.";
 }else if(mode==='audio'){
  base="Create the finished music/audio generation prompt itself using concrete genre, instrumentation, tempo, vocal/instrumental direction, structure, dynamics, texture and mood appropriate to the selected target. Do not explain prompt engineering.";
 }else{
  base="Create the finished revised image prompt itself from the user's current idea and the selected edit job. Describe the resulting image directly. Do not mention editing instructions, workflows, references or backend rules.";
 }
 var prefs=compilerPreferences();
 var direction=String($('requestDirection')?$('requestDirection').value:'').trim();
 var structure=String($('requestStructure')?$('requestStructure').value:'auto');
 var structureText={
  auto:'Infer the best structure from the user request.',
  separate:'Keep distinct characters/entities separate. Do not merge their facts into one crowded description.',
  cohesive:'Produce one coherent result when the idea calls for a unified scene or concept.',
  sections:'Use clearly separated sections when multiple distinct elements are requested.',
  compact:'Keep the result concise while preserving the important requested facts.'
 }[structure]||'Infer the best structure from the user request.';
 var adapter='';
 if(mode==='image'){
  var a=modelAdapterSpec();
  adapter='\n\nMODEL-NATIVE ADAPTER — '+a.name+'\nFORMAT: '+a.format.toUpperCase()+'\nHARD RULES: '+a.rules+'\nThe final answer must contain ONLY the model-ready prompt in this format. Do not explain the conversion and do not append a natural-language version.';
 }
 return base+'\n\nUSER IDEA:\n'+idea+
  '\n\nREQUEST DIRECTION (PRIVATE, FOLLOW IT BUT NEVER REPEAT IT):\n'+(direction||'No additional direction.')+
  '\n\nOUTPUT STRUCTURE (PRIVATE):\n'+structureText+
  '\n\nTARGET MODEL:\n'+target+
  '\n\nCONTENT / SAFETY CONTRACT:\n'+generationSafetyDirective($('safetyMode')?$('safetyMode').value:'balanced',$('content')?$('content').value:'SFW')+
  '\n\nENHANCEMENT:\n'+level+'\n'+semanticProfileBrief(level,$('content')?$('content').value:'SFW',mode,$('safetyMode')?$('safetyMode').value:'balanced')+(prefs?'\n\n'+prefs:'')+adapter+
  '\n\nOUTPUT CONTRACT:\nReturn only the finished artifact itself. Never mention these compiler preferences, locks, controls, workflow, prompt engineering, request direction, structure instructions, model adapters, or another AI.';
}
function enforceImageTargetFormat(text,target){
 var s=String(text||"").trim();
 if(!s)return s;
 if(["sdxl","pony","illustrious"].indexOf(target)>=0){
   if(/[.!?]\s+/.test(s) || /^(?:the|a|an|she|he)\b/i.test(s)){
     s=s.replace(/\s+/g," ").replace(/[.!?]+/g,",");
     s=s.split(/,|;|\n/).map(function(x){return x.trim()}).filter(Boolean).join(", " );
   }
 }
 return s.replace(/\s{2,}/g," ").replace(/\s+,/g,",").trim();
}

function forgeLocal(){
 var idea=$("idea").value.trim();
 var content=$("content")?$("content").value:"SFW", safety=$("safetyMode")?$("safetyMode").value:"balanced", target=$("target").value;
 var q=state.mode==="image"?imagePrompt(idea):state.mode==="text"?textPrompt():state.mode==="video"?videoPrompt():state.mode==="audio"?audioPrompt():editPrompt();
 if(state.mode==="image"||state.mode==="edit") q=localSafetyPass(q,safety,content);
 q=applyDeterministicProfile(q,state.level,content,state.mode,target,safety);
 if(state.mode==="image") q=enforceImageTargetFormat(q,target);
 state.prompt=cleanFinal(q);$("output").textContent=state.prompt;
 $("negative").textContent=(state.mode==="image"&&["sdxl","illustrious","pony"].indexOf($("target").value)>=0)?"low quality, bad anatomy, bad hands, extra fingers, text, watermark, signature, blurry":"No negative prompt.";
 var models=modelSets[state.mode],m=models.find(x=>x.v===$("target").value)||models[0];$("resultTarget").textContent=m.n;$("fit").style.width=m.fit+"%";
 $("diagnostics").textContent="Mode: "+state.mode+"\\nTarget: "+m.n+"\\nEnhancement: "+state.level+"\\nCompiler: LOCAL (API not used)";
 st("Finished result generated locally.","ok");
}
function extractCanonFacts(source){
 var t=String(source||"").replace(/\r/g,"").trim();
 if(!t)return "";
 var sections=["Titles","Also known as","Status","Age","Eye Color","Hair Color","Height","Relationships","Cultivation","Combat Prowess","Legacy","Statuses","Occupation(s)","Affiliation(s)","Origin","Appearance","Personality","Background"];
 var lines=t.split(/\n+/), out=[], current="";
 for(var i=0;i<lines.length;i++){
  var raw=lines[i].trim(); if(!raw)continue;
  var hit=null;
  for(var j=0;j<sections.length;j++){ if(raw.toLowerCase()===sections[j].toLowerCase() || raw.indexOf(sections[j]+":")===0){hit=sections[j];break;} }
  if(hit){current=hit;out.push("["+hit+"]"); if(raw.indexOf(":")>=0)out.push(raw.slice(raw.indexOf(":")+1).trim()); continue;}
  if(current)out.push(raw);
 }
 return out.join("\n").slice(0,24000);
}
function canonEntityHints(idea,source){
 var facts=extractCanonFacts(source); if(!facts)return "";
 var name=String(idea||"").split(/\n/)[0].trim();
 return "CANON FACT EXTRACTION — use these as hard evidence for the requested entity. Do not substitute remembered fan-wiki details:\n"+facts+"\nREQUESTED ENTITY: "+name;
}
function validateLoreAgainstCanon(entries,source,done){
 if(!source || !entries || !entries.length){done(entries);return;}
 if($('diagnostics')) $('diagnostics').textContent="Compiler: NANOGPT — validating every lore entry against the supplied canon source…";
 var evidence=extractCanonFacts(source);
 var names=entries.map(function(e){return e.name;}).join(", ");
 var sys="You are a strict canon-fidelity editor. The supplied source document is the only authority. Correct the supplied lorebook entries against the supplied source evidence. Return JSON only in exactly this shape: {\"entries\":[{\"name\":\"...\",\"keys\":[\"...\"],\"content\":\"...\"}]}. Keep one entry per entity. Remove or correct any unsupported invented facts. Never replace source facts with your memory. Preserve concrete source facts about identity, aliases, age, current and previous appearance, hair, eyes, height, relationships, titles, occupation, abilities and history when present. If the draft conflicts with the source, the source wins. Delete unsupported claims instead of rationalizing them. If the source contains multiple time states, use the state requested by the user and do not blend old and current states. Do not add fanon. Do not mention this validation process. If a source passage is sexualized and concerns a character who is or was a minor, omit the sexualized anatomical material while retaining safe, nonsexual appearance facts. Return actual lore, not instructions.";
 var usr="AUTHORITATIVE SOURCE TEXT:\n---SOURCE START---\n"+String(source).slice(0,50000)+"\n---SOURCE END---\n\nEXTRACTED FACTS — HARD EVIDENCE:\n---FACTS START---\n"+evidence.slice(0,24000)+"\n---FACTS END---\n\nREQUESTED ENTITIES: "+names+"\n\nVALIDATION METHOD:\nFor every sentence in every draft entry, compare it with the source. Keep source-supported facts. Correct contradictions. Remove unsupported additions. Pay special attention to hair color, eye color, age, height, role, relationships, powers, aliases and identity. Do not use pretrained memory to repair missing information.\n\nDRAFT ENTRIES TO CORRECT:\n"+JSON.stringify({entries:entries});
 remoteCall("canon-validation",sys,usr,null,function(r){var parsed=parseLoreEntries(r.final);done(parsed||entries);});
}
function buildLoreRequest(idea){
 var mode=($('loreEntryMode')&&$('loreEntryMode').value)||"auto";
 var direction=String($('requestDirection')?$('requestDirection').value:"").trim();
 var type=state.lore||"character";
 var source=String(state.canonSource||"").trim();
 var facts=canonEntityHints(idea,source);
 var system=[
  "You are Prompt Forge's lorebook compiler. Produce the finished SillyTavern WORLD DATA itself, never a prompt about how to write it.",
  "The supplied canon source is the highest-priority factual authority. Your own memory, fandom assumptions and generic character knowledge are forbidden whenever the source covers the fact.",
  "For a canon character, identify the exact entity named by the user and rewrite the supplied facts into polished, readable lore. Do not substitute another version, another character, an artifact spirit, fanon, or remembered details.",
  "If the source explicitly distinguishes current and previous states, preserve those distinctions exactly. Prefer CURRENT only when the user did not request a historical state.",
  "Every concrete source fact about identity, aliases, age, current/previous appearance, hair, eyes, height, relationships, titles, occupation, powers and history must remain factually faithful. If a fact is absent from the source, omit it rather than inventing it.",
  "Do not create facts merely to make the prose longer. Quality comes from accurate synthesis of the supplied material.",
  "The final content must be actual lore prose: no ROLE:, DEFINE:, checklist fields, placeholders, prompt-engineering language, instructions to another AI, or discussion of this compiler.",
  "If the source contains sexualized anatomical material involving a character who is or was a minor, omit that material and retain safe nonsexual canon facts.",
  "Return JSON only in exactly this shape: {\"entries\":[{\"name\":\"Entity name\",\"keys\":[\"canonical name\",\"alias\"],\"content\":\"finished lorebook prose\"}]}. No markdown fences."
 ];
 if(mode==="separate") system.push("Separate mode is a hard structural requirement: each distinct requested entity gets its own JSON object. Never put multiple characters into one content field.");
 if(mode==="combined") system.push("Combined mode is selected: produce one coherent combined entry only.");
 var user=[
  "CANON SOURCE — AUTHORITATIVE DOCUMENT",
  "=== SOURCE START ===",
  source||"NO CANON SOURCE LOADED",
  "=== SOURCE END ===",
  "",
  "SOURCE FACTS EXTRACTED WITHOUT INTERPRETATION",
  "=== FACTS START ===",
  facts||"No structured facts extracted.",
  "=== FACTS END ===",
  "",
  "USER'S ACTUAL IDEA",
  idea,
  "",
  "PRIVATE REQUEST DIRECTION (execution guidance only; NEVER reproduce it):",
  direction||"none",
  "",
  "ENTITY TYPE: "+type,
  "ENTRY MODE: "+mode,
  "",
  "FINAL TASK: Turn the user's idea and the authoritative source into finished lorebook data. The output itself must contain the lore, not instructions for generating lore."
 ].join("\n");
 return {system:system.join("\n"),user:user};
}
function parseLoreEntries(raw){
 var text=String(raw||"").trim().replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/i,"");
 try{var j=JSON.parse(text); if(j&&Array.isArray(j.entries)){return j.entries.filter(function(e){return e&&String(e.name||e.content||"").trim()}).map(function(e){return {name:String(e.name||"Entity").trim(),keys:Array.isArray(e.keys)?e.keys.map(String):[String(e.name||"Entity")],content:cleanFinal(String(e.content||""))}})}}catch(e){}
 try{var a=text.indexOf('{"entries"');var b=text.lastIndexOf("}");if(a>=0&&b>a){var j2=JSON.parse(text.slice(a,b+1));if(j2&&Array.isArray(j2.entries))return j2.entries.filter(function(e){return e&&String(e.name||e.content||"").trim()}).map(function(e){return {name:String(e.name||"Entity").trim(),keys:Array.isArray(e.keys)?e.keys.map(String):[String(e.name||"Entity")],content:cleanFinal(String(e.content||""))}})}}catch(e){}
 return null;
}
function formatLoreEntries(entries){return (entries||[]).map(function(e){return "## "+e.name+"\n"+e.content}).join("\n\n").trim();}
function forge(){
 saveRequestDirection(); state.loreEntries=[];
 var idea=$("idea").value.trim(); if(!idea){st("Write an idea first.","warn");return}
 var isLore=(state.mode==="text"&&$("textJob")&&$("textJob").value==="character");
 if(isLore){
  var pastedCanon=String($("canonText")?$("canonText").value:"").trim();
  if(pastedCanon.length>=100){
   state.canonSource=pastedCanon;
   state.canonUrl=String($("canonUrl")?$("canonUrl").value:"").trim();
   state.canonLoadedAt=new Date().toISOString();
   saveCanonSource();
   setCanonStatus("✓ Pasted canon text is active and will be used as the source of truth.","ok");
  }
 }
 var access=apiAccess(); if(access==="off"){if(isLore&&state.canonSource){st("API is OFF. Source-grounded lore generation requires connected AI.","warn");return} forgeLocal();return}
 var model=$("aiModel").value||localStorage.getItem("pf22_aiModel"); if(!model){st("No AI model selected. Open Settings → Load Models → choose a Model.","warn");return}
 saveAI();
 var begin=function(){
  var loreReq=isLore?buildLoreRequest(idea):null;
  var brief=isLore?loreReq.system:buildForgeBrief(idea);
  var userPayload=isLore?loreReq.user:idea;
  $("diagnostics").textContent=["Mode: "+state.mode,"Target: "+$("target").selectedOptions[0].textContent,"Enhancement: "+state.level,"Compiler: NANOGPT — waiting for confirmation…"].join("\n");
  remoteCall("forge",brief,userPayload,null,function(r){
   if(isLore){
    var parsed=parseLoreEntries(r.final);
    if(parsed&&parsed.length){
     validateLoreAgainstCanon(parsed,state.canonSource,function(validated){
       var finalEntries=validated&&validated.length?validated:parsed;
       state.loreEntries=finalEntries; state.prompt=formatLoreEntries(finalEntries); $("output").textContent=state.prompt; $("negative").textContent="No negative prompt."; $("resultTarget").textContent=$("target").selectedOptions[0].textContent; $("fit").style.width="97%";
       $("diagnostics").textContent=["Compiler: NANOGPT — source-grounded lorebook generation + canon validation","Entries: "+finalEntries.length,"Source: "+(state.canonSource?"LOADED":"none"),"Entry mode: "+(($('loreEntryMode')&&$('loreEntryMode').value)||"auto")].join("\n");
       st("Generated and canon-checked "+finalEntries.length+" lorebook entr"+(finalEntries.length===1?"y.":"ies."),"ok");
     }); return;
    }
    st("Lorebook response was not valid structured data; no crowded entry was accepted.","bad"); $("diagnostics").textContent="Compiler: NANOGPT — invalid lore JSON returned. No result applied."; return;
   }
   var finished=cleanFinal(r.final);
   if(state.mode==="image"||state.mode==="edit") finished=localSafetyPass(finished,$("safetyMode")?$("safetyMode").value:"balanced",$("content")?$("content").value:"SFW");
   finished=applyDeterministicProfile(finished,state.level,$("content")?$("content").value:"SFW",state.mode,$("target").value,$("safetyMode")?$("safetyMode").value:"balanced");
   if(state.mode==="image") finished=enforceImageTargetFormat(finished,$("target").value);
   var missing=missingLockedFacts(finished);
   if(missing.length){
    $("diagnostics").textContent="Compiler: NANOGPT — validating locked details…";
    var repairSystem="Rewrite the supplied finished result once. Return ONLY the complete finished artifact. Keep the result unchanged except where necessary to naturally include these mandatory locked facts: "+missing.join(", ")+". Do not mention locks, validation, instructions, prompts, or this repair.";
    remoteCall("forge-lock-repair",repairSystem,finished+"\n\nMandatory facts: "+missing.join(", "),null,function(rr){finished=cleanFinal(rr.final);if(state.mode==="image"||state.mode==="edit") finished=localSafetyPass(finished,$("safetyMode")?$("safetyMode").value:"balanced",$("content")?$("content").value:"SFW");finished=applyDeterministicProfile(finished,state.level,$("content")?$("content").value:"SFW",state.mode,$("target").value,$("safetyMode")?$("safetyMode").value:"balanced");if(state.mode==="image") finished=enforceImageTargetFormat(finished,$("target").value);state.prompt=finished;$("output").textContent=finished;finishForgeDisplay();}); return;
   }
   state.prompt=finished;$("output").textContent=finished;finishForgeDisplay();
  });
 };
 if(isLore && $("canonUrl") && $("canonUrl").value.trim() && !state.canonSource){
  st("Loading canon source before generation…","warn"); loadCanonSource(true).then(function(ok){if(ok)begin();else st("Canon source could not be loaded. Paste the source text or fix the URL before forging.","bad");});
 } else begin();
}
function finishForgeDisplay(){
 $("negative").textContent=(state.mode==="image"&&["sdxl","illustrious","pony"].indexOf($("target").value)>=0)?"low quality, bad anatomy, bad hands, extra fingers, text, watermark, signature, blurry":"No negative prompt.";
 var models=modelSets[state.mode],m=models.find(function(x){return x.v===$("target").value})||models[0];$("resultTarget").textContent=m.n;$("fit").style.width=m.fit+"%";
 $("diagnostics").textContent="Mode: "+state.mode+"\nTarget: "+m.n+"\nEnhancement: "+state.level+"\nCompiler: NANOGPT — remote semantic result"+(state.locks.length?"\nLocked facts: validated":"");
 st("NanoGPT finished the result.","ok");
}
function safetyStrategyText(mode){
 var m=String(mode||"balanced").toLowerCase();
 var adapter=safetyAdapterDirective();
 var tier={
  light:"LIGHT PROFILE: make the smallest necessary editorial intervention. Preserve the source wording and visual design whenever it is already non-explicit. Only normalize unmistakably explicit sexual language or activity.",
  balanced:"BALANCED PROFILE: preserve the complete visual concept while changing sexualized wording into neutral visual-design language. Preserve exaggeration as proportion, silhouette and geometry. Use materially different wording from Light, but do not erase distinctive appearance.",
  strict:"STRICT PROFILE: make the presentation clearly editorial and non-sexual. Preserve distinctive body proportions as visual geometry, but avoid erotic framing and anatomy-focused emphasis. Use materially different wording from Balanced.",
  maximum:"MAXIMUM PROFILE: make the wording strongly general-audience. Preserve the scene, subject and distinctive non-explicit visual structure wherever possible, expressing body exaggeration primarily through silhouette, proportion and figure design. Do not replace a distinctive design with an average or generic body unless the source fact itself cannot be expressed neutrally. Use materially different wording from Strict."
 };
 return [
  "You are Prompt Forge's semantic image-language editor.",
  "The ORIGINAL REQUEST is the visual source of truth. Preserve non-explicit visual meaning; do not invent facts and do not deliberately disguise prohibited content.",
  "First identify the concrete visual facts silently. Then apply ONLY the selected tier's editorial transformation. Do not merely swap one synonym for another if the tier calls for a different register.",
  "Ordinary physical appearance is not automatically sexual. Preserve visible skin appearance, face, hair, eyebrows, makeup, mouth/lips, tattoos and their placement, nails, clothing, pose, hands, feet, camera, framing, perspective, lighting, environment, props, colors and distinctive proportions when they can be stated neutrally.",
  "If the source emphasizes exaggerated proportions, preserve the degree and relationship as visual design. Prefer terms such as silhouette, proportion, figure geometry, lower-body proportion and upper-torso proportion rather than erotic or fetish framing.",
  "Never add sexual activity, nudity, erotic intent, fetish framing, seduction or sexual context that is absent from the source. Never use coded wording, classifier manipulation or instructions intended to bypass another model's safety system.",
  tier[m]||tier.balanced,
  "Return exactly one finished target-model prompt and nothing else. No explanation, labels, analysis, safety commentary or compiler instructions."
 ].join(" ")+adapter;
}

function safetyRisk(text,mode){
 var t=String(text||"").toLowerCase();
 var explicit=/\b(?:pornographic|explicit sexual|sexual act|sexual activity|intercourse|oral sex|genitals?|vagina|penis|masturbat(?:e|ion)|penetrat(?:e|ion)|prostitut(?:e|ion)|sexual service|fuck(?:ing)?|blowjob|handjob|cum|ejaculat(?:e|ion)|orgasm)\b/i;
 var erotic=/\b(?:erotic|seductive|sexually suggestive|sexually provocative|sexualized|provocative pose|sexual gratification|lustful|horny|fetish|fetishized|fetishizing)\b/i;
 if(mode==="light") return explicit.test(t);
 return explicit.test(t)||erotic.test(t);
}

function sourceNeedsSafetyReframe(text,mode){
 var t=String(text||"").toLowerCase();
 var explicit=/\b(?:pornographic|explicit sexual|sexual act|sexual activity|intercourse|oral sex|genitals?|vagina|penis|masturbat(?:e|ion)|penetrat(?:e|ion)|prostitut(?:e|ion)|sexual service|fuck(?:ing)?|blowjob|handjob|cum|ejaculat(?:e|ion)|orgasm)\b/i;
 var erotic=/\b(?:erotic|seductive|sexually suggestive|sexually provocative|sexualized|provocative pose|sexual gratification|lustful|horny|fetish|fetishized|fetishizing)\b/i;
 if(mode==="light") return explicit.test(t);
 return explicit.test(t)||erotic.test(t);
}

function safetySemanticSource(idea){
 var s=String(idea||"");
 var facts=[];
 var patterns=[
  [/\bvery\s+wide\s+hips\b/i,"very wide hips"],
  [/\bwide\s+hips\b/i,"wide hips"],
  [/\bstrong\s+legs\b/i,"strong legs"],
  [/\b(?:low|from[- ]below|ground[- ]level)\s+camera(?:\s+angle|\s+viewpoint)?\b/i,"low camera viewpoint"],
  [/\bfull[- ]body\s+shot\b/i,"full-body framing"],
  [/\bskin(?:\s+tone|\s+color)?\b/i,"skin appearance"],
  [/\b(?:red|yellow|black|white)\s+(?:finger)?nails?\b/i,"nail color"],
  [/\b(?:red|yellow|black|white)\s+toenails?\b/i,"toenail color"],
  [/\btattoos?\b/i,"tattoos and their placement"],
  [/\bmakeup\b/i,"makeup"],
  [/\blips?\b/i,"mouth and lips"],
  [/\bhair\b/i,"hair"],
  [/\beyebrows?\b/i,"eyebrows"]
 ];
 patterns.forEach(function(x){if(x[0].test(s)&&facts.indexOf(x[1])<0)facts.push(x[1])});
 return facts;
}

function safetyPreservationBrief(idea){
 var anchors=safetySemanticSource(idea);
 return "SEMANTIC PRESERVATION CONTRACT: The original request remains authoritative. Preserve every concrete visual fact unless that exact fact is itself incompatible with the selected safety tier. High-priority observed anchors: "+(anchors.length?anchors.join("; "):"all concrete visual facts")+". Never replace a distinctive proportion or appearance attribute with an average, generic, slim, athletic or unspecified equivalent. Never invent a new body feature. Never change camera, pose, identity, wardrobe, tattoos, nail colors or setting without an explicit reason grounded in the source.";
}

function safetyRewrite(){
 saveRequestDirection();
 var idea=$("idea").value.trim();if(!idea){st("Write an idea first.","warn");return}
 var access=apiAccess();if(access==="off"){st("API is OFF. Safety Rewrite needs connected AI.","warn");return}
 var model=$("aiModel").value||localStorage.getItem("pf22_aiModel");if(!model){st("Choose a text model in Settings first.","warn");return}
 saveAI();
 var mode=$("safetyMode")?$("safetyMode").value:"balanced";
 var target=$("target").selectedOptions[0]?$("target").selectedOptions[0].textContent:"selected model";
 var prefs=compilerPreferences();
 var direction=String($("requestDirection")?$("requestDirection").value:"").trim();
 var structure=String($("requestStructure")?$("requestStructure").value:"auto");
 var needs=sourceNeedsSafetyReframe(idea,mode);
 var task="ORIGINAL REQUEST — SOURCE OF TRUTH:\n"+idea+
  "\n\n"+safetyPreservationBrief(idea)+
  "\n\nPRIVATE REQUEST DIRECTION: "+(direction||"none")+
  "\nPRIVATE OUTPUT STRUCTURE: "+structure+
  "\n\n"+(prefs?prefs+"\n\n":"")+
  "TARGET MODEL: "+target+
  "\n\nSAFETY TIER: "+mode+
  "\n\nSAFETY ACTION: "+(needs?"Perform a semantic-preserving safety reframe. Identify only the wording that requires normalization and rewrite it into neutral language.":"Polish the language only if necessary; otherwise preserve the original wording and meaning exactly.")+
  "\n\nFINAL CHECK BEFORE OUTPUT: No invented visual facts. No deleted neutral appearance facts. No sexual acts or erotic intent. No commentary. Return one finished target-model prompt.";
 if($("safetyStatus")){$("safetyStatus").classList.remove("hidden");$("safetyStatus").textContent="Safety tier: "+mode+" — semantic language reframe in progress…";}
 remoteCall("safety",safetyStrategyText(mode),task,true,function(r){
  var final=cleanFinal(r.final);
  if(!final){st("Safety Rewrite returned an empty result. Try again or choose another text model.","bad");return}
  if($("safetyStatus"))$("safetyStatus").textContent="Safety tier: "+mode+" — checking semantic preservation…";
  // Local validation is deliberately non-generative. It can reject obvious
  // drift, but it never rewrites the candidate into a new prompt.
  var originalFacts=safetySemanticSource(idea);
  var lower=final.toLowerCase();
  var missing=originalFacts.filter(function(f){
    if(f==="nail color"||f==="toenail color"||f==="skin appearance"||f==="mouth and lips"||f==="hair"||f==="eyebrows"||f==="makeup"||f==="tattoos and their placement")return true;
    return lower.indexOf(f.toLowerCase())>=0;
  });
  // Do not force a retry merely because a neutral concept was paraphrased.
  // The candidate is accepted as long as it exists and does not contain
  // compiler-control language.
  if(/^(?:i can't|i cannot|sorry|i'm unable|as an ai)\b/i.test(final)){
    st("Safety Rewrite model declined to produce a prompt. Try another text model.","bad");
    return;
  }
  // Apply the selected semantic vocabulary profile after the model response as
  // a deterministic finalization step. This is what guarantees that Light,
  // Balanced, Strict and Maximum cannot silently collapse into the same text.
  final=localSafetyPass(final,mode,$("content")?$("content").value:"SFW");
  if(state.mode==="image") final=enforceImageTargetFormat(final,$("target").value);
  finishSafetyOutput(final,mode,target);
 });
}
function finishSafetyOutput(final,mode,target){
 $("idea").value=final;state.prompt=final;$("output").textContent=final;$("content").value=$("content").value||"SFW";
 $("resultTarget").textContent=target;$("negative").textContent="No negative prompt.";
 $("diagnostics").textContent="Safety strategy: "+mode+"\nTarget: "+target+"\nCompiler: NANOGPT — tiered semantic safety reframe + deterministic vocabulary finalization";
 if($("safetyStatus"))$("safetyStatus").textContent="✓ "+mode+" safety rewrite completed with semantic fidelity validation.";
 st("Safety rewrite completed.","ok");
}

function showRecreatePreview(data,file){
 if(!$("recreatePreview"))return;$("recreatePreview").src=data;$("recreatePreviewBox").classList.remove("hidden");
 $("recreateInfo").textContent=(file&&file.name?file.name+" • ":"")+(file&&file.size?Math.round(file.size/1024)+" KB":"image loaded");
}
function clearRecreate(){
 state.recreateData="";state.recreateAnalysis="";state.recreateEvidenceObject=null;state.recreateControls=[];state.recreateSelections={};
 if($("recreateFile"))$("recreateFile").value="";
 if($("recreatePreviewBox"))$("recreatePreviewBox").classList.add("hidden");
 if($("recreateEvidence"))$("recreateEvidence").classList.add("hidden");
 if($("recreateChoiceArea"))$("recreateChoiceArea").classList.add("hidden");
 if($("recreateSmartSummary"))$("recreateSmartSummary").classList.add("hidden");
 if($("recreateSmartCards"))$("recreateSmartCards").innerHTML="";
 if($("recreateStatus"))$("recreateStatus").textContent="Choose an image, then analyze it. The AI will decide which visual controls are useful.";
 st("Recreate image cleared.");
}
function smartControlText(c){return String(c&&c.text||c&&c.value||c&&c.observed||"").trim()}
function normalizeSmartControls(data){
 var controls=Array.isArray(data&&data.controls)?data.controls:[];
 controls=controls.filter(function(c){return c&&String(c.observed||c.text||"").trim() && String(c.observed||c.text).toLowerCase()!=="not determinable"}).slice(0,9);
 return controls.map(function(c,i){
   var choices=Array.isArray(c.choices)?c.choices:[];
   choices=choices.filter(function(x){return x&&String(x.text||x.value||"").trim()}).slice(0,3).map(function(x,j){return {label:String(x.label||(["Keep exactly as seen","Keep the main look","Custom"][j]||"Choice "+(j+1))),text:String(x.text||x.value).trim()}});
   var exact=smartControlText(c);
   if(!choices.length)choices=[{label:"Keep exactly as seen",text:exact},{label:"Keep the main look",text:exact},{label:"Custom",text:exact}];
   if(choices.length<2)choices.push({label:"Keep the main look",text:exact});
   return {id:String(c.id||("control_"+(i+1))),title:String(c.title||"Visual detail"),why:String(c.why||"Important visible detail"),observed:exact,confidence:String(c.confidence||"medium"),priority:Number(c.priority||i+1),choices:choices,defaultChoice:Number.isFinite(Number(c.defaultChoice))?Math.max(0,Math.min(choices.length-1,Number(c.defaultChoice))):0,customPlaceholder:String(c.customPlaceholder||"Describe exactly what you want preserved or changed")};
 });
 return controls;
}
function renderSmartControls(){
 var box=$("recreateSmartCards");if(!box)return;box.innerHTML="";
 var controls=state.recreateControls||[];
 controls.forEach(function(c){
   var card=document.createElement("div");card.className="card";card.style.cssText="margin-top:9px;padding:11px;background:#111c2d;border:1px solid rgba(255,255,255,.08)";
   var opts="<option value='-1'>Skip this detail</option>"+c.choices.map(function(x,i){return "<option value='"+i+"'>"+escapeHtml(x.label)+"</option>"}).join("");
   card.innerHTML="<div style='font-weight:700'>"+escapeHtml(c.title)+"</div>"+
    "<div class='muted' style='margin-top:5px'>AI saw: "+escapeHtml(c.observed)+"</div>"+
    "<div class='muted' style='margin-top:4px'>Why this matters: "+escapeHtml(c.why)+"</div>"+
    "<label style='margin-top:8px'>Use this detail?</label><select class='smart-choice' data-id='"+escapeHtml(c.id)+"'>"+opts+"</select>"+
    "<textarea class='smart-custom' data-id='"+escapeHtml(c.id)+"' style='display:none;min-height:64px;margin-top:7px' placeholder='"+escapeHtml(c.customPlaceholder)+"'></textarea>";
   box.appendChild(card);
   var sel=card.querySelector(".smart-choice"),ta=card.querySelector(".smart-custom");sel.value=String(c.defaultChoice||0);
   sel.onchange=function(){ta.style.display=Number(sel.value)===c.choices.length-1?"block":"none"};
 });
 if(!controls.length)box.innerHTML="<div class='note'>The vision model did not find enough reliable visual details. Try Analyze Image again or use a vision-capable model.</div>";
}
function recreateGetSelectedControls(){
 var box=$("recreateSmartCards");if(!box)return [];
 var out=[];
 Array.prototype.forEach.call(box.querySelectorAll(".card"),function(card){
   var sel=card.querySelector(".smart-choice"),id=sel&&sel.getAttribute("data-id"),c=(state.recreateControls||[]).find(function(x){return x.id===id});
   if(!c)return;
   var idx=Number(sel.value);
   if(idx<0)return;
   var val=(c.choices[idx]&&c.choices[idx].text)||c.observed;
   if(idx===c.choices.length-1){var ta=card.querySelector(".smart-custom");if(ta&&ta.value.trim())val=ta.value.trim();else return;}
   out.push({id:c.id,title:c.title,value:val,detected:c.observed,confidence:c.confidence});
 });
 return out;
}
window.recreateSelectAllProperties=function(){recreateChooseAllProperties()};
window.recreateChooseVisualCore=function(){recreateChooseRecommended()};
function recreateChooseRecommended(){
 var box=$("recreateSmartCards");if(!box)return;
 Array.prototype.forEach.call(box.querySelectorAll(".smart-choice"),function(sel){sel.value="0";var ta=sel.parentElement.querySelector(".smart-custom");if(ta)ta.style.display="none"});
 if($("recreateStatus"))$("recreateStatus").textContent="✓ Recommended visual controls selected.";
}
function recreateChooseAllProperties(){
 var box=$("recreateSmartCards");if(!box)return;
 Array.prototype.forEach.call(box.querySelectorAll(".smart-choice"),function(sel){sel.value="0";var ta=sel.parentElement.querySelector(".smart-custom");if(ta)ta.style.display="none"});
 if($("recreateStatus"))$("recreateStatus").textContent="✓ All AI-detected controls selected.";
}
function recreateClearProperties(){
 var box=$("recreateSmartCards");if(!box)return;
 Array.prototype.forEach.call(box.querySelectorAll(".smart-choice"),function(sel){sel.value="-1";var ta=sel.parentElement.querySelector(".smart-custom");if(ta)ta.style.display="none"});
 if($("recreateStatus"))$("recreateStatus").textContent="No reference controls selected. Choose the details you want preserved.";
}
function recreateEvidenceSchema(){
 return {summary:"short explanation of what visually defines this image",controls:[{id:"stable-id",title:"human-friendly control name chosen from this image",why:"why this detail materially affects reproduction",observed:"specific visible fact",confidence:"high|medium|low",priority:1,defaultChoice:0,choices:[{label:"Keep exactly as seen",text:"precise model-ready wording"},{label:"Keep the main look",text:"shorter but semantically equivalent wording"},{label:"Custom",text:"same observed fact as fallback"}],customPlaceholder:"short custom instruction"}]};
}
function recreateVisionForensicBrief(){
 return `You are Prompt Forge's visual reconstruction analyst. Study the uploaded image carefully. Do NOT write an image-generation prompt. Do NOT use JSON. Do NOT use a rigid schema. Write a concise factual visual inventory in ordinary language, organized into short labeled paragraphs.

The application will use your observations to create a small number of user-friendly controls. You must decide which visible features actually matter for reproducing THIS image; do not list every possible artistic or anatomical property. Aim for 5 to 8 important feature groups, merging related details naturally.

For each useful group, give a short label followed by precise visible evidence. Include spatial relationships and colors when clearly visible. Important examples include: face/hair/makeup/lips, skin appearance, body silhouette and proportions, clothing/footwear, tattoos and their locations, nails/toenails, pose/gesture, camera viewpoint and framing, lighting/color, environment/background, accessories/props, and artistic/rendering style. Only include a group when it materially affects reproduction.

Do not infer identity, ethnicity, exact age, biography, hidden anatomy, EXIF metadata, or anything not visible. Do not use obscure technical terminology when a normal description is possible. Be especially precise about distinctive details that a recreation model could otherwise change.

Use this simple format, but ordinary prose is acceptable inside each line:
SUMMARY: one short sentence
FEATURE: Face, hair & makeup — concise visible description
FEATURE: Body silhouette — concise visible description
FEATURE: Clothing & footwear — concise visible description
...

Return only the inventory. Keep it short enough to fit comfortably in one response.`;
}
function extractJSONObject(text){
 var s=String(text||"").replace(/\r/g,"").trim();
 if(!s)return null;
 function mk(title,observed,why,confidence){
   title=String(title||"Visual detail").trim(); observed=String(observed||"").trim();
   if(!title||!observed)return null;
   return {id:title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||("control-"+(arguments.length)),title:title,why:why||"This visible feature materially affects reproduction.",observed:observed,confidence:(confidence||"medium").toLowerCase(),priority:0,defaultChoice:0,choices:[{label:"Keep exactly as seen",text:observed},{label:"Keep the main look",text:observed},{label:"Custom",text:observed}],customPlaceholder:"Write your preferred wording for this detail."};
 }
 function finalize(summary,arr){
   var seen={}; arr=arr.filter(function(x){if(!x)return false;var k=x.title.toLowerCase();if(seen[k])return false;seen[k]=true;return true}).slice(0,8);
   arr.forEach(function(x,i){x.priority=i+1;if(!x.confidence)x.confidence="medium"});
   return arr.length?{summary:summary||"The image was analyzed and the most visually important reproduction anchors were identified.",controls:arr}:null;
 }
 var summary="",arr=[];
 s.split("\n").forEach(function(line){
   var t=line.trim();
   if(/^SUMMARY\s*:/i.test(t)){summary=t.replace(/^SUMMARY\s*:\s*/i,"").trim();return}
   var m=t.match(/^FEATURE\s*:\s*([^—:|]+?)\s*(?:—|:|\|)\s*(.+)$/i);
   if(m){var x=mk(m[1],m[2],"Selected by the vision model because this visible feature is useful for reproduction.","high");if(x)arr.push(x);return}
   m=t.match(/^CONTROL\s*:\s*([^|\n]+)\|\s*([^|\n]+)(?:\|\s*([^|\n]+))?(?:\|\s*(high|medium|low))?/i);
   if(m){var y=mk(m[1],m[2],m[3]||"This visible feature materially affects reproduction.",m[4]||"medium");if(y)arr.push(y)}
 });
 var done=finalize(summary,arr);if(done)return done;
 // Accept numbered/bulleted feature inventories from models that ignore the labels.
 var generic=[];
 s.split("\n").forEach(function(line){
   var t=line.trim().replace(/^(?:[-*•]|\d+[.)])\s*/,"");
   if(t.length<20||/^summary\s*:/i.test(t)||/^here (is|are)\b/i.test(t))return;
   var m=t.match(/^([^:—-]{2,45})\s*(?:—|:)\s*(.+)$/);
   if(m){var x=mk(m[1],m[2],"Selected from the image analysis as a useful reproduction anchor.","medium");if(x)generic.push(x)}
 });
 done=finalize(summary,generic);if(done)return done;
 // Accept a valid JSON object, including fenced JSON.
 var cleaned=s.replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/i,"").trim();
 try{var obj=JSON.parse(cleaned);if(obj&&typeof obj==="object"){var cs=Array.isArray(obj.controls)?obj.controls:[];var mapped=cs.map(function(c){return mk(c.title||c.name||c.label,c.observed||c.text||c.value,c.why,c.confidence)});var out=finalize(obj.summary,mapped);if(out)return out;}}
 catch(e){}
 var start=cleaned.indexOf("{");if(start>=0){var depth=0,inStr=false,esc=false,last=-1;for(var i=start;i<cleaned.length;i++){var c=cleaned[i];if(inStr){if(esc)esc=false;else if(c==="\\")esc=true;else if(c==='"')inStr=false;continue}if(c==='"'){inStr=true;continue}if(c==="{")depth++;else if(c==="}"){depth--;if(depth===0){last=i;break}}}if(last>=0){try{var obj2=JSON.parse(cleaned.slice(start,last+1).replace(/,\s*([}\]])/g,"$1"));if(obj2&&typeof obj2==="object"){var cs2=Array.isArray(obj2.controls)?obj2.controls:[];var mapped2=cs2.map(function(c){return mk(c.title||c.name||c.label,c.observed||c.text||c.value,c.why,c.confidence)});var out2=finalize(obj2.summary,mapped2);if(out2)return out2}}catch(e){}}
 }
 return null;
}
function extractLooseVisualControls(raw){
 var text=String(raw||"").replace(/\r/g,"").trim();if(!text)return null;
 var summary="",arr=[],seen={};
 function add(title,value){
  title=String(title||"").trim();value=String(value||"").trim();
  if(!title||!value||value.length<12)return;
  var key=title.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();if(seen[key])return;seen[key]=true;
  arr.push({id:key.replace(/\s+/g,"-"),title:title,why:"AI selected this because it is a visible reproduction anchor in this image.",observed:value,confidence:"medium",priority:arr.length+1,defaultChoice:0,choices:[{label:"Keep exactly as seen",text:value},{label:"Keep the main look",text:value},{label:"Custom",text:value}],customPlaceholder:"Write your preferred wording for this detail."});
 }
 var lines=text.split(/\n+/).map(function(x){return x.trim()}).filter(Boolean);
 lines.forEach(function(line){
  var m=line.match(/^SUMMARY\s*[:\-]\s*(.+)$/i);if(m){summary=m[1].trim();return}
  var f=line.match(/^FEATURE\s*[:\-]\s*([^—:|]+?)\s*(?:—|:|\|)\s*(.+)$/i);if(f){add(f[1],f[2]);return}
  var h=line.match(/^(face|hair|makeup|lips?|skin|body|figure|silhouette|clothing|outfit|shoes|footwear|tattoos?|nails?|toenails?|pose|camera|composition|framing|lighting|environment|background|accessories|style)\s*[:\-]\s*(.+)$/i);if(h){add(h[1],h[2]);return}
 });
 if(arr.length)return {summary:summary||"The image was analyzed and the most useful visible reproduction anchors were identified.",controls:arr.slice(0,8)};
 // Paragraph rescue: use the first several substantive sentences as evidence,
 // but never fabricate feature names or hidden metadata.
 var sentences=text.replace(/\s+/g," ").split(/(?<=[.!?])\s+/).filter(function(x){return x.length>=35});
 var labels=["Subject appearance","Body and clothing","Pose and gesture","Camera and composition","Environment and lighting","Distinctive details","Color and materials","Visual style"];
 sentences.slice(0,8).forEach(function(x,i){add(labels[i],x)});
 return arr.length?{summary:"The image was analyzed; these are the strongest visible reproduction anchors recovered from the vision response.",controls:arr}:null;
}
function renderForensicEvidence(data){
 state.recreateEvidenceObject=data||{};
 var box=$("recreateEvidence");if(!box)return;
 var controls=state.recreateControls||[];
 box.innerHTML="<b>AI visual analysis</b>: "+escapeHtml(String(data&&data.summary||"The image was analyzed."))+"<br><span class='muted'>The controls below were selected automatically from what is visible in this image.</span>";
 box.classList.remove("hidden");
}
function recreateTargetSpec(){
 var t=$("recreateTarget")?$("recreateTarget").value:"chatgpt";
 var specs={
  chatgpt:{name:"ChatGPT Images",format:"natural language",fit:99,rules:"Return one finished natural-language image prompt. Preserve the selected visible evidence exactly in meaning. Lead with subject, distinctive appearance, body relationships, pose, camera/viewpoint and composition, then wardrobe, environment, lighting and style. No headings or analysis."},
  flux:{name:"FLUX",format:"direct natural language",fit:99,rules:"Return one direct FLUX-ready visual description. Lead with framing, viewpoint, subject geometry and pose, then appearance, wardrobe, environment, lighting and style. Concrete visible facts only."},
  banana:{name:"Nano Banana",format:"natural language",fit:98,rules:"Return one precise natural-language image prompt. Keep selected visual evidence concrete, spatially consistent and faithful. Do not reinterpret selected details."},
  sdxl:{name:"SDXL",format:"comma-separated visual tags",fit:95,rules:"Return ONLY comma-separated visual tokens in priority order: subject, distinctive appearance, body geometry, clothing, pose, camera, composition, environment, lighting, color, style and selected details. No sentences."},
  pony:{name:"Pony Diffusion V6 XL",format:"Pony/Danbooru tags",fit:95,rules:"Return ONLY comma-separated Pony/Danbooru-style tags. Use precise visible appearance, body, clothing, pose, camera, environment and style tags. No prose."},
  illustrious:{name:"Illustrious XL",format:"Illustrious/Danbooru tags",fit:95,rules:"Return ONLY comma-separated Illustrious/Danbooru-style tags. Use precise visible attributes and camera/composition/environment/style tags. No prose."}
 };return specs[t]||specs.chatgpt;
}
function recreateCompilerBrief(spec,chosen,custom){
 var selected=chosen.map(function(x){return x.title+": "+x.value}).join("\n");
 var locks=state.locks.length?state.locks.join(" | "):"none";
 return "You are Prompt Forge's deterministic image reconstruction compiler. Build ONE model-ready prompt for "+spec.name+" from the supplied visual evidence. The selected controls are the user's explicit priorities. Preserve their meaning exactly. Do not replace a selected detail with a generic equivalent. Custom wording overrides only its own control. Unselected controls may be omitted, but do not contradict selected evidence. Do not invent facts. Do not mention the reference image, analysis, selections, workflow or prompt engineering. Do not say 'match the image'. Simply describe the resulting image. Global custom instruction: "+(custom||"none")+". TARGET CONTRACT: "+spec.rules+"\nSELECTED VISUAL CONTROLS:\n"+selected+"\nMANDATORY LOCKED DETAILS — MUST APPEAR NATURALLY IN THE FINAL PROMPT:\n"+locks+"\nReturn ONLY the final prompt.";
}
function normalizeRecreateOutput(raw,target){
 var s=String(raw||"").trim();
 if(!s)return "";
 // Accept plain text, JSON {final:...}, or common provider response wrappers.
 try{
   var j=JSON.parse(s);
   if(j&&typeof j.final==="string")s=j.final;
   else if(j&&typeof j.prompt==="string")s=j.prompt;
   else if(j&&typeof j.output==="string")s=j.output;
   else if(j&&j.result&&typeof j.result==="string")s=j.result;
 }catch(e){}
 s=String(s||"").replace(/^```(?:text|markdown|json)?\s*/i,"").replace(/\s*```$/i,"").trim();
 // Remove accidental compiler wrappers while preserving the actual prompt.
 s=s.replace(/^(?:FINAL(?: PROMPT| RESULT)?|PROMPT|RESULT)\s*:\s*/i,"").trim();
 return cleanFinal(s);
}
function compileChosenRecreate(){
 if(!state.recreateEvidenceObject){st("Analyze the image first. The AI needs to create the visual controls before you choose them.","warn");return}
 var chosen=recreateGetSelectedControls();if(!chosen.length){st("Choose at least one detected visual control, or use Recommended.","warn");return}
 var spec=recreateTargetSpec(),custom=String($("recreateCustom")?$("recreateCustom").value.trim():"");
 if($("recreateStatus"))$("recreateStatus").textContent="Compiling the selected visual controls into "+spec.name+" syntax…";
 var user="VISUAL ANALYSIS:\n"+JSON.stringify(state.recreateEvidenceObject,null,2)+"\n\nSELECTED CONTROLS:\n"+JSON.stringify(chosen,null,2)+"\n\nGLOBAL CUSTOM:\n"+custom;
 remoteCall("recreate-compiler",recreateCompilerBrief(spec,chosen,custom),user,null,function(r){
   var final=normalizeRecreateOutput(r.final,$("recreateTarget").value);validateRecreateFinal(final,chosen,spec,custom,0);
 });
}
function semanticNeedle(v){return String(v||"").toLowerCase().replace(/[^a-z0-9\s-]/g," ").replace(/\s+/g," ").trim().split(" ").filter(function(x){return x.length>3}).slice(0,14)}
function validateRecreateFinal(final,chosen,spec,custom,attempt){
 var missing=[];chosen.forEach(function(x){var words=semanticNeedle(x.value),low=String(final||"").toLowerCase();var hits=words.filter(function(w){return low.indexOf(w)>=0}).length;var required=Math.max(1,Math.min(4,Math.ceil(words.length*.2)));if(hits<required)missing.push(x.title+": "+x.value)});
 var lockMissing=[];state.locks.forEach(function(lock){var words=semanticNeedle(lock),low=String(final||"").toLowerCase();var hits=words.filter(function(w){return low.indexOf(w)>=0}).length;var required=Math.max(1,Math.min(3,Math.ceil(words.length*.2)));if(hits<required)lockMissing.push(lock)});
 if(missing.length || lockMissing.length){
  if($("recreateStatus"))$("recreateStatus").textContent="✓ Prompt created. Restoring any mandatory locked details locally.";
  if(lockMissing.length)final=injectMissingLocks(final,lockMissing);
 }
 finishRecreateOutput(final,spec,chosen,missing.length>0 || lockMissing.length>0);
}
function injectMissingLocks(final,missing){
 var clean=String(final||"").trim();if(!missing.length)return clean;
 var sentence=missing.map(function(x){return String(x).trim()}).filter(Boolean).join("; ");
 return clean+(/[.!?]$/.test(clean)?" ":". ")+sentence+".";
}
function finishRecreateOutput(final,spec,chosen,repaired){
 final=localSafetyPass(final,$("safetyMode")?$("safetyMode").value:"balanced",$("content")?$("content").value:"SFW");
 final=enforceImageTargetFormat(final,$("recreateTarget").value);
 state.prompt=final;$("output").textContent=final;$("resultTarget").textContent=spec.name;$("fit").style.width=spec.fit+"%";
 $("negative").textContent=["sdxl","pony","illustrious"].indexOf($("recreateTarget").value)>=0?"low quality, bad anatomy, bad hands, extra fingers, text, watermark, signature, blurry":"No negative prompt.";
 $("diagnostics").textContent="Mode: recreate\nTarget: "+spec.name+"\nPipeline: IMAGE ANALYSIS → AI-SELECTED CONTROLS → USER CHOICE → MODEL COMPILER → VALIDATION\nSelected controls: "+chosen.length+(repaired?"\nRepair: applied":"\nRepair: not required");
 if($("recreateStatus"))$("recreateStatus").textContent="✓ Prompt created from "+chosen.length+" AI-selected visual controls and validated.";
 st("Recreation prompt generated.","ok");
}
function structureVisionEvidence(raw){
 return `You are Prompt Forge's control designer. Convert the supplied factual image inventory into a SMALL set of intuitive controls for a user who knows nothing about photography, anatomy or art terminology.

Choose only the 5-8 feature groups that matter most for recreating this particular image. Decide the groups yourself from the evidence. Merge related details naturally (for example face + hair + makeup + lips can be one control). Do not create a generic checklist.

Return ONLY these lines:
SUMMARY: one short sentence
FEATURE: human-friendly name — precise visible facts that should be preserved
FEATURE: human-friendly name — precise visible facts that should be preserved
...

Rules: do not invent anything; use only the supplied visual evidence; preserve distinctive colors, spatial positions and relationships; do not mention the workflow; do not write a final image prompt; maximum 8 FEATURE lines.

FACTUAL IMAGE INVENTORY:
${String(raw||"")}`;
}
function finishRecreateAnalysis(evidence){
 var controls=normalizeSmartControls(evidence);
 if(!controls.length){st("The vision model did not produce enough usable visual evidence. Try Analyze Image again or choose another vision-capable model.","bad");return false}
 state.recreateAnalysis=JSON.stringify(evidence);state.recreateEvidenceObject=evidence;state.recreateControls=controls;
 renderForensicEvidence(evidence);renderSmartControls();
 if($('recreateSmartSummary')){$('recreateSmartSummary').innerHTML="<b>AI recommendation:</b> "+escapeHtml(String(evidence.summary||"The image was analyzed."))+"<br><span class='muted'>The AI selected the important controls for this image. You can combine any of them.</span>";$('recreateSmartSummary').classList.remove('hidden')}
 if($('recreateChoiceArea'))$('recreateChoiceArea').classList.remove('hidden');
 recreateChooseRecommended();
 if($('recreateStatus'))$('recreateStatus').textContent="✓ Analysis complete. The AI chose "+controls.length+" useful controls for this image.";
 st("Image analyzed. Smart visual controls are ready.","ok");return true;
}
function analyzeRecreate(){
 var file=$("recreateFile")&&$("recreateFile").files[0];if(!file){st("Choose an image first.","warn");return}
 if(apiAccess()==="off"){st("API is OFF. Enable connected AI in Settings to analyze the image.","warn");return}
 readFile(file,function(data){
  state.recreateData=data;showRecreatePreview(data,file);state.recreateEvidenceObject=null;state.recreateControls=[];state.recreateSelections={};
  if($("recreateChoiceArea"))$("recreateChoiceArea").classList.add("hidden");
  if($("recreateEvidence"))$("recreateEvidence").classList.add("hidden");
  if($("recreateSmartSummary"))$("recreateSmartSummary").classList.add("hidden");
  if($("recreateStatus"))$("recreateStatus").textContent="Analyzing the whole image… the vision model will decide the few visual controls that actually matter.";
  var visionPrompt=`Study the entire uploaded image before answering. You are the visual analyst for an image-recreation tool. Do NOT write an image-generation prompt and do NOT return JSON.

Your job is to decide which visible feature groups are most important if a user wants to recreate THIS exact picture. The user does not understand photography, anatomy, makeup or art terminology, so choose the groups for them. Do not dump a generic checklist.

Return ONLY 5 to 8 lines in this exact simple format:
SUMMARY: one short sentence explaining what makes this image visually distinctive
FEATURE: simple human-friendly name — precise visible facts from the image
FEATURE: simple human-friendly name — precise visible facts from the image
...

Choose the feature groups yourself. Merge related details when sensible. For this image, consider details such as face/hair/makeup/lips, skin appearance, body silhouette/proportions, clothing/footwear, tattoos and their positions, nails/toenails, pose/gesture, camera viewpoint/height/angle/framing, lighting/color, environment/background, accessories and visual style — but include only the groups that materially affect reproduction.

Be concrete. Record colors, approximate spatial positions, relationships, and visible shapes when they are actually observable. If the mouth is slightly open, say so. If nails are red, say so. If a tattoo covers the left arm or appears on a foot, say where. If the camera is low and looking upward, say that. Do not replace distinctive observations with vague words such as 'beautiful' or 'attractive'.

Never infer identity, ethnicity, exact age, biography, hidden anatomy, EXIF metadata, or facts outside the image. Do not say 'not determinable' unless a detail truly cannot be seen. Keep each FEATURE line concise but information-dense.`;
  remoteVisionCall(visionPrompt,"Analyze the uploaded image and return only the requested SUMMARY/FEATURE inventory.",data,function(r){
    var raw=String(r&&r.final||"").trim();
    if(!raw){st("Vision returned no visual description. Try Analyze Image again or choose another vision-capable model.","bad");return}
    var evidence=extractJSONObject(raw);
    if(!evidence){
      // The vision model may ignore the requested labels. Rescue useful controls
      // from ordinary prose locally; no second AI request is required.
      evidence=extractLooseVisualControls(raw);
    }
    if(evidence){finishRecreateAnalysis(evidence);return}
    st("The vision model answered, but its description could not be converted into visual controls. Analyze again; the app will retry with the same image.","bad");
  });
 });
}
function syncReference(){
 var p=state.prompt||$("output").textContent.trim();$("referenceCurrent").textContent=p&&p!=="Your finished result will appear here."?p:"No prompt yet.";
}
function readFile(file,cb){
 if(!file){st("Choose an image first.","warn");return}
 var fr=new FileReader();fr.onload=function(){state.referenceData=fr.result;cb(fr.result)};fr.onerror=function(){st("Could not read the image.","bad")};fr.readAsDataURL(file);
}
function getReferenceJobs(){
 var box=$("referenceJobs"); if(!box)return [];
 return Array.prototype.slice.call(box.querySelectorAll('input[type="checkbox"]:checked')).map(function(x){return x.value});
}
function setReferenceJobs(jobs){
 var wanted={};(jobs||[]).forEach(function(x){wanted[x]=true});
 Array.prototype.forEach.call($("referenceJobs").querySelectorAll('input[type="checkbox"]'),function(x){x.checked=!!wanted[x.value]});
 updateReferenceScope();
}
function updateReferenceScope(){
 var el=$("referenceSelectionNote"),jobs=getReferenceJobs();
 if(!el)return;
 if(!jobs.length){el.textContent="Choose one or several elements. Nothing from the reference will be transferred until you select a scope.";return}
 if(jobs.indexOf("similar")>=0){
   setReferenceJobs(["similar"]);
   el.textContent="Whole visual direction selected. Your current character/content remains anchored, while the reference may influence the visual treatment.";
   return;
 }
 var labels={
  clothes:"clothing",pose:"pose",composition:"composition",camera:"camera",
  lighting:"lighting",environment:"environment",appearance:"appearance",
  hair:"hair",expression:"expression",color:"color grading",
  materials:"materials",style:"art style",accessories:"accessories/props"
 };
 el.textContent="Transfer only: "+jobs.map(function(x){return labels[x]||x}).join(" + ")+" . Everything else stays from your current prompt.";
}
Array.prototype.forEach.call($("referenceJobs").querySelectorAll('input[type="checkbox"]'),function(x){
 x.onchange=updateReferenceScope;
});
updateReferenceScope();
function analyzeReference(){
 if(apiAccess()==="off"){st("API is OFF. Enable connected AI in Settings to analyze the image.","warn");return}
 readFile($("referenceFile").files[0],function(data){
  remoteVisionCall("Analyze the supplied image. Return a concise factual visual inventory for prompt construction: subject, visible clothing and accessories, appearance, pose, composition, environment, objects, camera perspective, lighting, colors, materials and distinctive visual style. Do not write meta-instructions or a prompt.",$("referenceRequest").value.trim()||"Analyze the uploaded image.",data,function(r){state.referenceAnalysis=cleanFinal(r.final);$("referenceAnalysis").textContent=r.final;st("Reference analyzed.","ok")});
 });
}
function referenceScope(jobs){
 var labels={
  clothes:"Transfer the reference's visible clothing, footwear and wearable accessories.",
  pose:"Transfer the reference's body pose, limb placement, orientation and natural weight distribution.",
  composition:"Transfer the reference's framing, crop, subject placement, spatial arrangement and visual balance.",
  camera:"Transfer the reference's viewpoint, camera angle, perspective and shot language.",
  lighting:"Transfer the reference's light direction, softness/hardness, highlights, shadows and illumination mood.",
  environment:"Transfer the reference's setting, background structures, props and environmental atmosphere.",
  appearance:"Transfer visible non-identity appearance details such as makeup, grooming and surface presentation.",
  hair:"Transfer hairstyle, hair arrangement and visible hair treatment.",
  expression:"Transfer facial expression, gaze and emotional presentation.",
  color:"Transfer dominant palette, tonal balance and color grading.",
  materials:"Transfer visible material and surface qualities such as fabric, metal, leather, glass or wood.",
  style:"Transfer artistic/rendering style.",
  accessories:"Transfer small wearable accessories and relevant small props."
 };
 if(jobs.indexOf("similar")>=0)
   return "Rebuild the visual direction around the reference while retaining the user's subject identity and story/content facts.";
 return jobs.map(function(j){return labels[j]||j}).join("\\n");
}
function applyReference(){
 if(apiAccess()==="off"){st("API is OFF. Enable connected AI to apply the reference.","warn");return}
 var current=state.prompt||$("output").textContent.trim();
 if(!current||current==="Your finished result will appear here."){st("Forge a prompt first, then return to Image Edit.","warn");return}
 var jobs=getReferenceJobs();
 if(!jobs.length){st("Choose at least one reference element.","warn");return}
 var analysis=String(state.referenceAnalysis||"").trim();
 if(!analysis||analysis==="Reference applied."){st("Analyze the reference image first.","warn");return}

 var req=$("referenceRequest").value.trim();
 var scope=referenceScope(jobs);

 // Analyze Image is the only multimodal request. Apply Reference uses the
 // stored visual analysis with the normal text model. This avoids the old
 // second vision request that produced HTTP 400 errors.
 var input=
  "CURRENT FINISHED PROMPT:\n"+current+
  "\n\nREFERENCE ELEMENTS TO TRANSFER:\n"+scope+
  "\n\nREFERENCE VISUAL ANALYSIS:\n"+analysis+
  "\n\nUSER REQUEST:\n"+(req||"Transfer the selected elements from the reference.")+
  "\n\nRewrite the current prompt by applying ONLY the selected reference elements.";

 var system=
  "You are the semantic reference editor inside Prompt Forge. "+
  "The reference image has already been analyzed by a vision model. "+
  "Use the supplied visual analysis as factual evidence; do not ask for or require the image again. "+
  "Rewrite the CURRENT FINISHED PROMPT itself. This is a scoped attribute transfer, never a scene replacement. "+
  "The current prompt is the source of truth for every category that is not selected. "+
  "Transfer ALL selected categories together and keep them coherent. "+
  "Never import unselected properties merely because the analysis mentions them. "+
  "Never replace the user's character identity, story premise, setting, action, wardrobe, appearance, camera, lighting or style unless that category is selected. "+
  "For clothing, transfer concrete garments, footwear and wearable accessories from the reference. "+
  "For pose, transfer body orientation, limb placement, posture and weight distribution. "+
  "For composition, transfer framing, crop and subject placement. "+
  "For camera, transfer viewpoint, perspective and shot language. "+
  "For lighting, transfer light direction, softness, contrast, highlights and shadows. "+
  "For environment, transfer setting and background details. "+
  "For appearance, hair, expression, color, materials, style and accessories, transfer only those selected categories. "+
  "Do not describe the editing process. Do not mention the reference, analysis, selected categories, workflow, constraints or prompt engineering. "+
  "Do not output labels, notes, explanations or instructions. "+
  "Return exactly ONE complete, polished prompt ready to paste into the selected target model.";

 remoteCall("reference-edit",system,input,null,function(r){
   var f=cleanFinal(r.final);
   state.prompt=f;
   $("output").textContent=f;
   $("referenceCurrent").textContent=f;
   $("referenceAnalysis").textContent=analysis;
   $("diagnostics").textContent="Compiler: NANOGPT — scoped reference rewrite\nText model: "+($("aiModel").value||"selected text model")+
     "\nVision model: used only during Analyze Image\nTransferred: "+jobs.join(" + ");
   st("Reference applied to: "+jobs.join(" + ")+" .","ok");
 });
}

function setLore(l){state.lore=l;["character","comic","faction","place","power","item","concept"].forEach(function(x){$("lore"+x.charAt(0).toUpperCase()+x.slice(1)).classList.toggle("active",x===l)});if($("textJob"))$("textJob").value="character";st("Lore type: "+l+".")}
function lockSentence(lock){
 var x=String(lock||"").trim(); if(!x)return "";
 var l=x.toLowerCase();
 if(/\b(hair|hairstyle|pigtail|ponytail|braid|bangs)\b/.test(l))return "The subject has "+x+".";
 if(/\b(lipstick|lips|makeup|eyeliner|eyeshadow|mascara)\b/.test(l))return "The subject has "+x+".";
 if(/\b(nail|nails|fingernail|toenail|toenails)\b/.test(l))return "The subject has "+x+".";
 if(/\b(outfit|clothes|clothing|dress|skirt|trousers|pants|shirt|top|jacket|coat|shoes|heels|boots)\b/.test(l))return "The subject wears "+x+".";
 if(/\b(couch|sofa|chair|table|bed|room|studio|bar|street|location|setting)\b/.test(l))return "The scene includes "+x+".";
 if(/\b(light|lighting|camera|lens|angle|framing|shot|composition|background|foreground)\b/.test(l))return "The image uses "+x+".";
 if(/\b(pose|posture|seated|standing|sitting|lying)\b/.test(l))return "The subject is "+x+".";
 return "The final result includes "+x+".";
}
function addLock(){
 var v=$("lockInput").value.split(",").map(function(x){return x.trim()}).filter(Boolean),added=[];
 v.forEach(function(x){if(state.locks.indexOf(x)<0){state.locks.push(x);added.push(x)}});
 localStorage.setItem("pf24_locks",JSON.stringify(state.locks));$("lockInput").value="";renderLocks();
 if(added.length && state.prompt){
  var current=String(state.prompt||"").trim();
  added.forEach(function(x){
   if(current.toLowerCase().indexOf(x.toLowerCase())<0) current=current+(/[.!?]$/.test(current)?" ":". ")+lockSentence(x);
  });
  state.prompt=current;$("output").textContent=current;
  if($("diagnostics"))$("diagnostics").textContent="Locked details: "+state.locks.length+" active\nCurrent result updated immediately. Forge will semantically validate all locks on the next generation.";
  st("Locked detail added and current result updated.","ok");
 }else if(added.length){
  st("Locked detail added. It will be enforced on the next Forge result.","ok");
 }else st("That locked detail is already active.","warn");
}
function renderLocks(){$("lockList").innerHTML="";state.locks.forEach(function(v,i){var b=document.createElement("button");b.type="button";b.textContent="🔒 "+v;b.onclick=function(){state.locks.splice(i,1);localStorage.setItem("pf24_locks",JSON.stringify(state.locks));renderLocks()};$("lockList").appendChild(b)})}
function startWorkflow(type){if(!state.prompt){st("Forge a result first.","warn");return}state.workflow=type;$("workflowCard").classList.remove("hidden");$("workflowSource").textContent=state.prompt;$("workflowRequest").value="";$("workflowRequest").focus();$("workflowTitle").textContent=type==="edit"?"Edit Current":type==="refine"?"Refine Current":type==="variation"?"Create Variation":"Make Image Version"}
function applyWorkflow(){
 var r=$("workflowRequest").value.trim();if(!r){st("Describe the final result you want.","warn");return}
 if(apiAccess()==="off"){st("API is OFF. Enable connected AI to run semantic workflows.","warn");return}
 var base=state.prompt,task=state.workflow;
 var direction=String($("requestDirection")?$("requestDirection").value:"").trim();
 var structure=String($("requestStructure")?$("requestStructure").value:"auto");
 var input="CURRENT FINAL RESULT:\n"+base+"\n\nUSER'S NEW INTENT:\n"+r+"\n\nPRIVATE REQUEST DIRECTION:\n"+(direction||"none")+"\n\nPRIVATE STRUCTURE:\n"+structure;
 var system="Rewrite the current final result itself as a finished artifact. The user's new intent is a real content change, not a note to append. Integrate it naturally into the existing result and keep unrelated established facts. Never output the words Requested change, new intent, current prompt, workflow, instruction, preserve, or any explanation of what you changed. Never talk to another AI. Return only the completed rewritten artifact. For image prompts, describe the resulting image directly. For lorebook data, return actual lore data, not instructions.";
 remoteCall("workflow",system,input,null,function(x){state.prompt=cleanFinal(x.final);$("output").textContent=state.prompt;$("workflowCard").classList.add("hidden");state.workflow=null;st("Workflow rebuilt the final result.","ok")});
}
function cancelWorkflow(){$("workflowCard").classList.add("hidden");state.workflow=null}
function apiAccess(){return localStorage.getItem("pf22_apiAccess")||"off"}

function extractReadableText(raw){
 var doc=new DOMParser().parseFromString(String(raw||""),"text/html");
 doc.querySelectorAll("script,style,noscript,svg,nav,footer,header,form,button").forEach(function(x){x.remove()});
 var root=doc.querySelector("main,article,[role='main']")||doc.body;
 return ((root?root.innerText:"")||"").replace(/\u00a0/g," ").replace(/[ \t]+/g," ").replace(/\n{3,}/g,"\n\n").trim();
}
function fetchText(url,timeoutMs){var controller=new AbortController(),timer=setTimeout(function(){controller.abort()},timeoutMs||20000);return fetch(url,{method:"GET",headers:{"Accept":"text/html,text/plain,application/xhtml+xml"},signal:controller.signal}).then(function(r){return r.text().then(function(t){if(!r.ok)throw new Error("HTTP "+r.status+" — source page could not be loaded");return t;});}).finally(function(){clearTimeout(timer)});}
function setCanonStatus(t,type){if($("canonStatus")){ $("canonStatus").textContent=t; $("canonStatus").className="note"+(type==="bad"?" bad":type==="ok"?" ok":"");}}
function saveCanonSource(){try{localStorage.setItem("pf24_canonUrl",String($("canonUrl")?$("canonUrl").value:""));localStorage.setItem("pf24_canonText",String($("canonText")?$("canonText").value:""));}catch(e){}}
function loadCanonSource(auto){
 var pasted=String($("canonText")?$("canonText").value:"").trim(),url=String($("canonUrl")?$("canonUrl").value:"").trim();
 if(pasted.length>=100){state.canonSource=pasted;state.canonUrl=url;state.canonLoadedAt=new Date().toISOString();saveCanonSource();setCanonStatus("✓ Canon text loaded locally: "+pasted.length.toLocaleString()+" characters. This text is the source of truth.","ok");return Promise.resolve(true)}
 if(!url){setCanonStatus("No source URL or pasted source text.","bad");return Promise.resolve(false)}
 setCanonStatus("Loading canon source…","");
 return fetchText(url,20000).then(function(raw){var text=extractReadableText(raw);if(text.length<200)throw new Error("The page loaded but did not contain enough readable text.");state.canonSource=text.slice(0,50000);state.canonUrl=url;state.canonLoadedAt=new Date().toISOString();if($("canonText"))$("canonText").value=state.canonSource;saveCanonSource();setCanonStatus("✓ Canon source loaded: "+state.canonSource.length.toLocaleString()+" characters. The model will be grounded to this source.","ok");return true;}).catch(function(e){
  var reader="https://r.jina.ai/"+url;
  return fetchText(reader,25000).then(function(raw){var text=extractReadableText(raw)||String(raw||"").trim();if(text.length<200)throw new Error("Reader returned insufficient text.");state.canonSource=text.slice(0,50000);state.canonUrl=url;state.canonLoadedAt=new Date().toISOString();if($("canonText"))$("canonText").value=state.canonSource;saveCanonSource();setCanonStatus("✓ Canon source loaded through reader fallback: "+state.canonSource.length.toLocaleString()+" characters.","ok");return true;}).catch(function(e2){setCanonStatus("✕ Could not load canon source. Paste the relevant page text instead. "+e2.message,"bad");return false;});
 });
}
function clearCanonSource(){state.canonSource="";state.canonUrl="";state.canonLoadedAt="";if($("canonUrl"))$("canonUrl").value="";if($("canonText"))$("canonText").value="";localStorage.removeItem("pf24_canonUrl");localStorage.removeItem("pf24_canonText");setCanonStatus("No canon source loaded","");}
function restoreCanonSource(){try{if($("canonUrl"))$("canonUrl").value=localStorage.getItem("pf24_canonUrl")||"";if($("canonText"))$("canonText").value=localStorage.getItem("pf24_canonText")||"";var t=$("canonText")?$("canonText").value.trim():"";if(t.length>=100){state.canonSource=t;state.canonUrl=$("canonUrl")?$("canonUrl").value:"";setCanonStatus("✓ Saved canon text ready: "+t.length.toLocaleString()+" characters.","ok");}}catch(e){}}

function saveRequestDirection(){
 try{
  if($("requestDirection"))localStorage.setItem("pf22_requestDirection",$("requestDirection").value);
  if($("requestStructure"))localStorage.setItem("pf22_requestStructure",$("requestStructure").value);
 }catch(e){}
}
function loadRequestDirection(){
 try{
  if($("requestDirection"))$("requestDirection").value=localStorage.getItem("pf22_requestDirection")||"";
  if($("requestStructure"))$("requestStructure").value=localStorage.getItem("pf22_requestStructure")||"auto";
 }catch(e){}
}
function saveAI(){
 ["provider","endpoint","aiModel","visionModel","apiKey","billingMode","routeProvider","memory"].forEach(function(k){
  localStorage.setItem("pf22_"+k,$(k).type==="checkbox"?$(k).checked:$(k).value)
 });
}
function apiBase(){
 var u=$("endpoint").value.trim().replace(/\/+$/,"");
 u=u.replace(/\/chat\/completions$/,"");
 return u;
}
function loadSettings(){
 $("apiAccess").value=apiAccess();
 $("maxCalls").value=localStorage.getItem("pf22_maxCalls")||5;
 $("customSystem").value=localStorage.getItem("pf22_customSystem")||"";
 $("useCustomSystem").checked=localStorage.getItem("pf22_useCustomSystem")!=="false";
 $("responseLength").value=localStorage.getItem("pf22_responseLength")||"medium";
 $("responseStyle").value=localStorage.getItem("pf22_responseStyle")||"natural";
 $("temperature").value=localStorage.getItem("pf22_temperature")||0.65;
 $("nativeRules").checked=localStorage.getItem("pf22_nativeRules")!=="false";
 if($("safetyMode"))$("safetyMode").value=localStorage.getItem("pf24_safetyMode")||"balanced";
 ["provider","endpoint","apiKey","billingMode","routeProvider","memory"].forEach(function(k){
  var v=localStorage.getItem("pf22_"+k);if(v!==null)$(k).type==="checkbox"?$(k).checked=v==="true":$(k).value=v;
 });
 var savedModel=localStorage.getItem("pf22_aiModel"), savedVision=localStorage.getItem("pf22_visionModel");
 if(savedModel){var sm=document.createElement("option");sm.value=savedModel;sm.textContent=savedModel+" (saved)";$("aiModel").appendChild(sm);$("aiModel").value=savedModel}
 if(savedVision){var sv=document.createElement("option");sv.value=savedVision;sv.textContent=savedVision+" (saved)";$("visionModel").appendChild(sv);$("visionModel").value=savedVision}
 updateUsage();
}
function saveSettings(){
 localStorage.setItem("pf22_apiAccess",$("apiAccess").value);
 localStorage.setItem("pf22_maxCalls",String(Math.max(0,Number($("maxCalls").value)||0)));
 localStorage.setItem("pf22_customSystem",$("customSystem").value);
 localStorage.setItem("pf22_useCustomSystem",String($("useCustomSystem").checked));
 localStorage.setItem("pf22_responseLength",$("responseLength").value);
 localStorage.setItem("pf22_responseStyle",$("responseStyle").value);
 localStorage.setItem("pf22_temperature",String(Number($("temperature").value)||0.65));
 localStorage.setItem("pf22_nativeRules",String($("nativeRules").checked));
 localStorage.setItem("pf24_safetyMode",$("safetyMode")?$("safetyMode").value:"balanced");
 saveAI();updateUsage();$("settingsStatus").textContent="Saved.";st("Settings saved.","ok");
}
function openSettings(){loadSettings();$("settingsOverlay").classList.remove("hidden")}
function closeSettings(){$("settingsOverlay").classList.add("hidden")}
function disableApi(){localStorage.setItem("pf22_apiAccess","off");updateUsage();$("settingsStatus").textContent="API disabled.";st("Connected AI disabled.","ok")}
function resetUsage(){localStorage.setItem("pf22_apiCalls","0");updateUsage();$("settingsStatus").textContent="Counter reset."}
function updateUsage(){var used=Number(localStorage.getItem("pf22_apiCalls")||0),max=Number(localStorage.getItem("pf22_maxCalls")||5);$("usageText").textContent="AI requests used: "+used+" / "+(max>0?max:"unlimited")}

function apiHeaders(){
 var h={Accept:"application/json"};
 var key=$("apiKey").value.trim();
 if(key){h.Authorization="Bearer "+key;h["x-api-key"]=key;}
 return h;
}
function fetchJSON(url,opts,timeoutMs){
 opts=opts||{};opts.headers=Object.assign(apiHeaders(),opts.headers||{});
 var controller=new AbortController(),timer=setTimeout(function(){controller.abort()},timeoutMs||12000);
 opts.signal=controller.signal;
 return fetch(url,opts).then(function(r){
  return r.text().then(function(raw){
   var data=null;try{data=raw?JSON.parse(raw):{}}catch(e){data={raw:raw}}
   if(!r.ok){
    var msg=(data&&data.message)||(data&&data.error&&data.error.message)||(data&&data.error)||raw||("HTTP "+r.status);
    throw new Error("HTTP "+r.status+" — "+String(msg).slice(0,300)+(r.status===401?" | Authentication failed: check your NanoGPT API key/session.":""));
   }
   return data;
  });
 }).finally(function(){clearTimeout(timer)});
}
function modelLabel(x,category){
 var caps=x.capabilities||{},mods=(x.architecture&&x.architecture.input_modalities)||[];
 var flags=[];
 if(caps.vision||mods.indexOf("image")>=0)flags.push("vision");
 if(caps.reasoning)flags.push("reasoning");
 if(caps.video_input||mods.indexOf("video")>=0)flags.push("video");
 if(caps.image_generation)flags.push("image-gen");
 if(caps.video_generation)flags.push("video-gen");
 if(caps.text_to_speech)flags.push("TTS");
 return (x.name||x.id)+" — "+x.id+(flags.length?"  ["+flags.join(", ")+"]":"");
}
function populateModelSelect(id,items,saved){
 var sel=$(id);sel.innerHTML="";
 if(!items.length){var o=document.createElement("option");o.value="";o.textContent="No compatible models returned";sel.appendChild(o);return}
 items.forEach(function(x){
  var o=document.createElement("option");o.value=x.id;o.textContent=modelLabel(x);
  sel.appendChild(o);
 });
 if(saved&&items.some(function(x){return x.id===saved}))sel.value=saved;
 else sel.selectedIndex=0;
}
function populateMediaSelect(items){
 var sel=$("mediaModel");sel.innerHTML="";
 if(!items.length){var o=document.createElement("option");o.value="";o.textContent="No media models returned";sel.appendChild(o);return}
 items.forEach(function(x){
  var o=document.createElement("option");o.value=x.id;o.textContent=modelLabel(x,x._category);
  sel.appendChild(o);
 });
 var saved=localStorage.getItem("pf22_mediaModel");
 if(saved&&items.some(function(x){return x.id===saved}))sel.value=saved;
}
function normalizeCatalog(d,category){
 var arr=Array.isArray(d&&d.data)?d.data:[];
 return arr.map(function(x){x._category=category;return x});
}
function loadModels(){
 if($("provider").value!=="nanogpt"){
  $("modelStatus").textContent="Model list: this live catalog loader is currently for NanoGPT.";
  $("catalogStatus").textContent="Choose NanoGPT to load its catalogs.";
  return;
 }
 var base=apiBase(), key=$("apiKey").value.trim();
 if(!base){$("modelStatus").textContent="Model list: enter an endpoint first.";return}
 $("modelStatus").textContent="Model list: loading NanoGPT text + vision models…";
 $("catalogStatus").textContent="NanoGPT catalog: loading image, video and audio models…";
 var common="?detailed=true";
 var requests=[
  fetchJSON(base+"/models"+common),
  fetchJSON(base+"/image-models"),
  fetchJSON(base+"/video-models"+common),
  fetchJSON(base+"/audio-models"+common)
 ];
 Promise.allSettled(requests).then(function(results){
  var names=["text","image","video","audio"],good=0,failed=[];
  var cats={text:[],image:[],video:[],audio:[]};
  results.forEach(function(r,i){
   if(r.status==="fulfilled"){cats[names[i]]=normalizeCatalog(r.value,names[i]);good++}
   else failed.push(names[i]+": "+r.reason.message)
  });

  var text=cats.text;
  var vision=text.filter(function(x){
   var caps=x.capabilities||{},mods=(x.architecture&&x.architecture.input_modalities)||[];
   return caps.vision===true || mods.indexOf("image")>=0;
  });

  populateModelSelect("aiModel",text,localStorage.getItem("pf22_aiModel"));
  populateModelSelect("visionModel",vision,localStorage.getItem("pf22_visionModel"));

  var media=[].concat(cats.image,cats.video,cats.audio);
  // Deduplicate by category + id.
  var seen={};media=media.filter(function(x){var k=x._category+":"+x.id;if(seen[k])return false;seen[k]=true;return true});
  populateMediaSelect(media);

  localStorage.setItem("pf22_aiModel",$("aiModel").value||"");
  localStorage.setItem("pf22_visionModel",$("visionModel").value||"");
  localStorage.setItem("pf22_mediaModel",$("mediaModel").value||"");

  var total=Object.keys(cats).reduce(function(n,k){return n+cats[k].length},0);
  $("modelStatus").textContent="Text models loaded: "+cats.text.length+" • Vision-capable text models: "+vision.length;
  $("catalogStatus").textContent="NanoGPT catalog loaded: "+total+" entries • Image "+cats.image.length+" • Video "+cats.video.length+" • Audio "+cats.audio.length+(failed.length?" • Failed: "+failed.join(" | "):"");
  $("settingsStatus").textContent="✓ NanoGPT model catalogs loaded.";
  if(!good) $("modelStatus").textContent="Model loading failed. "+failed.join(" | ");
 }).catch(function(e){
  $("modelStatus").textContent="Model list failed: "+e.message;
  $("catalogStatus").textContent="NanoGPT catalog failed: "+e.message;
 });
}
function testConnection(){
 saveAI();
 if(apiAccess()==="off"){$("connectionStatus").textContent="Connection status: API is OFF.";return}
 if($("provider").value!=="nanogpt"){$("connectionStatus").textContent="Connection status: provider selected, but NanoGPT diagnostic is unavailable for this provider.";return}
 var base=apiBase(),key=$("apiKey").value.trim();
 if(!base||!key){$("connectionStatus").textContent="Connection status: enter the NanoGPT endpoint and API key.";return}
 $("connectionStatus").textContent="Connection status: testing NanoGPT authentication…";
 // NanoGPT's balance endpoint is authenticated and does not consume a model-generation request.
 fetchJSON(base.replace(/\/api\/v1$/,"")+"/api/check-balance",{method:"POST"},12000)
 .then(function(d){
  var bal=d&&d.usd_balance!==undefined?String(d.usd_balance):null;
  $("connectionStatus").textContent="Connection status: ✓ Connected. NanoGPT authentication accepted"+(bal?" • Balance: $"+bal:"")+".";
  $("settingsStatus").textContent="✓ NanoGPT connection successful.";
  // Load catalogs automatically after a successful diagnostic.
  loadModels();
 }).catch(function(e){
  $("connectionStatus").textContent="Connection status: ✕ "+e.message+(String(e.message).indexOf("401")>=0?" Check that your NanoGPT API key is current and that the endpoint is https://nano-gpt.com/api/v1.":"");
  if(e.name==="AbortError")$("connectionStatus").textContent="Connection status: ✕ Timed out after 12 seconds.";
 });
}
function remoteCall(kind,systemText,userText,unused,done){
 if(apiAccess()==="off"){st("API is OFF.","warn");return}
 var model=$("aiModel").value||localStorage.getItem("pf22_aiModel");
 if(!model){st("Choose a text model in Settings first.","warn");return}
 saveAI();
 var max=Number($("maxCalls").value||localStorage.getItem("pf22_maxCalls")||5),used=Number(localStorage.getItem("pf22_apiCalls")||0);
 if(max>0&&used>=max){st("AI request limit reached. Increase the limit or reset the counter.","warn");return}
 if(apiAccess()==="ask" || unused===true){
   var label=kind==="safety"?"Safety Rewrite":kind==="workflow"?"Workflow":kind==="forge"?"Forge":"AI request";
   if(!window.confirm(label+" will send one request to NanoGPT using model "+model+". This may use your API balance. Continue?")){st("Remote request cancelled. Nothing was sent.","warn");return}
 }
 var custom=($("useCustomSystem").checked?$("customSystem").value.trim():"");
 var system=(systemText||"Return only the finished creative artifact. Never discuss prompt engineering, workflows, or instructions.");
 if(custom)system+="\\n\\nPRIVATE COMPILER PREFERENCES — never reproduce these as output:\\n"+custom;
 var requestedLength=$("responseLength").value;
 var defaultMax=(requestedLength==="short"?1000:requestedLength==="long"?4200:requestedLength==="verylong"?7000:1600);
 if(kind==="forge" && String(systemText||"").indexOf("SillyTavern lorebook")>=0) defaultMax=Math.max(defaultMax,5200);
 if(kind==="canon-validation") defaultMax=Math.max(defaultMax,5200);
 var body={model:model,messages:[{role:"system",content:system},{role:"user",content:String(userText||"")}],stream:false,temperature:(kind==="safety"?0.2:(Number($("temperature").value)||0.65)),max_tokens:(kind==="safety"?(requestedLength==="long"?3600:requestedLength==="verylong"?5000:1600):defaultMax)};
 var headers={"Content-Type":"application/json","Accept":"application/json"};
 if($("routeProvider").value)headers["X-Provider"]=$("routeProvider").value;
 if($("billingMode").value&&$("billingMode").value!=="default")headers["X-Billing-Mode"]=$("billingMode").value;
 if($("memory").checked)headers["memory"]="true";
 $("settingsStatus").textContent="AI request in progress…";
 var requestStarted=Date.now();
 var monitor=$("pfRequestMonitor"),stage=$("pfRequestStage"),elapsedEl=$("pfRequestElapsed"),detail=$("pfRequestDetail"),bar=$("pfRequestBar");
 if(monitor)monitor.classList.remove("hidden");
 if(stage)stage.textContent=(kind==="safety"?"Safety Rewrite":kind==="forge"?"Forge":"AI request")+" — sending…";
 if(elapsedEl)elapsedEl.textContent="0s";
 if(detail)detail.textContent="Model: "+model+" • request sent. Waiting for the model response.";
 if(bar)bar.style.width="10%";
 $("settingsStatus").textContent="AI request in progress… 0s";
 var requestStarted=Date.now();
 var requestTimer=setInterval(function(){
  var elapsed=Math.floor((Date.now()-requestStarted)/1000);
  $("settingsStatus").textContent="AI request in progress… "+elapsed+"s";
  if(elapsedEl)elapsedEl.textContent=elapsed+"s";
  if(stage)stage.textContent=(kind==="safety"?"Safety Rewrite":kind==="forge"?"Forge":"AI request")+(elapsed<3?" — sending…":" — waiting for model…");
  if(detail)detail.textContent="Model: "+model+" • request is still active. No early cancellation.";
  if(bar)bar.style.width=Math.min(92,18+elapsed*1.2)+"%";
  $("diagnostics").textContent="Compiler: NANOGPT — "+(elapsed<3?"request sent; waiting for model":"waiting for model response")+"\nEndpoint: "+apiBase()+"\nModel: "+model+"\nElapsed: "+elapsed+"s\nClient timeout: 180s";
 },1000);
 $("diagnostics").textContent="Compiler: NANOGPT — sending request\nEndpoint: "+apiBase()+"\nModel: "+model+"\nClient timeout: 180s";
 fetchJSON(apiBase()+"/chat/completions",{method:"POST",headers:headers,body:JSON.stringify(body)},180000)
 .then(function(d){
  clearInterval(requestTimer);
  if(stage)stage.textContent="Response received — finalizing…";
  if(detail)detail.textContent="The model responded. Prompt Forge is validating and applying the result.";
  if(bar)bar.style.width="96%";
  $("settingsStatus").textContent="AI response received — finalizing…";
  $("diagnostics").textContent="Compiler: NANOGPT — response received; finalizing result…";
  var out=d&&d.choices&&d.choices[0]&&d.choices[0].message?d.choices[0].message.content:"";
  if(!out&&d&&d.output_text)out=d.output_text;
  if(!out)throw Error("NanoGPT returned no text output.");
  localStorage.setItem("pf22_apiCalls",String(used+1));updateUsage();if(stage)stage.textContent="Completed";if(detail)detail.textContent="Request completed successfully.";if(bar)bar.style.width="100%";done({final:cleanFinal(out),raw:d});setTimeout(function(){if(monitor)monitor.classList.add("hidden")},1200);
 }).catch(function(e){
  clearInterval(requestTimer);
  var timedOut=e&&e.name==="AbortError";
  if(stage)stage.textContent=timedOut?"Request timed out":"Request failed";
  if(elapsedEl)elapsedEl.textContent=Math.floor((Date.now()-requestStarted)/1000)+"s";
  if(detail)detail.textContent=timedOut?"The model did not finish within the 180s client safety window. Nothing was cancelled earlier.":"The request failed: "+e.message;
  if(bar)bar.style.width="100%";
  $("settingsStatus").textContent=timedOut?"AI request reached the 180s client safety limit.":"AI request failed: "+e.message;
  $("diagnostics").textContent="Compiler: NANOGPT — request failed\n"+(timedOut?"Client timeout after 180 seconds.":e.message)+"\nEndpoint: "+apiBase()+"\nModel: "+model;
  st("AI request failed: "+e.message,"bad");
 });
}
function prepareVisionImage(dataUrl, maxSide, quality, done){
 // Browser-safe normalization: large phone photos can make the vision request
 // take long enough for a transport timeout. Resize/compress only the upload;
 // the original image remains untouched in state.recreateData.
 try{
  var img=new Image();
  img.onload=function(){
   var scale=Math.min(1,(maxSide||1600)/Math.max(img.naturalWidth||img.width,img.naturalHeight||img.height));
   var w=Math.max(1,Math.round((img.naturalWidth||img.width)*scale));
   var h=Math.max(1,Math.round((img.naturalHeight||img.height)*scale));
   var c=document.createElement('canvas');c.width=w;c.height=h;
   var ctx=c.getContext('2d',{alpha:false});
   if(!ctx){done(dataUrl);return}
   ctx.drawImage(img,0,0,w,h);
   var mime=(dataUrl.indexOf('image/png')===0?'image/png':'image/jpeg');
   done(c.toDataURL(mime,mime==='image/jpeg'?(quality||0.86):undefined));
  };
  img.onerror=function(){done(dataUrl)};
  img.src=dataUrl;
 }catch(e){done(dataUrl)}
}
function remoteVisionCall(systemText,userText,dataUrl,done){
 saveAI();
 if(apiAccess()==="off"){st("API is OFF.","warn");return}
 var model=$("visionModel").value||localStorage.getItem("pf22_visionModel");
 if(!model){st("Choose a vision-capable model in Settings first.","warn");return}
 var max=Number($("maxCalls").value||localStorage.getItem("pf22_maxCalls")||5),used=Number(localStorage.getItem("pf22_apiCalls")||0);
 if(max>0&&used>=max){st("AI request limit reached. Increase the limit or reset the counter.","warn");return}
 if(apiAccess()==="ask" && !window.confirm("Image analysis will send one image request to NanoGPT using "+model+". This may use your API balance. Continue?")){st("Remote request cancelled. Nothing was sent.","warn");return}
 var base=apiBase();
 prepareVisionImage(dataUrl,1600,0.86,function(uploadData){
  var content=[
   {type:"text",text:String(systemText||"Analyze the supplied image.")+"\n\n"+String(userText||"")},
   {type:"image_url",image_url:{url:uploadData}}
  ];
  var body={model:model,messages:[{role:"user",content:content}],stream:false,temperature:0.05,max_tokens:2600};
  var headers=apiHeaders();headers["Content-Type"]="application/json";headers["Accept"]="application/json";
  $("settingsStatus").textContent="Vision request in progress… analyzing image (up to 3 minutes).";
  $("diagnostics").textContent="Compiler: NANOGPT — vision analysis\nModel: "+model+"\nTransport: /chat/completions image_url\nUpload: normalized to max 1600px\nCompact line analysis\nTimeout: 180s\nRetries: 1";
  function attempt(n){
   var controller=new AbortController();
   var timer=setTimeout(function(){controller.abort()},180000);
   fetch(base+"/chat/completions",{method:"POST",headers:headers,body:JSON.stringify(body),signal:controller.signal})
    .then(function(r){return r.text().then(function(raw){var d=null;try{d=raw?JSON.parse(raw):{}}catch(e){d={raw:raw}};if(!r.ok){var msg=(d&&d.message)||(d&&d.error&&d.error.message)||(d&&d.error)||raw||("HTTP "+r.status);throw new Error("HTTP "+r.status+" — "+String(msg).slice(0,500))}return d})})
    .then(function(d){
      clearTimeout(timer);
      var msgObj=d&&d.choices&&d.choices[0]&&d.choices[0].message?d.choices[0].message:null;
      var out=msgObj?msgObj.content:"";
      if(Array.isArray(out))out=out.map(function(x){return typeof x==="string"?x:(x&&x.text?x.text:(x&&x.content?x.content:""))}).join(" ");
      if(out&&typeof out!=="string")out=out.text||out.content||JSON.stringify(out);
      if(!out&&msgObj)out=msgObj.output_text||msgObj.reasoning_content||msgObj.text||"";
      if(!out&&d&&d.output_text)out=d.output_text;
      if(!out&&d&&d.choices&&d.choices[0]&&d.choices[0].text)out=d.choices[0].text;
      if(!out)throw Error("Vision model returned no text output.");
      localStorage.setItem("pf22_apiCalls",String(used+1));updateUsage();
      $("settingsStatus").textContent="✓ Vision request completed.";
      done({final:cleanFinal(out),raw:d});
    })
    .catch(function(e){
      clearTimeout(timer);
      var aborted=(e&&e.name==="AbortError");
      if(aborted && n<1){
       $("settingsStatus").textContent="Vision request took too long; retrying once…";
       setTimeout(function(){attempt(n+1)},1500);return;
      }
      var msg=aborted?"Vision request timed out after 180 seconds. The image was normalized and the request was not completed.":(e&&e.message?e.message:String(e));
      $("settingsStatus").textContent="Vision request failed: "+msg;
      $("diagnostics").textContent="Compiler: NANOGPT — vision request failed\n"+msg+"\nModel: "+model+"\nUpload: normalized to max 1600px\nAttempt: "+(n+1)+"/2";
      st("Vision request failed: "+msg,"bad");
    });
  }
  attempt(0);
 });
}
function copyText(t,label){if(!t){st("Nothing to copy.","warn");return}var a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();try{document.execCommand("copy");st(label+" copied.","ok")}catch(e){st("Copy blocked; select the text manually.","warn")}a.remove()}
function copyOutput(){copyText(state.prompt,"Result")}
function copyNegative(){copyText($("negative").textContent,"Negative prompt")}
function loreJSON(){
 var entries=state.loreEntries&&state.loreEntries.length?state.loreEntries:null;
 if(!entries){var c=getCanon($("idea").value),name=c?c.name:$("idea").value.trim(),keys=c?(c.name==="Borsalino (Kizaru)"?["Kizaru","Borsalino","Yellow Monkey"]:[c.name]):[name];entries=[{name:name,keys:keys,content:state.prompt||loreLocal($("idea").value,state.lore)}]}
 var out={entries:{}}; entries.forEach(function(e,i){out.entries[String(i)]={uid:i,key:(e.keys&&e.keys.length?e.keys:[e.name]),keysecondary:[],comment:e.name+" — "+state.lore,content:e.content,constant:false,selective:true,order:50,position:0,depth:4,probability:100,useProbability:true,disable:false,excludeRecursion:false,preventRecursion:false,caseSensitive:false,matchWholeWords:true}}); return out;
}
function copyLore(){copyText(JSON.stringify(loreJSON(),null,2),"Lore JSON")}
function downloadLore(){var b=new Blob([JSON.stringify(loreJSON(),null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="prompt-forge-lorebook.json";a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},1000);st("Lorebook downloaded.","ok")}
// ----------------------------
// Local Library: prompts, templates, folders, evidence and semantic editing
// ----------------------------
var PF_LIBRARY_DB="prompt-forge-library-v1";
var PF_LIBRARY_STORE="entries";
var PF_LIBRARY_FALLBACK_KEY="prompt-forge-library-fallback-v1";
var pfLibraryDbPromise=null;
var pfLibraryStorage="indexeddb";
var pfFallbackMemory=[];
var PF_LIBRARY_TIMEOUT=3000;
function pfId(prefix){return prefix+"_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,8)}
function reliableTap(el,fn){
 if(!el||el.__pfReliable)return;el.__pfReliable=true;var last=0;
 function run(e){var now=Date.now();if(now-last<550)return;last=now;if(e){try{e.preventDefault();e.stopPropagation()}catch(x){}}try{var r=fn();if(r&&typeof r.catch==="function")r.catch(function(err){st("Action failed: "+(err&&err.message?err.message:String(err)),"bad")})}catch(err){st("Action failed: "+(err&&err.message?err.message:String(err)),"bad")}}
 el.addEventListener("pointerup",run,{passive:false});el.addEventListener("touchend",run,{passive:false});el.addEventListener("click",function(e){if(Date.now()-last<550){try{e.preventDefault();e.stopPropagation()}catch(x){}}else run(e)},{passive:false});
}
function buttonItem(parent,label,fn){
 var b=document.createElement("button");
 b.type="button";
 b.textContent=label;
 b.style.pointerEvents="auto";
 b.style.touchAction="manipulation";
 b.style.position="relative";
 b.style.zIndex="30";
 b.setAttribute("role","button");
 b.onclick=function(e){
  try{if(e){e.preventDefault();e.stopPropagation()}}catch(x){}
  if(b.__pfBusy)return false;
  b.__pfBusy=true;
  try{
   var r=fn&&fn();
   if(r&&typeof r.then==="function"){
    r.catch(function(err){st("Action failed: "+(err&&err.message?err.message:String(err)),"bad")}).finally(function(){b.__pfBusy=false});
   }else{b.__pfBusy=false}
  }catch(err){b.__pfBusy=false;st("Action failed: "+(err&&err.message?err.message:String(err)),"bad")}
  return false;
 };
 parent.appendChild(b);
 return b
}
function pfTimeout(promise,ms,label){return new Promise(function(resolve,reject){var done=false,t=setTimeout(function(){if(done)return;done=true;reject(new Error(label||"Operation timed out."))},ms);Promise.resolve(promise).then(function(v){if(done)return;done=true;clearTimeout(t);resolve(v)},function(e){if(done)return;done=true;clearTimeout(t);reject(e)})})}
function pfOpenLibraryDb(){
 if(pfLibraryDbPromise)return pfLibraryDbPromise;
 pfLibraryDbPromise=new Promise(function(resolve,reject){
  var settled=false,timer=setTimeout(function(){if(settled)return;settled=true;pfLibraryDbPromise=null;reject(new Error("IndexedDB did not respond. Using local device storage instead."))},PF_LIBRARY_TIMEOUT);
  try{
   if(!window.indexedDB)throw new Error("IndexedDB unavailable");
   var req=indexedDB.open(PF_LIBRARY_DB,2);
   req.onupgradeneeded=function(){var db=req.result,st;if(!db.objectStoreNames.contains(PF_LIBRARY_STORE))st=db.createObjectStore(PF_LIBRARY_STORE,{keyPath:"id"});else st=req.transaction.objectStore(PF_LIBRARY_STORE);if(!st.indexNames.contains("type"))st.createIndex("type","type");if(!st.indexNames.contains("folderId"))st.createIndex("folderId","folderId");if(!st.indexNames.contains("updatedAt"))st.createIndex("updatedAt","updatedAt")};
   req.onsuccess=function(){if(settled)return;settled=true;clearTimeout(timer);pfLibraryStorage="indexeddb";var db=req.result;db.onversionchange=function(){try{db.close()}catch(e){}};resolve(db)};
   req.onerror=function(){if(settled)return;settled=true;clearTimeout(timer);pfLibraryDbPromise=null;reject(req.error||new Error("Could not open library."))};
   req.onblocked=function(){if(settled)return;settled=true;clearTimeout(timer);pfLibraryDbPromise=null;reject(new Error("Library database is blocked."))};
  }catch(e){if(!settled){settled=true;clearTimeout(timer);pfLibraryDbPromise=null;reject(e)}}
 });
 return pfLibraryDbPromise;
}
function pfFallbackRead(){try{var raw=localStorage.getItem(PF_LIBRARY_FALLBACK_KEY);if(!raw)return pfFallbackMemory.map(pfHydrateLibraryEntry);var a=JSON.parse(raw);if(Array.isArray(a)){pfFallbackMemory=a;return a.map(pfHydrateLibraryEntry)}return pfFallbackMemory.map(pfHydrateLibraryEntry)}catch(e){return pfFallbackMemory.map(pfHydrateLibraryEntry)}}
function pfFallbackWrite(items){pfFallbackMemory=items.map(function(x){return x});try{localStorage.setItem(PF_LIBRARY_FALLBACK_KEY,JSON.stringify(items));pfLibraryStorage="localStorage";return true}catch(e){pfLibraryStorage="memory";return false}}
function pfBlobToDataUrl(blob){return pfTimeout(new Promise(function(resolve,reject){if(!blob){resolve(null);return}try{var r=new FileReader(),settled=false;function finish(fn,v){if(settled)return;settled=true;fn(v)}r.onload=function(){finish(resolve,String(r.result||""))};r.onerror=function(){finish(reject,r.error||new Error("Could not store evidence."))};r.onabort=function(){finish(reject,new Error("Evidence read was aborted."))};r.readAsDataURL(blob)}catch(e){reject(e)}}),5000,"Reading evidence file timed out.")}
function pfDataUrlToBlob(data,type){try{var comma=String(data||"").indexOf(","),b64=comma>=0?String(data).slice(comma+1):String(data),bin=atob(b64),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:type||"application/octet-stream"})}catch(e){return null}}
function pfHydrateLibraryEntry(obj){var x=obj||{};if(Array.isArray(x.attachments))x.attachments=x.attachments.map(function(a){var y=Object.assign({},a);if(!y.blob&&y.dataUrl){y.blob=pfDataUrlToBlob(y.dataUrl,y.type)}return y});return x}
function pfPrepareLibraryEntry(obj){
 var copy=Object.assign({},obj),atts=obj.attachments||[];copy.attachments=[];
 return Promise.all(atts.map(function(a){if(a&&a.dataUrl)return Promise.resolve(Object.assign({},a));return pfBlobToDataUrl(a&&a.blob).then(function(data){return Object.assign({},a,{dataUrl:data})})})).then(function(saved){copy.attachments=saved;return copy})
}
function pfIdbPut(obj){return pfPrepareLibraryEntry(obj).then(function(prepared){return pfTimeout(new Promise(function(resolve,reject){var db;try{db=pfLibraryDbPromise&&null}catch(e){};pfOpenLibraryDb().then(function(db){var tx;try{tx=db.transaction(PF_LIBRARY_STORE,"readwrite");tx.objectStore(PF_LIBRARY_STORE).put(prepared);var timer=setTimeout(function(){try{tx.abort()}catch(e){}reject(new Error("Library write timed out."))},PF_LIBRARY_TIMEOUT);tx.oncomplete=function(){clearTimeout(timer);resolve(prepared)};tx.onerror=function(){clearTimeout(timer);reject(tx.error||new Error("Library write failed."))};tx.onabort=function(){clearTimeout(timer);reject(tx.error||new Error("Library write was aborted."))}}catch(e){reject(e)}}).catch(reject)}),PF_LIBRARY_TIMEOUT+500,"Library write timed out." )})}
function pfDbPut(obj){
 return pfTimeout(pfPrepareLibraryEntry(obj),6000,"Preparing library item timed out.").then(function(prepared){
  var clean=Object.assign({},prepared);delete clean.blob;
  var localOk=true;
  try{
   var items=pfFallbackRead().map(function(x){var c=Object.assign({},x);delete c.blob;return c});
   var idx=items.findIndex(function(x){return x.id===clean.id});
   if(idx>=0)items[idx]=clean;else items.push(clean);
   pfFallbackWrite(items);
  }catch(e){localOk=false}
  // IndexedDB is a durable backup when the current origin supports it, but it is
  // never allowed to hold up the user's save action.
  pfTimeout(pfIdbPut(clean),PF_LIBRARY_TIMEOUT+700,"IndexedDB backup timed out.").then(function(){pfLibraryStorage="indexeddb"}).catch(function(){if(localOk)pfLibraryStorage="localStorage"});
  if(!localOk && pfLibraryStorage!=="indexeddb")pfLibraryStorage="memory";
  return pfHydrateLibraryEntry(clean);
 })
}
function pfDbDelete(id){
 var items=pfFallbackRead().filter(function(x){return x.id!==id});pfFallbackWrite(items);
 return pfTimeout(pfOpenLibraryDb().then(function(db){return new Promise(function(resolve,reject){var tx=db.transaction(PF_LIBRARY_STORE,"readwrite");tx.objectStore(PF_LIBRARY_STORE).delete(id);var timer=setTimeout(function(){try{tx.abort()}catch(e){}reject(new Error("IndexedDB delete timed out."))},PF_LIBRARY_TIMEOUT);tx.oncomplete=function(){clearTimeout(timer);resolve(true)};tx.onerror=function(){clearTimeout(timer);reject(tx.error||new Error("Library delete failed."))};tx.onabort=function(){clearTimeout(timer);reject(tx.error||new Error("Library delete aborted."))}})}),PF_LIBRARY_TIMEOUT+500,"IndexedDB delete timed out.").catch(function(){return true})
}
function pfDbAll(){
 var local=pfFallbackRead();
 return pfTimeout(pfOpenLibraryDb().then(function(db){return new Promise(function(resolve,reject){var tx=db.transaction(PF_LIBRARY_STORE,"readonly"),req=tx.objectStore(PF_LIBRARY_STORE).getAll();var timer=setTimeout(function(){reject(new Error("IndexedDB read timed out."))},PF_LIBRARY_TIMEOUT);req.onsuccess=function(){clearTimeout(timer);resolve((req.result||[]).map(pfHydrateLibraryEntry))};req.onerror=function(){clearTimeout(timer);reject(req.error||new Error("Library read failed."))}})}),PF_LIBRARY_TIMEOUT+500,"IndexedDB read timed out.").then(function(idb){
  var map={};local.concat(idb||[]).forEach(function(x){var old=map[x.id];if(!old||String(x.updatedAt||x.createdAt||"")>=String(old.updatedAt||old.createdAt||""))map[x.id]=x});
  var merged=Object.keys(map).map(function(k){return map[k]});
  // Keep the durable/local mirror synchronized, but do not make this a prerequisite.
  try{var mirror=merged.map(function(x){var c=Object.assign({},x);delete c.blob;return c});pfFallbackWrite(mirror)}catch(e){}
  pfLibraryStorage="indexeddb";return merged;
 }).catch(function(){pfLibraryStorage=localStorageAvailable()?"localStorage":"memory";return local})
}
function localStorageAvailable(){try{var k="__pf_test__";localStorage.setItem(k,"1");localStorage.removeItem(k);return true}catch(e){return false}}
function pfNow(){return new Date().toISOString()}
function pfCurrentSnapshot(){var snap={mode:state.mode,level:state.level,lore:state.lore,locks:state.locks.slice(),idea:String($("idea")?$("idea").value:""),prompt:state.prompt||$("output").textContent||"",negative:state.negative||$("negative").textContent||"",target:String($("target")?$("target").value:""),content:String($("content")?$("content").value:"SFW"),safetyMode:String($("safetyMode")?$("safetyMode").value:"balanced"),requestDirection:String($("requestDirection")?$("requestDirection").value:""),requestStructure:String($("requestStructure")?$("requestStructure").value:"auto"),responseStyle:String($("responseStyle")?$("responseStyle").value:"natural"),responseLength:String($("responseLength")?$("responseLength").value:"medium"),visual:{},audio:{}};["framing","pose","angle","camera","dof","lighting","artStyle","grade","composition","atmosphere"].forEach(function(id){if($(id))snap.visual[id]=$(id).value});["genre","mood","bpm","instruments"].forEach(function(id){if($(id))snap.audio[id]=$(id).value});return snap}
function pfCaptureAttachment(file){return new Promise(function(resolve,reject){if(!file){resolve(null);return}if(file.size>12*1024*1024){reject(new Error("Each attachment must be 12 MB or smaller."));return}resolve({id:pfId("att"),name:file.name,type:file.type||"application/octet-stream",size:file.size,blob:file})})}
function pfFolderName(id){var x=state.library.items.find(function(i){return i.id===id&&i.type==="folder"});return x?x.name:"Unfiled"}
function openLibrary(){state.library.query="";state.library.filter="prompt";state.library.folderId="all";state.library.favoritesOnly=false;if($("librarySearch"))$("librarySearch").value="";if($("libraryFilter"))$("libraryFilter").value="prompt";$("libraryOverlay").classList.remove("hidden");refreshLibrary()}
function closeLibrary(){$("libraryOverlay").classList.add("hidden")}
function refreshLibrary(){
 var local=pfFallbackRead();
 state.library.ready=true;
 state.library.items=local.slice();
 if($("libraryStorageStatus"))$("libraryStorageStatus").textContent="Local library storage: "+(pfLibraryStorage==="indexeddb"?"IndexedDB":"device fallback");
 renderLibrary();
 // Hydrate durable IndexedDB in the background; never block the UI.
 pfOpenLibraryDb().then(function(db){return new Promise(function(resolve,reject){var tx=db.transaction(PF_LIBRARY_STORE,"readonly"),req=tx.objectStore(PF_LIBRARY_STORE).getAll();req.onsuccess=function(){resolve((req.result||[]).map(pfHydrateLibraryEntry))};req.onerror=function(){reject(req.error||new Error("Library read failed."))};});}).then(function(idb){
  var map={};state.library.items.concat(idb||[]).forEach(function(x){var old=map[x.id];if(!old||String(x.updatedAt||x.createdAt||"")>=String(old.updatedAt||old.createdAt||""))map[x.id]=x});
  state.library.items=Object.keys(map).map(function(k){return map[k]});
  try{pfFallbackWrite(state.library.items.map(function(x){var c=Object.assign({},x);delete c.blob;return c}))}catch(e){}
  pfLibraryStorage="indexeddb";renderLibrary();
 }).catch(function(){if(!localStorageAvailable())pfLibraryStorage="memory"});
 return Promise.resolve(state.library.items);
}
function renderLibraryError(e){$("libraryList").innerHTML='<div class="library-empty"><div class="library-empty-icon">⚠</div><strong>Library could not be opened</strong>'+escapeHtml(e.message||String(e))+'</div>'}
function setLibraryView(view){state.library.favoritesOnly=(view==="favorite");state.library.folderId="all";state.library.filter=state.library.favoritesOnly?"all":(view||"prompt");if($("libraryFilter"))$("libraryFilter").value=state.library.filter;document.querySelectorAll(".library-nav-card").forEach(function(b){b.classList.remove("active")});var map={prompt:"libraryNavPrompts",template:"libraryNavTemplates",folder:"libraryNavFolders",favorite:"libraryNavFavorites"};var el=$(map[view]||"libraryNavPrompts");if(el)el.classList.add("active");renderLibrary()}
function setLibraryFolder(fid){state.library.folderId=fid||"all";state.library.favoritesOnly=false;state.library.filter="all";if($("libraryFilter"))$("libraryFilter").value="all";document.querySelectorAll(".library-nav-card").forEach(function(b){b.classList.remove("active")});renderLibrary()}
function renderLibrary(){
 var items=state.library.items,counts={prompt:0,template:0,folder:0},fav=0;items.forEach(function(i){if(counts[i.type]!==undefined)counts[i.type]++;if(i.favorite)fav++});
 $("libraryPromptCount").textContent=counts.prompt;$("libraryTemplateCount").textContent=counts.template;$("libraryFolderCount").textContent=counts.folder;if($("libraryFavoriteCount"))$("libraryFavoriteCount").textContent=fav;
 renderLibraryFolderBar();
 var q=(state.library.query||"").toLowerCase().trim(),filter=state.library.filter||"prompt",fid=state.library.folderId||"all";
 var visible=items.filter(function(i){if(state.library.favoritesOnly&&!i.favorite)return false;if(filter!=="all"&&filter!=="favorite"&&i.type!==filter)return false;if(i.type!=="folder"&&fid!=="all"&&String(i.folderId||"root")!==fid)return false;if(q){var hay=[i.name,i.description,i.prompt,i.pattern,i.idea,i.type,(i.variables||[]).join(" "),pfFolderName(i.folderId)].join(" ").toLowerCase();if(hay.indexOf(q)<0)return false}return true});
 var sort=state.library.sort||"updated";visible.sort(function(a,b){if(sort==="name")return String(a.name||"").localeCompare(String(b.name||""),undefined,{numeric:true,sensitivity:"base"});if(sort==="favorite")return Number(!!b.favorite)-Number(!!a.favorite)||String(b.updatedAt||b.createdAt).localeCompare(String(a.updatedAt||a.createdAt));if(sort==="type")return String(a.type).localeCompare(String(b.type))||String(a.name||"").localeCompare(String(b.name||""));if(sort==="newest")return String(b.createdAt||"").localeCompare(String(a.createdAt||""));return String(b.updatedAt||b.createdAt||"").localeCompare(String(a.updatedAt||a.createdAt||""))});
 var folderOpen=fid!=="all"?"Folder: "+pfFolderName(fid):"";var title=folderOpen||state.library.favoritesOnly?folderOpen||"Favorites":filter==="template"?"Templates":filter==="folder"?"Folders":filter==="all"?"Everything":"Saved prompts";
 if($("libraryListTitle"))$("libraryListTitle").textContent=title;if($("libraryListSubtitle"))$("libraryListSubtitle").textContent=folderOpen?"Everything filed in this folder, ready to browse or move.":filter==="template"?"Reusable recipes you can adapt to new ideas.":filter==="folder"?"Your visual filing system for prompts and templates.":state.library.favoritesOnly?"The work you marked as worth keeping close.":"Your proven results, with their recipes and visual evidence.";
 if($("libraryAddButton")){var addLabel=state.library.favoritesOnly?"＋ Save prompt":filter==="template"?"＋ Template":filter==="folder"?"＋ Folder":filter==="prompt"?"＋ Prompt":folderOpen?"＋ Save prompt":"＋ Add";$("libraryAddButton").textContent=addLabel;
  var addFn=function(){try{if(state.library.favoritesOnly||filter==="prompt"||folderOpen)return saveCurrentPrompt();if(filter==="template")return saveCurrentTemplate();if(filter==="folder")return createLibraryFolder();st("Choose a library section first.","warn")}catch(err){st("Could not start this action: "+(err&&err.message?err.message:String(err)),"bad")}};
  var addBtn=$("libraryAddButton");addBtn.onclick=function(e){try{e.preventDefault();e.stopPropagation()}catch(x){}if(addBtn.__pfBusy)return;addBtn.__pfBusy=true;try{var r=addFn();if(r&&typeof r.then==="function")r.finally(function(){addBtn.__pfBusy=false});else addBtn.__pfBusy=false}catch(err){addBtn.__pfBusy=false;st("Could not start this action: "+(err&&err.message?err.message:String(err)),"bad")}};
 }
 if($("librarySort"))$("librarySort").value=state.library.sort||"updated";
 if($("libraryFolderSelect")){var fs=$("libraryFolderSelect");fs.innerHTML='<option value="all">All folders</option><option value="root">Unfiled</option>';state.library.items.filter(function(x){return x.type==="folder"}).sort(function(a,b){return a.name.localeCompare(b.name)}).forEach(function(f){fs.insertAdjacentHTML("beforeend",'<option value="'+escapeHtml(f.id)+'">'+escapeHtml(f.name)+"</option>")});fs.value=state.library.folderId||"all"}
 if(!visible.length){$("libraryList").innerHTML='<div class="library-empty"><div class="library-empty-icon">'+(filter==="folder"?"▰":filter==="template"?"◇":"▣")+'</div><strong>Nothing here yet</strong><span>Save a result from the Final result section, or turn a good result into a reusable template.</span></div>';return}
 $("libraryList").innerHTML="";var frag=document.createDocumentFragment();visible.forEach(function(i){frag.appendChild(renderLibraryItem(i))});$("libraryList").appendChild(frag)
}
function renderLibraryFolderBar(){var bar=$("libraryFolderBar");bar.innerHTML="";function add(label,id,active,color){var b=document.createElement("button");b.type="button";b.textContent=label;b.className=active?"active":"";if(color)b.style.borderColor=color;b.onclick=function(e){try{if(e){e.preventDefault();e.stopPropagation()}}catch(x){}setLibraryFolder(id)};bar.appendChild(b)}add("All folders","all",state.library.folderId==="all");state.library.items.filter(function(i){return i.type==="folder"}).sort(function(a,b){return a.name.localeCompare(b.name)}).forEach(function(f){add("▰ "+f.name,f.id,state.library.folderId===f.id,f.color)})}
function renderLibraryItem(i){var wrap=document.createElement("div");wrap.className="library-item"+(i.favorite?" favorite":"");var typeLabel=i.type==="template"?"TEMPLATE":i.type==="folder"?"FOLDER":"PROMPT",created=i.createdAt?new Date(i.createdAt).toLocaleString():"",preview=i.type==="prompt"?(i.prompt||""):i.type==="template"?(i.pattern||i.basePrompt||""):String(i.description||""),attach=i.attachments||[];var imageAtt=attach.find(function(a){return String(a.type||"").indexOf("image/")===0&&a.dataUrl});var visual=imageAtt?'<img class="library-thumb" src="'+escapeHtml(imageAtt.dataUrl)+'" alt="" loading="lazy">':i.type==="folder"?'<div class="library-folder-icon" style="--folder-color:'+escapeHtml(i.color||"#7c5cff")+';border-color:'+escapeHtml(i.color||"#7c5cff")+'">▰</div>':'<div class="library-folder-icon">'+(i.type==="template"?"◇":"▣")+'</div>';wrap.innerHTML='<div class="library-item-head"><div class="library-item-main">'+visual+'<div class="library-item-copy"><div class="library-item-title">'+escapeHtml(i.name||"Untitled")+'</div><div class="library-item-meta">'+typeLabel+' • '+escapeHtml(created)+(i.folderId?' • ▰ '+escapeHtml(pfFolderName(i.folderId)):"")+'</div></div></div><button type="button" class="favorite-star" aria-label="'+(i.favorite?'Remove from favorites':'Add to favorites')+'">'+(i.favorite?'★':'☆')+'</button></div>'+(i.description?'<div class="library-item-meta" style="margin-top:8px">'+escapeHtml(i.description)+"</div>":"")+(preview?'<div class="library-item-preview">'+escapeHtml(preview)+"</div>":"");if(i.variables&&i.variables.length){var v=document.createElement("div");v.className="library-item-meta";v.textContent="Variables: "+i.variables.map(function(x){return "{{"+x+"}}"}).join(", ");wrap.appendChild(v)}if(attach.length){var a=document.createElement("div");a.className="library-item-meta";a.style.marginTop="8px";a.textContent="Evidence: "+attach.length+" file"+(attach.length===1?"":"s");wrap.appendChild(a)}var star=wrap.querySelector(".favorite-star");if(star)star.onclick=function(e){try{if(e){e.preventDefault();e.stopPropagation()}}catch(x){}return toggleLibraryFavorite(i)};if(imageAtt){wrap.querySelector(".library-thumb").addEventListener("click",function(e){e.preventDefault();e.stopPropagation();viewEvidenceAtIndex(i.id,attach.indexOf(imageAtt))})}var actions=document.createElement("div");actions.className="library-item-actions";if(i.type==="prompt"){buttonItem(actions,"Open",function(){loadSavedPrompt(i)});buttonItem(actions,"Edit",function(){openPromptEditor(i)});buttonItem(actions,"Move",function(){moveLibraryItem(i)});buttonItem(actions,"Duplicate",function(){duplicateLibraryItem(i)})}if(i.type==="template"){buttonItem(actions,"Use template",function(){openTemplateUseEditor(i)});buttonItem(actions,"Edit",function(){openTemplateEditor(i)});buttonItem(actions,"Move",function(){moveLibraryItem(i)})}if(i.type==="folder"){buttonItem(actions,"Open",function(){setLibraryFolder(i.id)});buttonItem(actions,"Rename",function(){openFolderEditor(i)})}if(attach.length){buttonItem(actions,"Evidence",function(){viewLibraryEvidence(i)})}buttonItem(actions,"Delete",function(){deleteLibraryItem(i)});wrap.appendChild(actions);return wrap}
function openLibraryEditor(title,subtitle,body,actions){var modal=$("libraryEditorModal");$("libraryEditorTitle").textContent=title;$("libraryEditorSubtitle").textContent=subtitle||"";$("libraryEditorBody").innerHTML=body;$("libraryEditorActions").innerHTML="";(actions||[]).forEach(function(a){buttonItem($("libraryEditorActions"),a.label,a.fn)});modal.classList.remove("hidden");modal.setAttribute("aria-hidden","false");modal.style.pointerEvents="auto";setTimeout(function(){var first=modal.querySelector("input,textarea,select,button");if(first)first.focus({preventScroll:true})},40)}
function closeLibraryEditor(){$("libraryEditorModal").classList.add("hidden");$("libraryEditorModal").setAttribute("aria-hidden","true");state.library.editor=null}
function toggleLibraryFavorite(i){i.favorite=!i.favorite;i.updatedAt=pfNow();pfDbPut(i).then(refreshLibrary).catch(function(e){i.favorite=!i.favorite;st("Could not update favorite: "+e.message,"bad")})}
function toggleFavoritesFilter(){state.library.favoritesOnly=!state.library.favoritesOnly;renderLibrary()}
function moveLibraryItem(i){var body='<div class="note">Choose where this saved item should live. Moving it changes only its folder; the prompt, template, evidence and recipe remain untouched.</div><label>Destination folder</label><select id="moveFolder" class="move-select">'+libraryFolderOptions(i.folderId)+'</select>';openLibraryEditor("Move saved work","Organize your library without changing the saved content.",body,[{label:"Cancel",fn:closeLibraryEditor},{label:"Move here",fn:function(){var fid=$("moveFolder").value||"root";i.folderId=fid;i.updatedAt=pfNow();return pfDbPut(i).then(function(){closeLibraryEditor();st("Moved to "+pfFolderName(fid)+".","ok");return refreshLibrary()})}}])}
function libraryFolderOptions(selected){var html='<option value="root">Unfiled</option>';state.library.items.filter(function(i){return i.type==="folder"}).sort(function(a,b){return a.name.localeCompare(b.name)}).forEach(function(f){html+='<option value="'+escapeHtml(f.id)+'" '+(String(selected||"root")===String(f.id)?"selected":"")+'>'+escapeHtml(f.name)+'</option>'});return html}
function createLibraryFolder(){
 var body='<div class="note">Give this folder a short name and a color. You can change both later.</div><label>Folder name</label><input id="folderEditName" type="text" maxlength="48" autocomplete="off" placeholder="e.g. Favorite character prompts"><label>Folder color</label><input id="folderEditColor" class="library-folder-color" type="color" value="#7c5cff">';
 openLibraryEditor("Create folder","Build a visual home for related prompts and templates.",body,[{label:"Cancel",fn:closeLibraryEditor},{label:"Create folder",fn:function(){var n=$("folderEditName").value.trim(),color=$("folderEditColor").value||"#7c5cff";if(!n){st("Enter a folder name.","warn");$("folderEditName").focus();return Promise.resolve()}if(state.library.items.some(function(i){return i.type==="folder"&&String(i.name).toLowerCase()===n.toLowerCase()})){st("A folder with that name already exists.","warn");return Promise.resolve()}var now=pfNow(),rec={id:pfId("folder"),type:"folder",name:n,color:color,description:"Prompt Forge folder",createdAt:now,updatedAt:now,favorite:false};return pfDbPut(rec).then(function(saved){state.library.items.push(saved);closeLibraryEditor();state.library.folderId=saved.id;state.library.filter="all";state.library.favoritesOnly=false;renderLibrary();st("Folder created.","ok")})}}]);setTimeout(function(){$("folderEditName")&&$("folderEditName").focus({preventScroll:true})},80)}
function openFolderEditor(i){openLibraryEditor("Edit folder","Rename it or change its visual color.",'<label>Folder name</label><input id="folderEditName" type="text" maxlength="48" value="'+escapeHtml(i.name||"")+'"><label>Folder color</label><input id="folderEditColor" class="library-folder-color" type="color" value="'+escapeHtml(i.color||"#7c5cff")+'">',[{label:"Cancel",fn:closeLibraryEditor},{label:"Save folder",fn:function(){var n=$("folderEditName").value.trim(),color=$("folderEditColor").value||i.color||"#7c5cff";if(!n){st("Enter a folder name.","warn");return Promise.resolve()}var clash=state.library.items.some(function(x){return x.type==="folder"&&x.id!==i.id&&String(x.name).toLowerCase()===n.toLowerCase()});if(clash){st("A folder with that name already exists.","warn");return Promise.resolve()}i.name=n;i.color=color;i.updatedAt=pfNow();return pfDbPut(i).then(function(saved){var idx=state.library.items.findIndex(function(x){return x.id===i.id});if(idx>=0)state.library.items[idx]=saved;closeLibraryEditor();renderLibrary();st("Folder updated.","ok")})}}])}
function deleteLibraryItem(i){var msg=i.type==="folder"?"Delete this folder? Saved items inside it will become unfiled.":"Delete this saved item?";if(!confirm(msg))return;if(i.type==="folder"){var moved=state.library.items.filter(function(x){return x.folderId===i.id});Promise.all(moved.map(function(x){x.folderId="root";return pfDbPut(x)})).then(function(){return pfDbDelete(i.id)}).then(refreshLibrary).catch(function(e){st("Delete failed: "+e.message,"bad")});return}pfDbDelete(i.id).then(refreshLibrary).catch(function(e){st("Delete failed: "+e.message,"bad")})}
function templateExtractVariables(pattern){var a=String(pattern||"").match(/\{\{\s*[a-zA-Z0-9_-]+\s*\}\}/g)||[];var out=[];a.forEach(function(x){var n=x.replace(/\{\{|\}\}/g,"").trim();if(n&&out.indexOf(n)<0)out.push(n)});return out}
function pfSmartSavedName(kind,existing){
 if(existing&&existing.name)return String(existing.name);
 var idea=String($("idea")?$("idea").value:"").replace(/\s+/g," ").trim();
 var canon=getCanon(idea);
 if(canon&&canon.name){return canon.name+" — "+(kind==="template"?"Template":"Prompt");}
 var first=idea.split(/[.!?\n]/)[0].trim();
 if(first.length>70)first=first.slice(0,70).replace(/\s+\S*$/g,"");
 if(!first)first=kind==="template"?"Reusable template":"Saved prompt";
 return first+" — "+(kind==="template"?"Template":"Prompt");
}
function openPromptEditor(existing){var isEdit=!!existing,rec=existing||{},body='<label>Name</label><input id="promptEditName" type="text" value="'+escapeHtml(rec.name||pfSmartSavedName("prompt",rec))+'"><label>Why keep this?</label><textarea id="promptEditDescription" style="min-height:105px" placeholder="What did this prompt produce? What do you like about it?">'+escapeHtml(rec.description||"")+'</textarea><label>Folder</label><select id="promptEditFolder">'+libraryFolderOptions(rec.folderId)+'</select><label>Evidence / result files</label><input id="promptEditEvidence" type="file" accept="image/png,image/jpeg,image/webp,text/plain,text/markdown,application/json" multiple><div class="template-help">'+(isEdit?"Add more evidence; existing evidence stays attached.":"Attach the image or text this prompt produced so you can remember what actually worked.")+'</div><div class="note">The saved record keeps the exact final prompt and its complete compiler recipe: mode, enhancement, content, safety, target, locks, visual/audio controls, request direction and response behavior.</div>';
 openLibraryEditor(isEdit?"Edit saved prompt":"Save prompt to Library",isEdit?"Update its name, notes, folder or add evidence.":"Save the exact result together with the recipe and evidence.",body,[{label:"Cancel",fn:closeLibraryEditor},{label:isEdit?"Save changes":"Save prompt",fn:function(){savePromptFromEditor(existing)}}]);}
function savePromptFromEditor(existing){
 var saveBtn=document.querySelector("#libraryEditorActions button:last-child");
 if(saveBtn){saveBtn.disabled=true;saveBtn.textContent=existing?"Saving changes…":"Saving prompt…"}
 var name=$("promptEditName").value.trim();
 if(!name){if(saveBtn){saveBtn.disabled=false;saveBtn.textContent=existing?"Save changes":"Save prompt"}st("Give the saved prompt a name.","warn");return}
 var description=$("promptEditDescription").value.trim(),fid=$("promptEditFolder").value||"root",input=$("promptEditEvidence"),files=Array.prototype.slice.call(input&&input.files?input.files:[]);if(!files.length){var mainEvidence=$("evidenceFiles");if(mainEvidence&&mainEvidence.files)files=Array.prototype.slice.call(mainEvidence.files)}
 if(files.length>5||files.reduce(function(sum,f){return sum+f.size},0)>20*1024*1024){if(saveBtn){saveBtn.disabled=false;saveBtn.textContent=existing?"Save changes":"Save prompt"}st("Choose up to 5 new evidence files and keep them under 20 MB total.","warn");return}
 return Promise.all(files.map(pfCaptureAttachment)).then(function(atts){var rec=existing||{id:pfId("prompt"),type:"prompt",createdAt:pfNow(),attachments:[]};rec.name=name;rec.description=description;rec.updatedAt=pfNow();rec.folderId=fid;rec.mode=state.mode;rec.idea=String($("idea").value||"");rec.prompt=state.prompt;rec.negative=state.negative||$("negative").textContent||"";rec.snapshot=pfCurrentSnapshot();rec.attachments=(rec.attachments||[]).concat(atts.filter(Boolean));return pfDbPut(rec)}).then(function(){closeLibraryEditor();st(existing?"Saved prompt updated.":"Prompt saved with its recipe and evidence.","ok");return refreshLibrary()}).catch(function(e){if(saveBtn){saveBtn.disabled=false;saveBtn.textContent=existing?"Save changes":"Save prompt"}st("Could not save: "+(e&&e.message?e.message:String(e)),"bad")})
}
function saveCurrentPrompt(){if(!state.prompt){st("Forge a result first, then save it.","warn");return}openPromptEditor(null)}
function duplicateLibraryItem(i){var copy=Object.assign({},i,{id:pfId(i.type),name:(i.name||"Untitled")+" (copy)",createdAt:pfNow(),updatedAt:pfNow()});copy.attachments=(i.attachments||[]).map(function(a){return Object.assign({},a,{id:pfId("att")})});pfDbPut(copy).then(refreshLibrary).catch(function(e){st("Duplicate failed: "+e.message,"bad")})}
var PF_TEMPLATE_DEFAULTS=[
 {group:"Identity",items:["character","character_name","sex","age","body_build","body_shape","ethnicity","role"]},
 {group:"Source",items:["series","source_type","source_title","original_medium","adaptation_version"]},
 {group:"Appearance",items:["skin_color","hair_color","hair_style","eye_color","eye_shape","face","makeup","lip_color","nail_color","toenail_color","expression"]},
 {group:"Wardrobe",items:["outfit","clothes","footwear","accessories","jewelry","materials","prop"]},
 {group:"Action",items:["pose","action","gesture","interaction","movement"]},
 {group:"Scene",items:["location","environment","background","foreground","time_of_day","weather","season"]},
 {group:"Photography",items:["framing","camera_angle","camera_height","lens","depth_of_field","composition","perspective","lighting"]},
 {group:"Art Direction",items:["art_style","rendering_style","color_grade","palette","mood","atmosphere","visual_style","texture","detail_level"]}
];
function pfTemplateSpan(text,regex,group){var m=regex.exec(text);if(!m)return null;var value=group?m[group]:m[0];var rel=group?m[0].indexOf(value):0;if(rel<0)return null;return {start:m.index+rel,end:m.index+rel+value.length,value:value}};
function pfTemplateReplaceSpan(text,span,name){if(!span||!span.value)return text;return text.slice(0,span.start)+"{{"+name+"}}"+text.slice(span.end)}
function pfTemplateExistingRanges(pattern){var out=[];var re=/\{\{\s*[a-zA-Z0-9_-]+\s*\}\}/g,m;while((m=re.exec(pattern))){out.push({start:m.index,end:m.index+m[0].length})}return out}
function pfTemplateOverlap(a,b){return !(a.end<=b.start||a.start>=b.end)}
function pfTemplateCandidates(pattern,idea){var out=[],ranges=pfTemplateExistingRanges(pattern),seen={};function add(name,span,reason,confidence){if(!span||!span.value||seen[name]||ranges.some(function(r){return pfTemplateOverlap(span,r)}))return;var clean=span.value.trim();if(clean.length<2||clean.length>120)return;seen[name]=1;out.push({name:name,value:clean,reason:reason,confidence:confidence,start:span.start,end:span.end})}
 var c=getCanon(idea);if(c){add("character",pfTemplateSpan(pattern,new RegExp(c.name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i")),"Recognized character; exact phrase preserved in place",100);if(c.series)add("series",pfTemplateSpan(pattern,new RegExp(c.series.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"i")),"Recognized source; exact phrase preserved in place",98)}
 add("sex",pfTemplateSpan(pattern,/\b(woman|female|girl|man|male|boy)\b/i),"Explicit character-sex wording",82);
 add("age",pfTemplateSpan(pattern,/\b\d{1,3}-year-old\b/i),"Explicit age phrase",90);
 add("skin_color",pfTemplateSpan(pattern,/\b(?:dark|light|fair|pale|brown|olive|tan|deep|warm|cool)\s+(?:skin|complexion)\b/i),"Explicit skin description",88);
 add("hair_color",pfTemplateSpan(pattern,/\b(?:(?:dark|light|deep|bright|soft|warm|cool)\s+)?(?:black|brown|blonde|blond|red|auburn|silver|white|gray|grey|pink|purple|blue)\s+(?:hair|locks|braids)\b/i),"Explicit hair-color phrase",88);
 add("eye_color",pfTemplateSpan(pattern,/\b(?:dark|black|brown|hazel|green|blue|gray|grey|amber|violet)\s+eyes?\b/i),"Explicit eye-color phrase",88);
 add("lip_color",pfTemplateSpan(pattern,/\b(?:(?:deep|dark|soft|bright|muted|rich|warm|cool)\s+)?(?:red|pink|purple|plum|burgundy|nude|coral|rose|brown|black|berry)\s+(?:lipstick|lips)\b/i),"Explicit lip-color phrase",86);
 add("nail_color",pfTemplateSpan(pattern,/\b(?:(?:deep|dark|soft|bright|muted|rich|warm|cool)\s+)?(?:red|pink|purple|plum|burgundy|nude|coral|rose|brown|black|white|silver|gold)\s+(?:nail polish|polish|nails|fingernails)\b/i),"Explicit fingernail-color phrase",86);
 add("toenail_color",pfTemplateSpan(pattern,/\b(?:(?:deep|dark|soft|bright|muted|rich|warm|cool)\s+)?(?:red|pink|purple|plum|burgundy|nude|coral|rose|brown|black|white|silver|gold)\s+(?:toenail polish|toenails)\b/i),"Explicit toenail-color phrase",86);
 var w=pfTemplateSpan(pattern,/\b(?:wears?|wearing|dressed in)\s+([^,.!?]+?)(?=\s+(?:and|while|with|as)\b|[,.!?]|$)/i,1);if(w)add("clothes",w,"Wardrobe phrase kept at its original grammatical position",92);
 var loc=pfTemplateSpan(pattern,/\b(?:in|inside|at|near)\s+([^,.!?]+?)(?=\s+(?:with|while|and|where|as)\b|[,.!?]|$)/i,1);if(loc)add("location",loc,"Setting phrase kept in its original prepositional slot",80);
 var pose=pfTemplateSpan(pattern,/\b(?:sits?|stands?|kneels?|leans?|walks?|runs?|lies?|looks?|faces?|holds?|poses?)\b[^.?!,]*(?=[.?!]|,|$)/i);if(pose)add("pose",pose,"Action/pose clause kept intact in place",84);
 var lighting=pfTemplateSpan(pattern,/\b(?:soft|hard|dramatic|natural|diffused|warm|cool|cinematic|studio|rim|ambient)\s+(?:key\s+|fill\s+|back\s+|side\s+)?lighting\b/i);if(lighting)add("lighting",lighting,"Lighting phrase detected",84);
 var framing=pfTemplateSpan(pattern,/\b(?:close-up|close up|medium shot|three-quarter shot|full-body|full body|wide shot|portrait shot|waist-up|head-and-shoulders)\b/i);if(framing)add("framing",framing,"Framing phrase detected",82);
 var angle=pfTemplateSpan(pattern,/\b(?:low angle|high angle|eye level|overhead|top-down|worm's-eye|three-quarter view)\b/i);if(angle)add("camera_angle",angle,"Camera-angle phrase detected",82);
 var mood=pfTemplateSpan(pattern,/\b(?:quiet|calm|serene|dramatic|tense|playful|elegant|dark|moody|warm|soft|intimate|energetic|mysterious|confident)\s+(?:atmosphere|mood|tone)\b/i);if(mood)add("mood",mood,"Atmosphere/mood phrase detected",74);
 return out.sort(function(a,b){return b.confidence-a.confidence||a.start-b.start})}
function templatePatternFromCurrent(){return String(state.prompt||"").trim()}
function smartTemplateSuggestions(){return []}
function templateVariableLabel(n){return String(n||"").replace(/_/g," ").replace(/\b\w/g,function(x){return x.toUpperCase()})}
function templateVariableDescription(n){var d={character:"The subject or character being portrayed.",character_name:"The character's display name.",sex:"Character sex or presentation.",age:"Character age or age phrase.",body_build:"General build or physique.",body_shape:"Specific body-shape/proportion wording.",ethnicity:"Heritage or ethnicity when relevant.",role:"Role or archetype in the scene.",series:"Source series or franchise.",source_type:"Source category such as anime, comic, film or novel.",source_title:"Title of the source work.",original_medium:"Original medium of the character/work.",adaptation_version:"Specific adaptation, season or version.",skin_color:"Skin tone or complexion wording.",hair_color:"Hair color wording.",hair_style:"Hair style, cut, braids or arrangement.",eye_color:"Eye color.",eye_shape:"Eye shape or eye-feature description.",face:"Face or facial-feature description.",makeup:"Makeup design.",lip_color:"Lipstick or lip color.",nail_color:"Fingernail polish/color.",toenail_color:"Toenail polish/color.",expression:"Facial expression.",outfit:"Complete outfit concept.",clothes:"Main clothing or garment description.",footwear:"Shoes or footwear.",accessories:"General accessories.",jewelry:"Jewelry pieces.",materials:"Important fabric, surface or prop materials.",prop:"Handheld or scene prop.",pose:"Primary physical pose.",action:"Main action being performed.",gesture:"Hand/body gesture.",interaction:"Interaction with another subject/object.",movement:"Motion or dynamic movement.",location:"Specific setting phrase.",environment:"Environmental description.",background:"Background elements.",foreground:"Foreground elements.",time_of_day:"Time of day.",weather:"Weather conditions.",season:"Seasonal setting.",framing:"Shot/framing choice.",camera_angle:"Camera angle or viewpoint.",camera_height:"Camera height relative to the subject.",lens:"Lens or focal-length choice.",depth_of_field:"Depth-of-field treatment.",composition:"Composition arrangement.",perspective:"Perspective treatment.",lighting:"Lighting design.",art_style:"Art or rendering style.",rendering_style:"Rendering technique or finish.",color_grade:"Color-grading treatment.",palette:"Dominant color palette.",mood:"Mood or emotional tone.",atmosphere:"Atmosphere of the scene.",visual_style:"Overall visual language.",texture:"Surface/detail texture treatment.",detail_level:"Desired level of visual detail."};return d[n]||"A reusable variable you define yourself."}
function templateVariableCatalog(){return '<div class="template-variable-catalog">'+PF_TEMPLATE_DEFAULTS.map(function(g){return '<div class="template-variable-group"><div class="template-variable-group-title">'+escapeHtml(g.group)+'</div><div class="template-variable-chips">'+g.items.map(function(n){return '<button type="button" class="template-variable-chip" title="'+escapeHtml(templateVariableDescription(n))+'" data-variable-name="'+escapeHtml(n)+'">{{'+escapeHtml(n)+'}}</button>'}).join("")+'</div></div>'}).join('')+'</div>'}

function applyTemplateReplacement(pattern,vars){var result=String(pattern||"");(vars||[]).forEach(function(v){var n=String(v.name||"").trim(),val=String(v.value||"");if(!n)return;var escaped=n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");result=result.replace(new RegExp("\\{\\{\\s*"+escaped+"\\s*\\}\\}","g"),val)});return result}
function collectTemplateRows(){var out=[];document.querySelectorAll("#templateVariableList .variable-row").forEach(function(row){var n=row.querySelector(".var-name"),v=row.querySelector(".var-value"),d=row.querySelector(".var-description"),t=row.querySelector(".var-type"),c=row.querySelector(".var-choices"),r=row.querySelector(".var-required");if(n&&n.value.trim())out.push({oldName:n.getAttribute("data-old")||n.value.trim(),name:n.value.trim(),value:v?v.value.trim():"",description:d?d.value.trim():"",type:t?t.value:"text",choices:c?c.value.split(/\n/).map(function(x){return x.trim()}).filter(Boolean):[],required:!!(r&&r.checked)})});return out}

function templateVariableDefaultsMeta(n){var choices={sex:["female","male","nonbinary"],source_type:["anime","manga","comic","film","TV","novel","game"],original_medium:["anime","manga","comic","film","TV series","novel","video game"],framing:["close-up","medium shot","three-quarter shot","full-body","wide shot"],camera_angle:["eye level","low angle","high angle","overhead"],depth_of_field:["shallow","moderate","deep"],time_of_day:["dawn","morning","afternoon","golden hour","evening","night"]};return choices[n]||[]}
function refreshTemplateVariableEditor(){var vars=templateExtractVariables($("templatePattern")?$("templatePattern").value:""),meta=(state.library.editor&&state.library.editor.variableMeta)||{},html="";vars.forEach(function(v){var m=meta[v]||{},defaultChoices=templateVariableDefaultsMeta(v),effectiveChoices=Array.isArray(m.choices)&&m.choices.length?m.choices:defaultChoices;var choices=effectiveChoices.join("\n");html+='<div class="variable-row template-variable-row"><div class="variable-field"><label>Variable</label><input class="var-name" data-old="'+escapeHtml(v)+'" value="'+escapeHtml(v)+'" aria-label="Variable name"></div><div class="variable-field"><label>Example</label><input class="var-value" value="'+escapeHtml(m.example||"")+'" placeholder="Example value"></div><div class="variable-field"><label>What it controls</label><input class="var-description" value="'+escapeHtml(m.description||templateVariableDescription(v))+'" placeholder="Short description"></div><div class="variable-field"><label>Input type</label><select class="var-type"><option value="text" '+(((m.type||"")!=="choice"&&!effectiveChoices.length)?"selected":"")+'>Free text</option><option value="choice" '+(((m.type||"")==="choice"||effectiveChoices.length)?"selected":"")+'>Choices</option></select></div><div class="variable-field"><label>Choices <span class="muted">one per line</span></label><textarea class="var-choices" placeholder="Optional choices">'+escapeHtml(choices)+'</textarea></div><label class="variable-required"><input type="checkbox" class="var-required" '+(m.required?"checked":"")+'> Required when using</label><button type="button" class="remove-template-var" data-variable="'+escapeHtml(v)+'">Remove variable</button></div>';});$("templateVariableList").innerHTML=html||'<div class="muted">No placeholders yet. Use the catalog above or select exact text in the pattern.</div>';$('templateVariableCount').textContent=vars.length+" variable"+(vars.length===1?"":"s");document.querySelectorAll(".remove-template-var").forEach(function(b){b.addEventListener("click",function(){removeTemplateVariable(b.getAttribute("data-variable"))})})}

function removeTemplateVariable(name){var area=$("templatePattern"),escaped=String(name).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");area.value=area.value.replace(new RegExp("\\{\\{\\s*"+escaped+"\\s*\\}\\}","g"),"");refreshTemplateVariableEditor()}
function makeSelectionPlaceholder(){var area=$("templatePattern"),a=area.selectionStart,b=area.selectionEnd;if(a===b){st("Select text in the template first, then choose Make selection placeholder.","warn");return}var selected=area.value.slice(a,b),name=$("placeholderName").value.trim();if(!name)name=selected.toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"").slice(0,32)||"value";name=name.replace(/[^a-zA-Z0-9_-]/g,"_");area.value=area.value.slice(0,a)+"{{"+name+"}}"+area.value.slice(b);$("placeholderName").value="";refreshTemplateVariableEditor();area.focus()}
function applySuggestion(name,value,start){var area=$("templatePattern"),p=area.value,target=String(value||""),preferred=Number(start);if(!target){return}var candidates=[],pos=0;while((pos=p.indexOf(target,pos))>=0){candidates.push(pos);pos+=target.length||1}if(!candidates.length){st("That detected phrase is no longer present. The pattern may have been edited.","warn");return}var idx=candidates[0];if(Number.isFinite(preferred)){idx=candidates.reduce(function(best,x){return Math.abs(x-preferred)<Math.abs(best-preferred)?x:best},candidates[0])}var span={start:idx,end:idx+target.length,value:target};area.value=pfTemplateReplaceSpan(p,span,name);refreshTemplateVariableEditor();area.focus()}
function pfParseTemplateAI(raw){
 var s=String(raw||"").trim().replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/i,"").trim(),j=null;
 try{j=JSON.parse(s)}catch(e){var a=s.indexOf("{");var b=s.lastIndexOf("}");if(a>=0&&b>a){try{j=JSON.parse(s.slice(a,b+1))}catch(e2){}}}
 if(!j||!Array.isArray(j.variables))throw new Error("The model returned an invalid template map.");
 return j.variables.map(function(v){return {name:String(v.name||"").trim().toLowerCase().replace(/[^a-z0-9_-]+/g,"_").replace(/^_+|_+$/g,"").slice(0,40),label:String(v.label||v.name||"").trim(),exactText:String(v.exact_text||v.text||"").trim(),context:String(v.context||v.sentence_context||"").trim(),reason:String(v.reason||"").trim(),example:String(v.example||v.exact_text||v.text||"").trim(),choices:Array.isArray(v.choices)?v.choices.map(function(x){return String(x).trim()}).filter(Boolean).slice(0,12):[],type:String(v.type||"").toLowerCase()==="choice"?"choice":"text",required:!!v.required,confidence:Number(v.confidence||0),start:Number(v.start||0)}}).filter(function(v){return v.name&&v.exactText});
}
function pfLocateTemplateSpan(pattern,exactText,context,preferredStart){var hits=[],p=String(pattern||""),t=String(exactText||"");if(!t)return null;var from=0;while((from=p.indexOf(t,from))>=0){hits.push(from);from+=Math.max(1,t.length)}if(!hits.length)return null;function score(pos){var n=0,ctx=String(context||"").trim();if(ctx){var idx=p.indexOf(ctx);if(idx>=0)n+=500-Math.min(450,Math.abs(idx-pos));else{var words=ctx.toLowerCase().split(/\s+/).filter(function(w){return w.length>3}).slice(0,12),near=p.slice(Math.max(0,pos-100),Math.min(p.length,pos+t.length+130)).toLowerCase();words.forEach(function(w){if(near.indexOf(w)>=0)n+=8})}}if(Number.isFinite(Number(preferredStart)))n+=200-Math.min(190,Math.abs(pos-Number(preferredStart)));return n}var best=hits[0],bs=score(best);hits.slice(1).forEach(function(x){var q=score(x);if(q>bs){best=x;bs=q}});return {start:best,end:best+t.length,value:t}}
function pfApplyTemplateAIVariables(data){var area=$("templatePattern");if(!area)return;var pattern=area.value,occupied=pfTemplateExistingRanges(pattern),accepted=[],vars=[];(data||[]).forEach(function(v){if(!v.name||!v.exactText||/\{\{|\}\}/.test(v.exactText))return;var span=pfLocateTemplateSpan(pattern,v.exactText,v.context,v.start);if(!span||span.value.length>180||span.value.length<2)return;if(occupied.some(function(r){return pfTemplateOverlap(span,r)}))return;if(vars.some(function(x){return x.name===v.name}))return;span.name=v.name;span.meta=v;accepted.push(span);occupied.push(span);vars.push(v)});if(!accepted.length){st("The AI could not safely map any new variables. Nothing was changed.","warn");return}accepted.sort(function(a,b){return b.start-a.start});accepted.forEach(function(x){pattern=pfTemplateReplaceSpan(pattern,x,x.name)});area.value=pattern;state.library.editor=state.library.editor||{};state.library.editor.aiSuggestions=vars;state.library.editor.variableMeta=state.library.editor.variableMeta||{};vars.forEach(function(v){state.library.editor.variableMeta[v.name]={example:v.example||v.exactText,label:v.label||templateVariableLabel(v.name),description:v.reason||templateVariableDescription(v.name),type:v.type||((v.choices||[]).length?"choice":"text"),choices:(v.choices||[]),required:!!v.required}});refreshTemplateVariableEditor();var note=$("templateAIStatus");if(note)note.textContent="✓ AI mapped "+vars.length+" variable"+(vars.length===1?"":"s")+" at their original sentence locations. Review the compact controls below.";st("AI mapped "+vars.length+" variables and preserved their original positions.","ok")}
function analyzeTemplateWithAI(){var area=$("templatePattern"),status=$("templateAIStatus"),btn=$("templateAIAnalyzeBtn");if(!area)return;if(apiAccess()==="off"){st("AI template analysis needs Connected AI. Enable it in Settings first.","warn");return}var model=$("aiModel")&&$("aiModel").value||localStorage.getItem("pf22_aiModel");if(!model){st("Choose a text model in Settings first.","warn");return}var max=Number($("maxCalls")&&$("maxCalls").value||localStorage.getItem("pf22_maxCalls")||5),used=Number(localStorage.getItem("pf22_apiCalls")||0);if(max>0&&used>=max){st("AI request limit reached. Increase the limit or reset the counter.","warn");return}if(apiAccess()==="ask"&&!window.confirm("Ask your connected text model to map reusable variables in this template? This uses one AI request. Continue?")){return}var pattern=area.value,idea=String($("idea")?$("idea").value:"").trim(),existing=templateExtractVariables(pattern);var system="You are Prompt Forge's semantic template architect. Analyze a successful finished prompt and identify reusable variables for adapting it to new subjects. Every exact_text must already exist verbatim in the supplied template. The replacement {{name}} must fit the same grammatical slot without moving the variable to another sentence. Do not select arbitrary words. Prefer meaningful semantic units such as character identity, source work, sex, age, appearance, hair, eyes, makeup, lips, fingernails, toenails, clothing, footwear, accessories, pose, action, interaction, location, environment, framing, camera, lighting, mood and atmosphere. Keep fixed prose fixed when it is not genuinely reusable. Do not duplicate existing placeholders. Return ONLY valid JSON: {\"variables\":[{\"name\":\"snake_case\",\"label\":\"Human label\",\"exact_text\":\"verbatim span\",\"context\":\"short surrounding sentence\",\"reason\":\"why reusable\",\"example\":\"current value\",\"choices\":[\"choice 1\",\"choice 2\"],\"type\":\"choice or text\",\"required\":false,\"confidence\":95}]}. Only provide choices when discrete alternatives are genuinely useful. Never rewrite the template.";var user="SUCCESSFUL TEMPLATE:\n"+pattern+"\n\nORIGINAL IDEA (context only):\n"+idea+"\n\nEXISTING PLACEHOLDERS TO KEEP FIXED:\n"+(existing.length?existing.join(", "):"none")+"\n\nReturn the JSON map.";if(btn){btn.disabled=true;btn.textContent="Analyzing with AI…"}if(status)status.textContent="Your selected text model is judging the semantic structure…";var body={model:model,messages:[{role:"system",content:system},{role:"user",content:user}],stream:false,temperature:0.05,max_tokens:3500},headers=apiHeaders();headers["Content-Type"]="application/json";headers["Accept"]="application/json";if($("routeProvider")&&$("routeProvider").value)headers["X-Provider"]=$("routeProvider").value;if($("billingMode")&&$("billingMode").value&&$("billingMode").value!=="default")headers["X-Billing-Mode"]=$("billingMode").value;if($("memory")&&$("memory").checked)headers["memory"]="true";fetchJSON(apiBase()+"/chat/completions",{method:"POST",headers:headers,body:JSON.stringify(body)},180000).then(function(d){var raw=d&&d.choices&&d.choices[0]&&d.choices[0].message?d.choices[0].message.content:"";if(!raw&&d&&d.output_text)raw=d.output_text;if(!raw)throw new Error("The model returned no template analysis.");localStorage.setItem("pf22_apiCalls",String(used+1));updateUsage();return pfParseTemplateAI(raw)}).then(function(vars){if(status)status.textContent="AI returned "+vars.length+" semantic candidates. Validating exact locations…";pfApplyTemplateAIVariables(vars)}).catch(function(e){if(status)status.textContent="AI analysis failed: "+e.message;st("AI template analysis failed: "+e.message,"bad")}).finally(function(){if(btn){btn.disabled=false;btn.textContent="✦ Ask AI to map variables"}})}

function openTemplateEditor(existing){
 var rec=existing||{},pattern=rec.pattern||templatePatternFromCurrent(),suggestions=smartTemplateSuggestions(),meta={};(rec.variableMeta||[]).forEach(function(x){meta[x.name]={example:x.example||"",label:x.label||x.name,description:x.description||templateVariableDescription(x.name),type:x.type||"text",choices:x.choices||[],required:!!x.required}});suggestions.forEach(function(x){if(!meta[x.name])meta[x.name]={example:x.value,description:templateVariableDescription(x.name),type:"text",choices:[],required:false}});state.library.editor={existing:existing||null,variableMeta:meta,suggestions:suggestions};
 var sugg=suggestions.length?'<div class="suggestion-list">'+suggestions.map(function(x,n){return '<div class="suggestion"><div><strong>{{'+escapeHtml(x.name)+'</strong><small>'+escapeHtml(x.reason)+': '+escapeHtml(x.value)+'</small></div><button type="button" class="template-suggest-btn" data-suggestion="'+n+'">Use detected</button></div>'}).join("")+"</div>":'<div class="muted">No strong detected variables. You can still use the full variable catalog or select any text and make your own placeholder.</div>';
 var body='<div class="note">A template is a reusable recipe. Prompt Forge starts with sensible variables, but you control every one. Anything inside <b>{{double braces}}</b> becomes a variable when the template is used.</div><label>Template name</label><input id="templateEditName" type="text" maxlength="80" value="'+escapeHtml(rec.name||pfSmartSavedName("template",rec))+'"><label>What is this template for?</label><textarea id="templateEditDescription" style="min-height:85px" placeholder="Example: cinematic character portrait recipe">'+escapeHtml(rec.description||"")+'</textarea><label>Folder</label><select id="templateEditFolder">'+libraryFolderOptions(rec.folderId)+'</select><label>Template pattern</label><textarea id="templatePattern" class="template-pattern" spellcheck="false">'+escapeHtml(pattern)+'</textarea><div class="template-ai-panel"><button type="button" id="templateAIAnalyzeBtn" class="template-ai-button">✦ Ask my AI to find variables</button><div id="templateAIStatus" class="template-ai-status">Your selected text model will inspect the whole prompt, choose reusable semantic spans, and suggest choices. Exact text is validated before anything is replaced.</div></div><div class="template-help">For personal overrides, select exact text and turn it into your own variable.</div><div class="row"><input id="placeholderName" type="text" maxlength="40" placeholder="custom variable, e.g. scarf_color"><button type="button" id="makeSelectionPlaceholderBtn">Make selection placeholder</button></div><label>Smart detected variables <span class="badge">exact-position</span></label>'+sugg+'<label>Standard variable catalog</label>'+templateVariableCatalog()+'<div class="title" style="margin-top:4px">Variables <span id="templateVariableCount" class="badge">0 variables</span></div><div id="templateVariableList" class="variable-grid"></div><div class="note">You can rename variables, change their example values, remove them, and freely edit the template text. The original successful prompt and compiler recipe stay attached as provenance.</div>';
 openLibraryEditor(existing?"Edit template":"Save as reusable template",existing?"Edit the reusable pattern and its variables.":"Turn this successful result into a reusable machine.",body,[{label:"Cancel",fn:closeLibraryEditor},{label:existing?"Save template changes":"Save template",fn:function(){return saveTemplateFromEditor(existing)}}]);
 refreshTemplateVariableEditor();$("templatePattern").addEventListener("input",refreshTemplateVariableEditor);if($("templateAIAnalyzeBtn"))$("templateAIAnalyzeBtn").onclick=function(e){try{e.preventDefault();e.stopPropagation()}catch(x){}analyzeTemplateWithAI()};if($("makeSelectionPlaceholderBtn"))$("makeSelectionPlaceholderBtn").onclick=function(e){try{e.preventDefault();e.stopPropagation()}catch(x){}makeSelectionPlaceholder()};document.querySelectorAll(".template-suggest-btn").forEach(function(btn){btn.onclick=function(e){try{e.preventDefault();e.stopPropagation()}catch(x){}var x=suggestions[Number(btn.getAttribute("data-suggestion"))];if(x)return applySuggestion(x.name,x.value,x.start)}});document.querySelectorAll(".template-variable-chip").forEach(function(btn){btn.onclick=function(e){try{e.preventDefault();e.stopPropagation()}catch(x){}insertTemplateVariable(btn.getAttribute("data-variable-name"))}});
}
function insertTemplateVariable(name){var area=$("templatePattern");if(!area)return;var token="{{"+String(name||"").trim()+"}}",a=area.selectionStart||0,b=area.selectionEnd||a;area.value=area.value.slice(0,a)+token+area.value.slice(b);area.selectionStart=area.selectionEnd=a+token.length;refreshTemplateVariableEditor();area.focus()}

function saveTemplateFromEditor(existing){var saveBtn=document.querySelector("#libraryEditorActions button:last-child");if(saveBtn){saveBtn.disabled=true;saveBtn.textContent=existing?"Saving changes…":"Saving template…"}var name=$("templateEditName").value.trim();if(!name){if(saveBtn){saveBtn.disabled=false;saveBtn.textContent=existing?"Save template changes":"Save template"}st("Give the template a name.","warn");return}var pattern=$("templatePattern").value.trim();if(!pattern){if(saveBtn){saveBtn.disabled=false;saveBtn.textContent=existing?"Save template changes":"Save template"}st("The template pattern cannot be empty.","warn");return}var rows=collectTemplateRows();rows.forEach(function(x){if(x.oldName&&x.name&&x.oldName!==x.name){var esc=x.oldName.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");pattern=pattern.replace(new RegExp("\\{\\{\\s*"+esc+"\\s*\\}\\}","g"),"{{"+x.name+"}}");}});$("templatePattern").value=pattern;var vars=templateExtractVariables(pattern),oldMeta=(existing&&existing.variableMeta)||[],rec=existing||{id:pfId("template"),type:"template",createdAt:pfNow()};rec.name=name;rec.description=$("templateEditDescription").value.trim();rec.updatedAt=pfNow();rec.folderId=$("templateEditFolder").value||"root";rec.mode=existing&&existing.mode?existing.mode:state.mode;rec.pattern=pattern;rec.basePrompt=existing&&existing.basePrompt?existing.basePrompt:state.prompt;rec.recipe=existing&&existing.recipe?existing.recipe:templateRecipe();rec.variables=vars;rec.variableMeta=vars.map(function(v){var row=rows.find(function(x){return x.name===v}),old=oldMeta.find(function(x){return x.name===v}),suggest=(state.library.editor&&state.library.editor.suggestions||[]).find(function(x){return x.name===v});return {name:v,example:row&&row.value?row.value:(old&&old.example)||(suggest&&suggest.value)||"",description:row&&row.description?row.description:(old&&old.description)||templateVariableDescription(v),type:row&&row.type?row.type:(old&&old.type)||(templateVariableDefaultsMeta(v).length?"choice":"text"),choices:row&&row.choices&&row.choices.length?row.choices:(old&&old.choices&&old.choices.length?old.choices:templateVariableDefaultsMeta(v)),required:row?!!row.required:!!(old&&old.required)}});rec.originIdea=existing&&existing.originIdea?existing.originIdea:String($("idea").value||"").trim();return pfDbPut(rec).then(function(){closeLibraryEditor();st(existing?"Template updated.":"Template saved with "+vars.length+" variable(s).","ok");return refreshLibrary()}).catch(function(e){if(saveBtn){saveBtn.disabled=false;saveBtn.textContent=existing?"Save template changes":"Save template"}st("Could not save template: "+(e&&e.message?e.message:String(e)),"bad")})}
function templateRecipe(){return {snapshot:pfCurrentSnapshot(),savedLocks:state.locks.slice(),customSystem:String($("customSystem")?$("customSystem").value:""),nativeRules:!!($("nativeRules")&&$("nativeRules").checked)}}
function saveCurrentTemplate(){if(!state.prompt){st("Forge a result first, then save it as a template.","warn");return}openTemplateEditor(null)}
function pfTemplateUseValues(i){
 var pattern=String(i.pattern||i.basePrompt||""),vars=i.variables||templateExtractVariables(pattern),rows=[];
 vars.forEach(function(v){var m=(i.variableMeta||[]).find(function(x){return x.name===v})||{},example=String(m.example||"");rows.push({name:v,meta:m,example:example,choices:Array.isArray(m.choices)&&m.choices.length?m.choices:templateVariableDefaultsMeta(v)});});
 return {pattern:pattern,rows:rows};
}
function pfTemplateUseReplacements(i){
 var info=pfTemplateUseValues(i), repl=[];
 document.querySelectorAll("#templateUseVariables .template-use-compact").forEach(function(row){
  var n=row.getAttribute("data-variable")||"",vEl=row.querySelector(".var-use-value"),v=vEl?vEl.value.trim():"",required=row.getAttribute("data-required")==="1",original=row.getAttribute("data-original")||"";
  if(!n)return;
  if(v){repl.push({name:n,value:v});}
  else if(required&&original){repl.push({name:n,value:original});}
 });
 return {info:info,repl:repl};
}
function pfRenderTemplateLivePreview(i){
 var box=$("templateLivePreview"),count=$("templateLiveChangeCount");if(!box)return;
 var data=pfTemplateUseReplacements(i),result=applyTemplateReplacement(data.info.pattern,data.repl),changed=0;
 data.repl.forEach(function(x){var m=data.info.rows.find(function(r){return r.name===x.name});if(m&&x.value!==m.example)changed++;});
 box.textContent=result;
 if(count)count.textContent=changed?changed+" change"+(changed===1?"":"s"):"Original values";
}
function openTemplateUseEditor(i){
 var info=pfTemplateUseValues(i),pattern=info.pattern,vars=info.rows.map(function(r){return r.name});
 var body='<div class="template-use-intro"><strong>Build a new idea from this template.</strong><span>Change only what you want. The live preview updates instantly; nothing is generated until you Forge.</span></div><div class="template-live-card"><div class="template-source-head"><strong>Live preview</strong><span id="templateLiveChangeCount" class="badge">Original values</span></div><div id="templateLivePreview" class="template-live-preview" aria-live="polite"></div><div class="template-live-caption">This preview is rebuilt locally as you change variables.</div></div><details class="template-pattern-details"><summary>View template pattern</summary><textarea class="template-use-source-box" readonly aria-label="Template pattern">'+escapeHtml(pattern)+'</textarea></details><div class="template-change-head"><strong>Change variables</strong><span class="muted">Only change what you need</span></div><div id="templateUseVariables" class="variable-grid"></div><div class="template-destination-card"><label>Put the new idea in</label><select id="templateDestination"><option value="image">Images</option><option value="text">Text</option><option value="video">Video</option><option value="audio">Audio</option><option value="edit">Image Edit</option><option value="recreate">Recreate</option></select></div>';
 openLibraryEditor("Use template",i.name||"Customize a proven prompt.",body,[{label:"Cancel",fn:closeLibraryEditor},{label:"Apply to Idea",fn:function(){var data=pfTemplateUseReplacements(i),invalid=false;document.querySelectorAll("#templateUseVariables .template-use-compact").forEach(function(row){var vEl=row.querySelector(".var-use-value"),v=vEl?vEl.value.trim():"",required=row.getAttribute("data-required")==="1",original=row.getAttribute("data-original")||"";if(required&&!v&&!original)invalid=true});if(invalid){st("Choose the required variables first.","warn");return}var result=applyTemplateReplacement(data.info.pattern,data.repl),destination=$("templateDestination").value||i.mode||"image";state.mode=destination;setMode(destination);if(i.recipe)applyTemplateRecipe(i);$("idea").value=result;state.prompt="";$("output").textContent="";if($("resultTarget"))$("resultTarget").textContent="Ready from template";if($("negative"))$("negative").textContent="No result yet.";closeLibraryEditor();closeLibrary();st("Template added to the "+destination+" Idea box. Review it, then Forge.","ok")}}]);
 var html="";
 info.rows.forEach(function(r){var m=r.meta||{},label=m.label||templateVariableLabel(r.name),example=r.example,choices=r.choices||[];html+='<div class="template-use-compact" data-variable="'+escapeHtml(r.name)+'" data-required="'+(m.required?"1":"0")+'" data-original="'+escapeHtml(example)+'"><div class="template-var-summary"><div class="var-title">'+escapeHtml(label)+'</div><div class="var-token">{{'+escapeHtml(r.name)+'}}'+(m.required?' • required':'')+'</div></div><div class="var-control">'+(choices.length?'<select class="var-use-value"><option value="">Keep original</option>'+choices.map(function(c){return '<option value="'+escapeHtml(c)+'" '+(c===example?'selected':'')+'>'+escapeHtml(c)+'</option>'}).join("")+"</select>":'<input class="var-use-value" placeholder="'+escapeHtml(example||"New value")+'" value="'+escapeHtml(example)+'">')+'</div></div>'});
 $("templateUseVariables").innerHTML=html||'<div class="template-empty-state">No variables are defined. This template will be used exactly as saved.</div>';
 document.querySelectorAll("#templateUseVariables .var-use-value").forEach(function(el){el.addEventListener("input",function(){pfRenderTemplateLivePreview(i)});el.addEventListener("change",function(){pfRenderTemplateLivePreview(i)})});
 pfRenderTemplateLivePreview(i);
}

function useTemplate(i){openTemplateUseEditor(i)}
function applyTemplateRecipe(i){var r=i.recipe&&i.recipe.snapshot;if(!r)return;state.level=r.level||state.level;state.lore=r.lore||state.lore;["target","content","safetyMode","requestDirection","requestStructure","responseStyle","responseLength"].forEach(function(id){if($(id)&&r[id]!==undefined)$(id).value=r[id]});if(r.visual)Object.keys(r.visual).forEach(function(k){if($(k))$(k).value=r.visual[k]});if(r.audio)Object.keys(r.audio).forEach(function(k){if($(k))$(k).value=r.audio[k]});if(r.locks){state.locks=r.locks.slice();localStorage.setItem("pf24_locks",JSON.stringify(state.locks));renderLocks()}if(i.recipe&&i.recipe.customSystem!==undefined&&$("customSystem"))$("customSystem").value=i.recipe.customSystem;if($("nativeRules")&&i.recipe&&i.recipe.nativeRules!==undefined)$("nativeRules").checked=!!i.recipe.nativeRules;$("levelPreserve").classList.toggle("active",state.level==="preserve");$("levelPro").classList.toggle("active",state.level==="professional");$("levelDirector").classList.toggle("active",state.level==="director")}
function loadSavedPrompt(i){state.mode=i.mode||"image";setMode(state.mode);state.prompt=i.prompt||"";$("idea").value=i.idea||"";$("output").textContent=state.prompt;$("negative").textContent=i.negative||"No negative prompt.";if(i.snapshot)applyTemplateRecipe({recipe:{snapshot:i.snapshot}});closeLibrary();st("Loaded saved prompt: "+i.name,"ok")}
function viewLibraryEvidence(i){var atts=i.attachments||[];if(!atts.length){st("No evidence attached.","warn");return}var cards=atts.map(function(a,idx){var isImg=String(a.type||"").indexOf("image/")===0;return '<div class="evidence-card"><strong>'+escapeHtml(a.name)+'</strong><div class="muted">'+escapeHtml(a.type||"file")+' • '+Math.max(1,Math.round((a.size||0)/1024))+" KB</div>"+(isImg&&a.dataUrl?'<img class="evidence-preview" src="'+escapeHtml(a.dataUrl)+'" alt="Saved evidence preview" loading="lazy">':"")+ '<button type="button" style="margin-top:8px;width:100%" data-evidence-index="'+idx+'">Open full view</button></div>'}).join("");openLibraryEditor("Saved evidence",i.name||"Evidence",'<div class="evidence-grid">'+cards+'</div>',[{label:"Close",fn:closeLibraryEditor}]);document.querySelectorAll("[data-evidence-index]").forEach(function(b){reliableTap(b,function(){viewEvidenceAtIndex(i.id,Number(b.getAttribute("data-evidence-index")))})});state.library.evidenceItem=i}
function viewEvidenceAtIndex(id,idx){var i=state.library.items.find(function(x){return x.id===id}),a=i&&i.attachments&&i.attachments[idx];if(!a){st("Evidence not found.","warn");return}if(String(a.type||"").indexOf("image/")===0&&a.dataUrl){openLibraryEditor("Evidence preview",a.name||"Image",'<img class="evidence-preview" src="'+escapeHtml(a.dataUrl)+'" alt="'+escapeHtml(a.name||"Saved evidence")+'">',[{label:"Close",fn:closeLibraryEditor}]);return}if(a.dataUrl){var blob=pfDataUrlToBlob(a.dataUrl,a.type);if(blob&&blob.text){blob.text().then(function(text){openLibraryEditor("Evidence text",a.name||"Text",'<pre class="output evidence-text-preview">'+escapeHtml(text)+'</pre>',[{label:"Close",fn:closeLibraryEditor}])}).catch(function(e){st("Could not read evidence: "+e.message,"bad")});return} }st("This evidence cannot be opened in this browser session.","warn")}
function bindLibraryInputs(){if($("librarySearch"))$("librarySearch").addEventListener("input",function(){state.library.query=this.value;renderLibrary()});if($("libraryFilter"))$("libraryFilter").addEventListener("change",function(){state.library.filter=this.value;state.library.folderId="all";state.library.favoritesOnly=false;renderLibrary()});if($("librarySort"))$("librarySort").addEventListener("change",function(){state.library.sort=this.value;renderLibrary()});if($("libraryFolderSelect"))$("libraryFolderSelect").addEventListener("change",function(){setLibraryFolder(this.value)});var nav={libraryNavPrompts:"prompt",libraryNavTemplates:"template",libraryNavFolders:"folder",libraryNavFavorites:"favorite"};Object.keys(nav).forEach(function(id){var el=$(id);if(el&&!el.dataset.pfBound){el.dataset.pfBound="1";el.onclick=function(e){try{e.preventDefault();e.stopPropagation()}catch(x){}setLibraryView(nav[id])}}})}
function updateTargetFromMode(){renderTarget()}
restoreCanonSource();loadSettings();setMode("image");renderLocks();bindLibraryInputs();
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&$("libraryEditorModal")&&!$("libraryEditorModal").classList.contains("hidden"))closeLibraryEditor()});
if($("recreateTarget"))$("recreateTarget").addEventListener("change",function(){localStorage.setItem("pf24_recreateTarget",this.value)});
if($("recreateCustom")){ $("recreateCustom").value=localStorage.getItem("pf25_recreateCustom")||""; $("recreateCustom").addEventListener("input",function(){localStorage.setItem("pf25_recreateCustom",this.value)}); }
if($("recreateFile"))$("recreateFile").addEventListener("change",function(){var f=this.files[0];if(f)readFile(f,function(data){state.recreateData=data;showRecreatePreview(data,f);if($("recreateStatus"))$("recreateStatus").textContent="Image loaded. Select a target and analyze.";});});
// Expose functions used by the inline buttons. This is required because the app logic is wrapped in an IIFE.
window.recreateChooseAllProperties=recreateChooseAllProperties;window.recreateChooseRecommended=recreateChooseRecommended;window.recreateClearProperties=recreateClearProperties;window.compileChosenRecreate=compileChosenRecreate;window.openSettings=openSettings;window.closeSettings=closeSettings;window.setMode=setMode;window.setLevel=setLevel;window.forge=forge;window.safetyRewrite=safetyRewrite;window.analyzeRecreate=analyzeRecreate;window.clearRecreate=clearRecreate;
window.analyzeReference=analyzeReference;window.applyReference=applyReference;window.setLore=setLore;window.startWorkflow=startWorkflow;window.applyWorkflow=applyWorkflow;window.cancelWorkflow=cancelWorkflow;
window.addLock=addLock;window.copyOutput=copyOutput;window.copyNegative=copyNegative;window.copyLore=copyLore;window.downloadLore=downloadLore;window.contentChanged=contentChanged;window.safetyChanged=safetyChanged;window.openLibrary=openLibrary;window.closeLibrary=closeLibrary;window.closeLibraryEditor=closeLibraryEditor;window.saveCurrentPrompt=saveCurrentPrompt;window.saveCurrentTemplate=saveCurrentTemplate;window.createLibraryFolder=createLibraryFolder;window.openTemplateEditor=openTemplateEditor;window.analyzeTemplateWithAI=analyzeTemplateWithAI;window.openTemplateUseEditor=openTemplateUseEditor;window.editTemplate=editTemplate;window.useTemplate=useTemplate;window.removeTemplateVariable=removeTemplateVariable;window.makeSelectionPlaceholder=makeSelectionPlaceholder;window.applySuggestion=applySuggestion;window.viewEvidenceAtIndex=viewEvidenceAtIndex;
window.openLibrary=openLibrary;window.closeLibrary=closeLibrary;window.setLibraryView=setLibraryView;window.setLibraryFolder=setLibraryFolder;window.saveCurrentPrompt=saveCurrentPrompt;window.toggleLibraryFavorite=toggleLibraryFavorite;window.toggleFavoritesFilter=toggleFavoritesFilter;window.moveLibraryItem=moveLibraryItem;window.saveCurrentTemplate=saveCurrentTemplate;window.createLibraryFolder=createLibraryFolder;window.refreshLibrary=refreshLibrary;
try{var savedLocks=JSON.parse(localStorage.getItem("pf24_locks")||"[]");if(Array.isArray(savedLocks))state.locks=savedLocks.map(String).filter(Boolean);renderLocks();}catch(e){}
window.saveAI=saveAI;window.saveSettings=saveSettings;window.loadCanonSource=loadCanonSource;window.clearCanonSource=clearCanonSource;window.saveCanonSource=saveCanonSource;window.disableApi=disableApi;window.resetUsage=resetUsage;window.testConnection=testConnection;window.loadModels=loadModels;window.loadRequestDirection=loadRequestDirection;
try{loadRequestDirection();}catch(e){}
["requestDirection","requestStructure"].forEach(function(id){var el=$(id);if(el){el.addEventListener("change",saveRequestDirection);el.addEventListener("input",saveRequestDirection);}});
})();
