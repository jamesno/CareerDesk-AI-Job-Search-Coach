function applicationLetters(j){
 const saved=data.letters.filter(l=>l.jobId===j.id)
 return '<fieldset><legend>Cover letter</legend><label>After saving this application<select name=openLetter><option value="">Return to tracker</option><option value=new>Write a new cover letter</option>'+saved.map(l=>'<option value="'+l.id+'">Open '+esc(l.title)+' · '+esc(l.stage)+'</option>').join('')+'</select></label><small>'+saved.length+' linked · Manage drafts in Cover letters.</small></fieldset>'
}
function letterList(card){
 if(!data.letters.length)return '<div class="panel empty"><h3>Write your first cover letter</h3><p>Choose a saved application to start with its job details, or paste your own letter.</p>'+btn('New cover letter','letter()','primary')+'</div>'
 return [...data.letters].sort((a,b)=>String(b.modified).localeCompare(String(a.modified))).map(l=>{
  const j=find('jobs',l.jobId)
  return card(l.title,[l.stage,j?j.role+' · '+j.company:l.jobId?'Application removed':'Standalone',l.updated?'Updated '+fmt(l.updated):''].filter(Boolean).join(' · '),btn('Open',"letter('"+l.id+"')",'primary')+btn('Duplicate',"letter('"+l.id+"',null,true)")+del('letters',l.id))
 }).join('')
}
function letterTemplate(j,r,c){
 const author=r?.name?.trim()||(demo?'Sample Candidate':'[Your name]')
 const now=new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})
 const role=j?.role||'[job title]',company=j?.company||'[company]',recipient=c?.name||'Hiring Manager'
 const skills=(r?.skills||'').split(/[,;|\n]/).map(s=>s.trim()).filter(s=>s&&s.length<50)
 const requirements=(j?.jd||'').toLowerCase()
 const matched=skills.filter(s=>requirements.includes(s.toLowerCase())).slice(0,3)
 const skillText=new Intl.ListFormat('en-US').format(matched.length?matched:skills.slice(0,3))
 const pitch=skillText?'I would bring my experience with '+skillText+' to your team.':'[Explain how your background fits a specific requirement in the posting.]'
 return [[author,r?.contact].filter(Boolean).join('\n'),now,'Dear '+recipient+',','I am applying for the '+role+' position at '+company+'. '+pitch,'[Describe one relevant project, what you did and the result.]','[Explain why this work at '+company+' interests you.]','Thank you for considering my application. I would welcome the opportunity to discuss how I could contribute to your team.','Sincerely,\n'+author].join('\n\n')
}
function letter(key,jobId,copy=false){
 const old=find('letters',key)
 const l=old?{...old}:{title:'',stage:'Draft',body:'',jobId:jobId||''}
 if(copy){l.title+=' · copy';l.stage='Draft'}
 const options=data.jobs.map(j=>'<option value="'+j.id+'" '+(j.id===l.jobId?'selected':'')+'>'+esc(j.role+' · '+j.company)+'</option>').join('')
 const header='<label>Application<select name=jobId onchange="letterContext()"><option value="">Standalone letter</option>'+options+'</select></label><div id=letterInfo></div>'
 const tools='<div class=actions>'+btn('Create starter draft','fillLetter()')+'<small>Uses saved details. Replace bracketed prompts before exporting.</small></div>'
 const body=header+field(l,'title','Letter name','text',true)+'<label>Letter status<select name=stage>'+opts(['Draft','Ready','Submitted'],l.stage)+'</select></label>'+tools+field(l,'body','Letter text','area',true)+'<div class=sub id=wordCount></div>'
 modal(old&&!copy?'Edit cover letter':'New cover letter',body,v=>{
   if(!v.body.trim()||!v.title.trim())return alert('Enter a letter name and text.')
   if(v.stage!=='Draft'&&!checkLetter(v.body))return
   put('letters',{...v,id:old&&!copy?key:id(),updated:date(),modified:new Date().toISOString()},()=>go(5))
 },'Save letter',btn('Copy','copyLetter(this)')+btn('Word (.docx)','exportLetter(false)')+btn('Print / Save PDF','exportLetter(true)'))
 const f=dlg.querySelector('form')
 f.elements.body.classList.add('letterBody')
 f.elements.body.oninput=countLetter
 letterContext();countLetter()
 if(!old&&jobId)fillLetter()
}
function letterSources(){
 const f=dlg.querySelector('form'),j=find('jobs',f.elements.jobId.value)
 return {f,j,r:find('res',j?.rid),c:find('contacts',j?.cid)}
}
function letterContext(){
 const {j,r,c}=letterSources()
 $('#letterInfo').innerHTML=j?'<details class=letterMeta><summary>Review job and résumé details</summary><p>'+esc([c?.name?'Recruiter · '+c.name:'No recruiter linked',j.jd||'No job description saved',r?.title?'Résumé · '+r.title:'No résumé linked',r?.summary,r?.skills,r?.experience,r?.projects].filter(Boolean).join('\n\n'))+'</p></details><small>Changing the link keeps your existing text. Create a starter draft to refresh it.</small>':'<small>Paste or write your letter below. You can link an application later.</small>'
}
function fillLetter(){
 const {f,j,r,c}=letterSources(),el=f.elements
 if(el.body.value.trim()&&!confirm('Replace your current letter text with a new starter draft?'))return
 el.body.value=letterTemplate(j,r,c)
 if(!el.title.value.trim())el.title.value=j?j.company+' – '+j.role:'Cover letter'
 countLetter()
}
function countLetter(){
 const text=dlg.querySelector('form').elements.body.value
 $('#wordCount').textContent=(text.match(/\S+/g)||[]).length+' words · '+(text.match(/\[[^\]]+\]/g)||[]).length+' bracketed prompts · Save before closing.'
}
function checkLetter(text){
 if(!text.trim()){alert('Enter your cover letter first.');return false}
 return !/\[[^\]]+\]/.test(text)||confirm('Your letter contains bracketed text. Continue with it included?')
}
async function copyLetter(b){
 const el=dlg.querySelector('form').elements.body
 if(!checkLetter(el.value))return
 try{await navigator.clipboard.writeText(el.value);b.textContent='Copied'}catch{el.select();b.textContent='Press Ctrl+C'}
}
function exportLetter(print){
 const el=dlg.querySelector('form').elements,text=el.body.value
 if(!checkLetter(text))return
 const name=(el.title.value.trim()||'Cover letter').replace(/[\\/:*?"<>|]/g,'-')
 if(print){
  const paper=$('#paper'),title=document.title
  paper.textContent=text;paper.classList.add('letterPrint');document.title=name;dlg.close()
  try{window.print()}finally{paper.classList.remove('letterPrint');document.title=title;dlg.showModal()}
 }else{
  const link=document.createElement('a')
  link.download=name+'.docx';link.href=URL.createObjectURL(letterDoc(text));link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
}
// Store standard OOXML parts without compression so export works offline.
function letterDoc(text){
 const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
 const paragraphs=text.replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F]/g,'').split(/\r?\n/).map(line=>'<w:p><w:pPr><w:spacing w:after="0" w:line="290" w:lineRule="auto"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="23"/></w:rPr><w:t xml:space="preserve">'+esc(line)+'</w:t></w:r></w:p>').join('')
 const entries={
 '[Content_Types].xml':xml+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
 '_rels/.rels':xml+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
 'word/document.xml':xml+'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+paragraphs+'<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1260" w:right="1440" w:bottom="1260" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>'
 }
 const enc=new TextEncoder(),local=[],central=[]
 const u16=n=>[n&255,(n>>>8)&255],u32=n=>[...u16(n),...u16(n>>>16)]
 let offset=0,size=0
 for(const [name,source] of Object.entries(entries)){
  const bytes=enc.encode(source),path=enc.encode(name)
  let crc=-1
  for(const byte of bytes){crc^=byte;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const info=[20,0,0,0,0,0,0,0,33,0,...u32(~crc),...u32(bytes.length),...u32(bytes.length),...u16(path.length),0,0]
  const head=new Uint8Array([80,75,3,4,...info,...path])
  const directory=new Uint8Array([80,75,1,2,20,0,...info,...Array(10).fill(0),...u32(offset),...path])
  local.push(head,bytes);central.push(directory);size+=directory.length;offset+=head.length+bytes.length
 }
 const end=new Uint8Array([80,75,5,6,0,0,0,0,...u16(central.length),...u16(central.length),...u32(size),...u32(offset),0,0])
 return new Blob([...local,...central,end],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})
}
function letterShortcut(j){
 const linked=data.letters.filter(l=>l.jobId===j.id).sort((a,b)=>String(b.modified).localeCompare(String(a.modified)))
 const action=linked.length?"letter('"+linked[0].id+"')":"letter(null,'"+j.id+"')"
 return btn(linked.length?'Open latest cover letter':'+ Cover letter','event.stopPropagation();'+action,'plain letterShortcut')
}
