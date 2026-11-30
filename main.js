'use strict';
const {Plugin, Modal, Notice, PluginSettingTab, Setting, MarkdownRenderChild}=require('obsidian');
const splitText=s=>s.replace(/\\n/g,'\n').split('\n');
function parse(source){
 const people=new Map(), events=[], stack=[]; let title='', numbering=false, bottom=false, n=0, spacing=0, font='', lifeSolid=false;
 function person(id,label=id,kind='participant'){id=id.trim();if(!id)throw Error('Missing participant');if(!people.has(id))people.set(id,{id,label,kind});}
 for(const [i,raw] of source.split(/\r?\n/).entries()){
 const s=raw.trim(); if(!s||s.startsWith('#')||s.startsWith('//')||s==='@sequence')continue;
 let m; try{
 if((m=s.match(/^title\s+(.+)$/)))title=m[1];
 else if((m=s.match(/^autonumber(?:\s+(off|\d+))?$/))){numbering=m[1]!=='off';if(m[1]&&numbering)n=Number(m[1])-1;}
 else if((m=s.match(/^space(?:\s+(\d+))?$/)))events.push({type:'space',size:Math.min(100,Number(m[1]||1))});
 else if((m=s.match(/^divider\s+(.+)$/)))events.push({type:'divider',label:m[1]});
 else if((m=s.match(/^participantspacing\s+(\d+)$/)))spacing=Math.min(500,Number(m[1]));
 else if((m=s.match(/^fontfamily\s+(.+)$/)))font=m[1]==='mono'?'monospace':m[1];
 else if(s==='lifelinestyle solid')lifeSolid=true;
 else if(s==='bottomparticipants')bottom=true;
 else if((m=s.match(/^(participant|rparticipant|actor|database|boundary|control|entity)\s+(?:"([^"]+)"\s+as\s+([^\s]+)|([^\s]+))$/))){person(m[3]||m[4],m[2]||m[4],m[1]);}
 else if((m=s.match(/^(.+?)\s*(<-->|<->|-->>|-->|->>|->|<<--|<--|<<-|<-)\s*(.+?)\s*:\s*(.*)$/))){let [,a,arrow,b,label]=m;a=a.trim();b=b.trim();person(a);person(b);if(arrow.startsWith('<')&&!arrow.endsWith('>'))[a,b]=[b,a];events.push({type:'message',a,b,label:(numbering?`${++n}. `:'')+label,dual:arrow.startsWith('<')&&arrow.endsWith('>'),dashed:arrow.includes('--'),open:arrow.includes('>>')||arrow.includes('<<')});}
 else if((m=s.match(/^(alt|opt|loop|par|break|critical|group|strict|seq|neg|assert|ignore|consider)(?:\s+(.*))?$/))){const e={type:'start',kind:m[1],label:m[2]||''};stack.push(e);events.push(e);}
 else if((m=s.match(/^else(?:\s+(.*))?$/))){if(!stack.length)throw Error('Unexpected else');events.push({type:'else',label:m[1]||''});}
 else if(s==='end'){if(!stack.length)throw Error('Unexpected end');events.push({type:'end',start:stack.pop()});}
 else if((m=s.match(/^(?:note|box|rbox|abox)\s+(over|left of|right of)\s+([^:]+):\s*(.*)$/))){const ids=m[2].split(',').map(x=>x.trim());ids.forEach(x=>person(x));events.push({type:'note',ids,side:m[1],label:m[3]});}
 else if((m=s.match(/^(activate|deactivateafter|deactivate)\s+(.+)$/))){person(m[2]);if(m[1]==='deactivateafter')events.push({type:'space',size:1});events.push({type:m[1]==='deactivateafter'?'deactivate':m[1],id:m[2]});}
 else throw Error('Unsupported or invalid syntax: '+s);
 }catch(e){throw Error(`Line ${i+1}: ${e.message}`);}
 }
 if(stack.length)throw Error('Missing end for '+stack.at(-1).kind);if(!people.size)throw Error('No participants');return {people:[...people.values()],events,title,bottom,spacing,font,lifeSolid};
}
function render(model,doc){
 const ns='http://www.w3.org/2000/svg';const svg=doc.createElementNS(ns,'svg');
 function el(tag,attrs={},parent=svg){const e=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));parent.appendChild(e);return e;}
 function text(x,y,value,parent=svg,anchor='middle',cls='seq-text'){const t=el('text',{x,y,'text-anchor':anchor,class:cls},parent);splitText(value).forEach((l,i)=>{const sp=el('tspan',{x,dy:i?18:0},t);sp.textContent=l;});return t;}
 const len=s=>Math.max(...splitText(s).map(x=>Array.from(x).length))*8;
 const gap=model.spacing+Math.max(170,...model.people.map(p=>len(p.label)+55),...model.events.filter(e=>e.type==='message'||e.type==='note').map(e=>len(e.label)+60));
 const pad=gap+45, width=pad*2+(model.people.length-1)*gap, pos=new Map(model.people.map((p,i)=>[p.id,pad+i*gap]));
 const top=model.title?55+18*(splitText(model.title).length-1):20;let y=top+90;const frames=[],active=new Map(),items=[];
 const back=el('g'),life=el('g'),bars=el('g'),front=el('g');
 const line=(x1,y1,x2,y2,parent=front,dash=false)=>el('line',{x1,y1,x2,y2,class:'seq-line',...(dash?{'stroke-dasharray':'6 5'}:{})},parent);
 const box=(x,y,w,h,parent=front,cls='seq-box',rx=0)=>el('rect',{x,y,width:w,height:h,rx,class:cls},parent);
 function arrow(x,y,d,open){el('path',{d:`M ${x-d*10} ${y-5} L ${x} ${y} L ${x-d*10} ${y+5}${open?'':' Z'}`,class:open?'seq-open':'seq-arrow'},front);}
 function header(p,yy){const x=pos.get(p.id),w=Math.max(100,len(p.label)+24),h=54;if(p.kind==='actor'){el('circle',{cx:x,cy:yy+8,r:7,class:'seq-line'},front);line(x,yy+15,x,yy+30);line(x-12,yy+21,x+12,yy+21);line(x,yy+30,x-9,yy+40);line(x,yy+30,x+9,yy+40);text(x,yy+56,p.label,front);}else if(p.kind==='database'){box(x-w/2,yy+8,w,h-12,front);el('ellipse',{cx:x,cy:yy+8,rx:w/2,ry:8,class:'seq-box'},front);text(x,yy+31,p.label,front);}else{box(x-w/2,yy,w,h,front,'seq-box',p.kind==='rparticipant'?12:0);text(x,yy+24,p.label,front);}}
 if(model.title)text(width/2,25,model.title,front,'middle','seq-title');
 for(const e of model.events){const h=splitText(e.label||'').length*18;
 if(e.type==='space'){y+=e.size*20;}
 else if(e.type==='divider'){line(15,y,width-15,y,front,true);text(width/2,y-5,e.label);y+=h+25;}
 else if(e.type==='message'){const a=pos.get(e.a),b=pos.get(e.b);text(a===b?a+12:(a+b)/2,y,e.label,front,a===b?'start':'middle');y+=h+5;if(a===b){el('path',{d:`M ${a} ${y} h 38 v 28 H ${a}`,class:'seq-line',...(e.dashed?{'stroke-dasharray':'6 5'}:{})},front);y+=28;arrow(a,y,-1,e.open);}else{line(a,y,b,y,front,e.dashed);arrow(b,y,Math.sign(b-a),e.open);if(e.dual)arrow(a,y,Math.sign(a-b),e.open);}y+=35;}
 else if(e.type==='start'){const inset=12+frames.length*10;frames.push({e,y:y-12,inset});text(inset+9,y+5,e.kind+' '+e.label,front,'start','seq-fragment-label');y+=h+26;}
 else if(e.type==='else'){const f=frames.at(-1);line(f.inset,y-10,width-f.inset,y-10,front,true);text(f.inset+9,y+9,e.label||'else',front,'start');y+=h+24;}
 else if(e.type==='end'){const f=frames.pop();box(f.inset,f.y,width-2*f.inset,y-f.y,back,'seq-frame');y+=20;}
 else if(e.type==='note'){let xs=e.ids.map(id=>pos.get(id)),x=(Math.min(...xs)+Math.max(...xs))/2,w=Math.max(100,len(e.label)+24);if(e.side==='left of')x-=w/2+14;if(e.side==='right of')x+=w/2+14;x=Math.max(w/2+8,Math.min(width-w/2-8,x));box(x-w/2,y-14,w,h+18,front,'seq-note',4);text(x,y+3,e.label,front);y+=h+30;}
 else if(e.type==='activate'){const list=active.get(e.id)||[];list.push(y-18);active.set(e.id,list);}
 else if(e.type==='deactivate'){const list=active.get(e.id)||[];if(!list.length)throw Error('Deactivation without activation: '+e.id);const x=pos.get(e.id);box(x-5,list.pop(),10,Math.max(12,y-18-(list.length?0:0)),bars,'seq-activation');const b=bars.lastChild;b.setAttribute('height',Math.max(12,y-18-Number(b.getAttribute('y'))));}
 }
 for(const [id,list] of active)for(const start of list)box(pos.get(id)-5,start,10,Math.max(12,y-start),bars,'seq-activation');
 for(const p of model.people){line(pos.get(p.id),top+60,pos.get(p.id),y,life,!model.lifeSolid);header(p,top);if(model.bottom)header(p,y);}
 const height=y+(model.bottom?80:10);svg.setAttribute('viewBox',`0 0 ${width} ${height}`);svg.setAttribute('width',width);svg.setAttribute('height',height);svg.setAttribute('role','img');svg.setAttribute('aria-label',model.title||'Sequence diagram');svg.classList.add('seq-svg');if(model.font)svg.style.fontFamily=model.font;return svg;
}

const DEFAULTS={zoom:100,remember:true,exportScale:2,background:true,highlight:true,autocomplete:true,zooms:{}};
const WORDS='title participant rparticipant actor database boundary control entity autonumber bottomparticipants activate deactivate deactivateafter alt else opt loop par break critical group strict seq neg assert ignore consider end note over left right space divider participantspacing fontfamily lifelinestyle'.split(' ');
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return (h>>>0).toString(36);}
function safeAction(fn){return async()=>{try{await fn();}catch(e){new Notice('Sequence: '+e.message);}};}
function standalone(svg,settings){const copy=svg.cloneNode(true),doc=svg.ownerDocument,w=doc.defaultView;const originals=[svg,...svg.querySelectorAll('*')],clones=[copy,...copy.querySelectorAll('*')];const props=['fill','stroke','stroke-width','stroke-dasharray','font-family','font-size','font-weight','font-style','text-anchor','opacity','color']; originals.forEach((e,i)=>{const cs=w.getComputedStyle(e);clones[i].removeAttribute('class');clones[i].removeAttribute('style');for(const p of props){const v=cs.getPropertyValue(p);if(v)clones[i].style.setProperty(p,v);}});const vb=svg.viewBox.baseVal;copy.setAttribute('width',vb.width);copy.setAttribute('height',vb.height);copy.setAttribute('xmlns','http://www.w3.org/2000/svg');if(settings.background){const rect=doc.createElementNS(copy.namespaceURI,'rect');rect.setAttribute('width',vb.width);rect.setAttribute('height',vb.height);rect.setAttribute('fill',w.getComputedStyle(svg).getPropertyValue('--background-primary').trim()||'#ffffff');copy.prepend(rect);}return new w.Blob([new w.XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'});}
async function png(svg,settings){const doc=svg.ownerDocument,w=doc.defaultView,v=svg.viewBox.baseVal;const scale=clamp(Number(settings.exportScale)||2,1,4);const factor=Math.min(scale,8192/v.width,8192/v.height,Math.sqrt(32000000/(v.width*v.height)));const canvas=doc.createElement('canvas');canvas.width=Math.max(1,Math.floor(v.width*factor));canvas.height=Math.max(1,Math.floor(v.height*factor));const url=w.URL.createObjectURL(standalone(svg,settings));try{const img=new w.Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('SVG image could not be decoded'));img.src=url;});canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);return await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG encoding failed')),'image/png'));}finally{w.URL.revokeObjectURL(url);}}
function download(blob,name,doc){const w=doc.defaultView,url=w.URL.createObjectURL(blob),a=doc.createElement('a');a.href=url;a.download=name;doc.body.appendChild(a);a.click();a.remove();w.setTimeout(()=>w.URL.revokeObjectURL(url),1000);}
function mountZoom(root,svg,plugin,source,key,options={}){
 const toolbar=root.createDiv({cls:'seq-toolbar'}),viewport=root.createDiv({cls:'seq-viewport'});const w=svg.viewBox.baseVal.width,h=svg.viewBox.baseVal.height;let scale=1;
 function button(label,title,fn){const b=toolbar.createEl('button',{text:label});b.type='button';b.title=title;b.setAttribute('aria-label',title);b.addEventListener('click',safeAction(fn));return b;}
 const minus=button('−','Zoom out',()=>zoom(scale/1.2));const indicator=toolbar.createSpan({cls:'seq-zoom-label'});const plus=button('+','Zoom in',()=>zoom(scale*1.2));
 button('Fit','Fit to width',()=>zoom(viewport.clientWidth/w));button('Reset','Reset zoom',()=>{zoom(1);viewport.scrollLeft=viewport.scrollTop=0;});
 if(!options.full)button('⛶','Fullscreen',()=>plugin.openModal(new DiagramModal(plugin,source,key,false)));
 if(!options.editor)button('Edit','Live editor',()=>plugin.openModal(new DiagramModal(plugin,source,key,true,options.apply)));
 const name=(svg.getAttribute('aria-label')||'sequence').replace(/[^\p{L}\p{N}_-]+/gu,'-').slice(0,80)||'sequence';
 button('PNG','Download PNG',async()=>download(await png(svg,plugin.settings),name+'.png',svg.ownerDocument));
 button('SVG','Download SVG',()=>download(standalone(svg,plugin.settings),name+'.svg',svg.ownerDocument));
 button('Copy image','Copy PNG image',async()=>{const win=svg.ownerDocument.defaultView;if(!win.ClipboardItem||!win.navigator.clipboard?.write)throw Error('Image clipboard unavailable; use PNG export');await win.navigator.clipboard.write([new win.ClipboardItem({'image/png':png(svg,plugin.settings)})]);new Notice('Image copied');});
 button('Copy source','Copy diagram source',async()=>{await svg.ownerDocument.defaultView.navigator.clipboard.writeText(source);new Notice('Source copied');});
 function zoom(n,persist=true){scale=clamp(Number(n)||1,.25,4);svg.style.width=w*scale+'px';svg.style.height=h*scale+'px';svg.setAttribute('width',w*scale);svg.setAttribute('height',h*scale);indicator.textContent=Math.round(scale*100)+'%';minus.disabled=scale<=.25;plus.disabled=scale>=4;if(persist&&key&&!options.full&&!options.editor&&plugin.settings.remember)plugin.remember(key,scale);}
 viewport.appendChild(svg);zoom((!options.full&&!options.editor&&plugin.settings.remember&&plugin.settings.zooms[key])||plugin.settings.zoom/100,false);
 viewport.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey)||!e.deltaY)return;e.preventDefault();zoom(scale*(e.deltaY<0?1.2:1/1.2));},{passive:false});
 let drag=null;viewport.addEventListener('pointerdown',e=>{if(e.button!==0||e.pointerType==='touch'||e.target.closest?.('a'))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};viewport.setPointerCapture(e.pointerId);viewport.classList.add('seq-dragging');e.preventDefault();});viewport.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;viewport.scrollLeft=drag.left+drag.x-e.clientX;viewport.scrollTop=drag.top+drag.y-e.clientY;});for(const type of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(type,e=>{if(drag?.id!==e.pointerId)return;drag=null;viewport.classList.remove('seq-dragging');if(viewport.hasPointerCapture(e.pointerId))viewport.releasePointerCapture(e.pointerId);});
}
function highlight(pre,value){pre.empty();for(const line of value.split('\n')){const match=line.match(/^(\s*)(#.*|\/\/.*|[\w]+)(.*)$/);if(match){pre.appendText(match[1]);pre.createSpan({cls:match[2].startsWith('#')||match[2].startsWith('//')?'seq-comment':WORDS.includes(match[2])?'seq-keyword':'',text:match[2]});pre.appendText(match[3]);}else pre.appendText(line);pre.appendText('\n');}}
class DiagramModal extends Modal{
 constructor(plugin,source,key,editor,apply){super(plugin.app);Object.assign(this,{plugin,source,key,editor,apply});}
 onOpen(){this.modalEl.addClass('seq-fullscreen-modal');this.setTitle(this.editor?'Sequence live editor':'Sequence diagram');const body=this.contentEl.createDiv({cls:'seq-modal-body'});if(!this.editor){mountZoom(body,render(parse(this.source),body.ownerDocument),this.plugin,this.source,this.key,{full:true});return;}
 const split=body.createDiv({cls:'seq-editor-grid'}),left=split.createDiv({cls:'seq-editor-left'}),right=split.createDiv({cls:'seq-editor-preview'});const area=left.createEl('textarea',{cls:'seq-editor-input'});area.value=this.source;area.spellcheck=false;area.setAttribute('aria-label','Sequence source');const suggestions=left.createDiv({cls:'seq-suggestions'}),colored=left.createEl('pre',{cls:'seq-highlight'});const controls=left.createDiv({cls:'seq-editor-controls'});const save=controls.createEl('button',{text:this.apply?'Apply to note':'Copy source'});save.addEventListener('click',safeAction(async()=>{parse(area.value);if(this.apply){await this.apply(area.value);this.close();}else{await area.ownerDocument.defaultView.navigator.clipboard.writeText(area.value);new Notice('Source copied');}}));
 const update=()=>{right.empty();try{mountZoom(right,render(parse(area.value),right.ownerDocument),this.plugin,area.value,null,{full:true,editor:true});}catch(e){right.createDiv({cls:'seq-error',text:e.message});}colored.hidden=!this.plugin.settings.highlight;if(!colored.hidden)highlight(colored,area.value);};
 installSeqLiveAutocomplete(area,suggestions,this.plugin,update);
 area.addEventListener('input',()=>{clearTimeout(this.timer);this.timer=setTimeout(update,120);});update();}
 onClose(){clearTimeout(this.timer);this.contentEl.empty();this.plugin.modals.delete(this);}
}
class SettingsTab extends PluginSettingTab{constructor(plugin){super(plugin.app,plugin);this.plugin=plugin;}display(){const el=this.containerEl;el.empty();const p=this.plugin;for(const [key,name,desc] of [['remember','Remember zoom','Persist zoom per note and source.'],['background','Export background','Include the current theme background.'],['highlight','Syntax highlighting','Show highlighted source in the live editor.'],['autocomplete','Autocomplete','Suggest keywords, participants and arrows in seq blocks and the live editor.']])new Setting(el).setName(name).setDesc(desc).addToggle(t=>t.setValue(p.settings[key]).onChange(async v=>{p.settings[key]=v;await p.persist();}));new Setting(el).setName('Default zoom').addSlider(t=>t.setLimits(25,400,25).setValue(p.settings.zoom).setDynamicTooltip().onChange(async v=>{p.settings.zoom=v;await p.persist();}));new Setting(el).setName('PNG resolution multiplier').addDropdown(d=>{for(const n of [1,2,3,4])d.addOption(String(n),n+'x');d.setValue(String(p.settings.exportScale)).onChange(async v=>{p.settings.exportScale=Number(v);await p.persist();});});new Setting(el).setName('Clear remembered zoom').addButton(b=>b.setButtonText('Clear').onClick(async()=>{p.settings.zooms={};await p.persist();new Notice('Zoom history cleared');}));}}
class Sequence extends Plugin{
 async onload(){const saved=await this.loadData()||{};this.settings={...DEFAULTS,...saved,zooms:{...(saved.zooms||{})}};this.modals=new Set();this.queue=Promise.resolve();this.addSettingTab(new SettingsTab(this));this.registerEditorSuggest(new SequenceEditorSuggest(this));this.registerMarkdownCodeBlockProcessor('seq',(source,el,ctx)=>{const root=el.createDiv({cls:'seq-container'});const child=new MarkdownRenderChild(root);ctx.addChild(child);const section=ctx.getSectionInfo(el);const key=hash(ctx.sourcePath+'\n'+(section?.lineStart??'')+'\n'+source);const apply=section?async value=>{const file=this.app.vault.getAbstractFileByPath(ctx.sourcePath);if(!file||file.extension!=='md')throw Error('Note not found');await this.app.vault.process(file,data=>{const lines=data.split('\n');const start=section.lineStart,end=section.lineEnd;const first=lines[start]?.trim(),last=lines[end]?.trim();if(!/^```seq\s*$/.test(first||'')||last!=='```'||lines.slice(start+1,end).join('\n').trimEnd()!==source.trimEnd())throw Error('Note changed or fence unsupported; reopen editor or copy source');if(value.split('\n').some(x=>/^\s*```/.test(x)))throw Error('Source contains a Markdown fence');lines.splice(start+1,end-start-1,...value.split('\n'));return lines.join('\n');});}:null;try{mountZoom(root,render(parse(source),el.ownerDocument),this,source,key,{apply});}catch(e){root.createDiv({cls:'seq-error',text:e.message});root.createEl('pre',{text:source});}});this.addCommand({id:'open-editor',name:'Open live diagram editor',callback:()=>this.openModal(new DiagramModal(this,'participant A\nparticipant B\nA->B:Request\nB-->A:Response',null,true))});}
 openModal(m){this.modals.add(m);m.open();}
 persist(){const snapshot=JSON.parse(JSON.stringify(this.settings));this.queue=this.queue.catch(()=>{}).then(()=>this.saveData(snapshot));return this.queue;}
 remember(key,scale){delete this.settings.zooms[key];this.settings.zooms[key]=scale;const keys=Object.keys(this.settings.zooms);while(keys.length>500)delete this.settings.zooms[keys.shift()];clearTimeout(this.saveTimer);this.saveTimer=setTimeout(()=>this.persist().catch(e=>new Notice('Sequence: '+e.message)),250);}
 onunload(){clearTimeout(this.saveTimer);this.persist().catch(()=>{});for(const m of [...this.modals])m.close();}
}

function seqCompletion(line, source) {
 const names = [...new Set([...source.matchAll(/^\s*(?:participant|rparticipant|actor|database|boundary|control|entity)\s+(?:"[^"]+"\s+as\s+([^\s]+)|([^\s"]+))/gm)].map(m=>m[1]||m[2]))];
 if (/^\s*(?:#|\/\/)/.test(line)||line.includes(':')) return null;
 const arrows=['->','-->','->>','-->>','<-','<--','<<-','<<--','<->','<-->'];
 const people=names.map(text=>({text,insert:text,kind:'Participant'}));
 let m, items, q;
 if ((m=line.match(/(?:<-->|<->|-->>|<<--|-->|->>|<--|<<-|->|<-)\s*([\p{L}\p{N}_.]*)$/u))) {q=m[1];items=people;}
 else if ((m=line.match(/^\s*[^\s<>-]+\s*([<>-]+)$/))) {q=m[1];items=arrows.map(text=>({text,insert:text,kind:'Arrow'}));}
 else if ((m=line.match(/^\s*(?:activate|deactivate|deactivateafter|note\s+(?:over|left\s+of|right\s+of))\s+([\p{L}\p{N}_.]*)$/iu))) {q=m[1];items=people;}
 else if ((m=line.match(/^\s*([\p{L}\p{N}_.]+)$/u))) {q=m[1];items=[...WORDS.map(text=>({text,insert:text+' ',kind:'Keyword'})),...people];}
 else return null;
 items=items.filter(x=>x.text.toLowerCase().startsWith(q.toLowerCase())&&x.text!==q).slice(0,30);
 return items.length?{query:q,length:q.length,items}:null;
}
function seqBlockAt(editor,cursor){
 let fence=null,start=-1;
 for(let i=0;i<=cursor.line;i++){
  const line=editor.getLine(i);
  if(!fence){const m=line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);if(m){fence={char:m[1][0],length:m[1].length,lang:m[2].trim()};start=i;}}
  else if(seqFenceEnd(line,fence)){fence=null;start=-1;}
 }
 if(!fence||fence.lang!=='seq'||cursor.line<=start)return null;
 const lines=[];for(let i=start+1;i<editor.lineCount();i++){const line=editor.getLine(i);if(seqFenceEnd(line,fence))break;lines.push(line);}return lines.join('\n');
}
function seqFenceEnd(line,f){const m=line.match(/^ {0,3}(`{3,}|~{3,})\s*$/);return m&&m[1][0]===f.char&&m[1].length>=f.length;}
class SequenceEditorSuggest extends require('obsidian').EditorSuggest {
 constructor(plugin){super(plugin.app);this.plugin=plugin;this.limit=30;}
 onTrigger(cursor,editor){if(!this.plugin.settings.autocomplete)return null;const source=seqBlockAt(editor,cursor);if(source===null)return null;const c=seqCompletion(editor.getLine(cursor.line).slice(0,cursor.ch),source);return c?{start:{line:cursor.line,ch:cursor.ch-c.length},end:cursor,query:c.query}:null;}
 getSuggestions(ctx){const source=seqBlockAt(ctx.editor,ctx.end);return source===null?[]:seqCompletion(ctx.editor.getLine(ctx.end.line).slice(0,ctx.end.ch),source)?.items||[];}
 renderSuggestion(item,el){seqSuggestionRow(el,item);}
 selectSuggestion(item){if(!this.context)return;const {editor,start,end}=this.context;editor.replaceRange(item.insert,start,end);editor.setCursor({line:start.line,ch:start.ch+item.insert.length});this.close();}
}
function seqSuggestionRow(el,item){const row=el.createDiv({cls:'seq-native-suggestion'});row.createSpan({text:item.text});row.createSpan({cls:'seq-suggest-kind',text:item.kind});}
function installSeqLiveAutocomplete(area,list,plugin,update){
 let items=[],index=0,position=0,length=0;
 list.classList.add('seq-autocomplete-list');
 function close(){items=[];list.empty();list.hidden=true;}
 function accept(i){const item=items[i];if(!item||area.selectionStart!==position||area.selectionEnd!==position){close();return;}area.setRangeText(item.insert,position-length,position,'end');close();area.focus();update();}
 function paint(){list.empty();items.forEach((item,i)=>{const row=list.createDiv({cls:'seq-autocomplete-item'+(i===index?' is-selected':'')});seqSuggestionRow(row,item);row.addEventListener('mousedown',e=>e.preventDefault());row.addEventListener('click',()=>accept(i));});list.hidden=!items.length;}
 function refresh(){if(!plugin.settings.autocomplete||area.selectionStart!==area.selectionEnd){close();return;}position=area.selectionStart;const c=seqCompletion(area.value.slice(0,position).split('\n').pop(),area.value);if(!c){close();return;}items=c.items;length=c.length;index=0;paint();}
 area.addEventListener('input',refresh);area.addEventListener('click',refresh);area.addEventListener('blur',close);
 area.addEventListener('keydown',e=>{if(!items.length||e.isComposing)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopPropagation();index=(index+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;paint();list.querySelector('.is-selected')?.scrollIntoView({block:'nearest'});}else if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();e.stopPropagation();accept(index);}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}else if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key))close();});close();
}

module.exports=Sequence;
