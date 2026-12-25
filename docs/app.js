const $=s=>document.querySelector(s),dlg=$('dialog'),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'),id=()=>crypto.randomUUID()
const paths={Applications:'M3 7h18v13H3z M8 7V4h8v3 M3 12q9 4 18 0 M12 12v4',Résumés:'M5 3h10l4 4v14H5z M14 3v5h5 M9 12h6 M9 16h5',Recruiters:'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M2 21v-2q0-5 8-5t8 5v2 M17 5q6 3 0 6 M19 14q4 1 3 6','Follow-ups':'M3 6h18v15H3z M7 3v5 M17 3v5 M3 11h18 M8 16l2 2 5-5',Coach:'M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3 M19 2v6 M16 5h6',Offer:'M6 3h12v6a6 6 0 0 1-12 0z M6 5H2q0 7 5 7 M18 5h4q0 7-5 7 M12 15v5 M7 21h10',plus:'M12 4v16M4 12h16',arrow:'M4 12h16M14 6l6 6-6 6',next:'M9 6l6 6-6 6',close:'M6 6l12 12M6 18L18 6'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>'
const pages=Object.keys(paths).slice(0,5),stages=['Saved','Applied','Screening','Interview','Offer','Accepted','Rejected','Withdrawn','Recruiter contacted me'],colors=['#edf0ef;color:#506663','#e3edff;color:#315fa8','#fff0da;color:#94530b','#efe8ff;color:#7142b0','#d9f4e7;color:#14664a','#d9f4e7;color:#14664a','#ffe7e3;color:#a33727','#eee;color:#555','#ddf3f3;color:#155e67']
function date(n=0){let d=new Date();d.setDate(d.getDate()+n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const fmt=d=>d?new Date(d+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:d.slice(0,4)==date().slice(0,4)?undefined:'numeric'}):'—',when=d=>d===date()?'Today':d===date(1)?'Tomorrow':fmt(d)
function landscape(){let trees='';for(let i=0;i<120;i++){let x=i*6,h=10+Math.sin(i*71)**4*40+x/35,y=206-44*Math.cos(x/106);trees+='<path fill="#0a3935" transform="translate('+x+' '+y+') scale('+h/100+')" d="M0-100l-14 36h7l-16 30h10L-30 0H30L13-34h10L7-64h7Z"/>'}
return '<svg viewBox="0 0 700 220" preserveAspectRatio="xMaxYMid slice"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#62aba4"/><stop offset=".68" stop-color="#fee1a7"/></linearGradient></defs><path fill="url(#sky)" d="M0 0H700V220H0Z"/><circle cx="493" cy="81" r="46" fill="#ffdc97"/><path stroke="#215955" stroke-width="2" fill="none" d="M380 50q7-1 11 5q4-8 12-8M415 34q5 0 8 4q4-6 9-5M359 68q5 0 8 4q4-6 9-5"/><path fill="#78ada0" d="M0 130L260 80L338 116L409 88L473 117L509 103L547 110L635 63L700 104V220H0Z"/><path fill="#458b82" d="M0 137L225 68L290 89L394 137L462 126L504 142L596 104L654 97L700 71V220H0Z"/><path fill="#226a60" d="M0 146L285 103L368 131L492 166L620 120L700 101V220H0Z"/><path fill="#104f47" d="M0 143Q223 94 460 193L700 121V220H0Z"/>'+trees+'<path fill="#0a3935" d="M0 159Q120 165 298 242Q460 252 602 167L700 155V220H0Z"/></svg>'}
const empty=()=>({jobs:[],contacts:[],res:[]})
function sample(){let d=empty();['Stripe|Data Analyst|Maya Chen|3|-8|0','HubSpot|Business Analyst|Alex Wright|1|-7|0','Notion|Analytics Engineer|Taylor Lee|2|-4|2','Figma|BI Analyst|Sam Reed|1|-3|4','Dropbox|Systems Analyst|Jordan Hall|4|-15|3','Asana|Reporting Analyst|Casey Lane|1|-1|6'].forEach((s,i)=>{let [company,role,name,k,n,m]=s.split('|'),cid=id(),rid=id();d.contacts.push({id:cid,company,name,email:'recruiter'+i+'@example.com'});d.res.push({id:rid,title:role+' v1',name:'Sample Candidate',skills:'SQL, Python, Power BI',summary:'Analyst with experience in reporting and dashboard design.'});d.jobs.push({id:id(),company,role,status:stages[k],applied:date(+n),due:date(+m),cid,rid,log:[]})});return d}
let db,data,demo=localStorage.careerDeskPortfolioView!=='personal',page=0,filter='',search='',sort='Recent',goal='Set your target role and location in Coach'
let req=indexedDB.open('CareerDeskPortfolioV1',1);req.onupgradeneeded=()=>req.result.createObjectStore('records');req.onsuccess=()=>{db=req.result;read()};req.onerror=()=>alert('Enable browser storage to use CareerDesk.')
function read(){let r=db.transaction('records').objectStore('records').get(String(demo));r.onsuccess=()=>{data=r.result||(demo?sample():empty());go(0)}}
function save(after){let t=db.transaction('records','readwrite');t.objectStore('records').put(data,String(demo));t.oncomplete=()=>{dlg.close();render();if(after)after()};t.onabort=()=>{alert('Could not save. Check available browser storage.');read()}}
function toggle(){demo=!demo;localStorage.careerDeskPortfolioView=demo?'demo':'personal';read()}
let trackerPage=0
function go(i,f=''){trackerPage=0;page=i;filter=f;search='';sort='Recent';dlg.close();render()}
const find=(type,key)=>data[type].find(x=>x.id===key),lead=s=>['Saved','Recruiter contacted me'].includes(s),active=j=>lead(j.status)||stages.indexOf(j.status)<5,queue=()=>data.jobs.filter(j=>active(j)&&j.due).sort((a,b)=>a.due.localeCompare(b.due)),due=()=>{const today=date();return queue().filter(j=>j.due<=today)},btn=(t,fn,c='')=>'<button type="button" class="'+c+'" onclick="'+fn+'">'+t+'</button>',opts=(arr,v)=>arr.map(a=>'<option '+(a===v?'selected':'')+'>'+esc(a)+'</option>').join('')
function render(){
data.letters??=[]
$('nav').innerHTML=[...pages,'Cover letters'].map((p,i)=>btn(icon(i===5?'Résumés':p)+p,'go('+i+')',page===i?'on':'')).join('')
$('#mode').textContent=demo?'Exit demo':'View demo'
let titles=['Job applications','Résumé builder','Recruiters','Follow-ups','Career coach','Cover letters'],adds=['Add application','New résumé','Add recruiter','Add application','Edit goal','New cover letter'],actions=['job()','resume()','contact()','job()','editGoal()','letter()'],q=queue(),today=date(),n=q.filter(x=>x.due<=today).length,focus=q[0],j=data.jobs
let hero='<div class="hero">'+landscape()+'<article><div class="eyebrow">'+icon('Coach')+' &nbsp; COACH’S PICK</div><h2>'+(n?n+' follow-up'+(n===1?'':'s')+' due today or earlier':focus?'Next up · '+when(focus.due):j.length?'Plan your next move':'Start with one application')+'</h2><p>'+(focus?'Check in with '+esc(find('contacts',focus.cid)?.name||focus.company)+' about the '+esc(focus.role)+' role at '+esc(focus.company)+'.':j.length?'Review your open roles and set a follow-up date.':'Link a résumé and set a date to check back with the recruiter.')+'</p>'+btn((focus?'Review follow-ups':j.length?'Open coach':'Add application')+icon('arrow'),focus?'go(3)':j.length?'go(4)':'job()')+'</article></div>'
let stats='<div class=stats>'+[['Applications','Total applications',j.filter(x=>x.applied).length,1,'Submitted'],['Recruiters','Interviews',j.filter(x=>x.status==='Interview').length,3,'Interview'],['Follow-ups','Follow-ups due',n,2,'Due'],['Offer','Offers',j.filter(x=>x.status==='Offer').length,4,'Offer']].map(([k,t,v,c,f])=>btn('<span class=tile style="background:'+colors[c]+'">'+icon(k)+'</span><span><strong>'+v+'</strong><small>'+t+'</small></span>',"go(0,'"+f+"')",'panel')).join('')+'</div>'
$('main').innerHTML='<div class="row heading"><div><h1>'+titles[page]+'</h1><p class=sub>'+(demo?'Fictional demo · Use sample information only':esc(data.goal||goal))+'</p></div>'+btn(icon('plus')+adds[page],actions[page],'primary')+'</div>'+(page===0?hero+stats+'<section class=panel><div class="row tools"><h2>Application tracker</h2><div class=actions><input aria-label="Search applications" placeholder="Search jobs or companies" oninput="search=this.value;rows(0)" value="'+esc(search)+'"><select aria-label="Filter status" onchange="filter=this.value;rows(0)">'+opts(['All statuses','Submitted','Due',...stages],filter)+'</select><select aria-label="Sort" onchange="sort=this.value;rows(0)">'+opts(['Recent','Follow-up date','Company'],sort)+'</select></div></div><div class=scroll id=rows></div><div id=pager aria-live=polite></div></section>':'<div class=list id=list></div>')+'<footer class=row><small>Use sample data on public demos · Saved in this browser only · Back up before switching devices or clearing data.</small><div class=actions>'+btn('Export backup','backup()','plain')+btn('Restore backup',"$('[type=file]').click()",'plain')+'<input hidden type=file accept=".json" onchange="restore(this)"></div></footer>'
if(!page)rows();else list()
}
const pageSize=25
function rows(index=trackerPage){
 const today=date(), term=search.toLowerCase().trim()
 const contacts=new Map(data.contacts.map(c=>[c.id,c]))
 const resumes=term?new Map(data.res.map(r=>[r.id,r.title])):null
 const a=data.jobs.filter(j=>{
  if(filter && filter!=='All statuses' && j.status!==filter &&
    !(filter==='Submitted' && j.applied) &&
    !(filter==='Due' && active(j) && j.due && j.due<=today))return false
  if(!term)return true
  const c=contacts.get(j.cid)
  return [j.company,j.role,j.methods,j.payPeriod,payText(j),c?.email,c?.name,resumes.get(j.rid)].join(' ').toLowerCase().includes(term)
 })
a.sort((x,y)=>sort==='Company'?x.company.localeCompare(y.company):sort==='Recent'?(y.applied||'').localeCompare(x.applied||''):(x.due||'z').localeCompare(y.due||'z'))
const last=Math.max(0,Math.ceil(a.length/pageSize)-1)
 trackerPage=Math.max(0,Math.min(index,last))
 const first=trackerPage*pageSize, visible=a.slice(first,first+pageSize)
 $('#pager').innerHTML=last?'<div class="row tools"><span>'+(first+1)+'–'+(first+visible.length)+' of '+a.length+'</span><div class=actions>'+
  '<button type=button onclick="turnPage(-1)" '+(!trackerPage?'disabled':'')+'>Previous</button>'+
  '<button type=button onclick="turnPage(1)" '+(trackerPage===last?'disabled':'')+'>Next</button></div></div>':''
 $('#rows').innerHTML=a.length?'<table><thead><tr>'+['Job title & company','Status','Date applied','Recruiter','Follow-up','Pay rate','Actions'].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+visible.map((j,i)=>'<tr onclick="job(\''+j.id+'\')"><td><div class=role><span class=badge style="background:'+colors[[3,1,2,4,0][i%5]]+'">'+esc(j.company[0])+'</span><div><b>'+esc(j.role)+'</b><br><small>'+esc(j.company)+'</small>'+letterShortcut(j)+'</div></div></td><td><span class=pill style="background:'+colors[stages.indexOf(j.status)]+'">'+j.status+'</span></td><td>'+fmt(j.applied)+'</td><td>'+esc(contacts.get(j.cid)?.name||'—')+(j.methods?'<br><small>'+esc(j.methods)+'</small>':'')+'</td><td class="'+(active(j)&&j.due&&j.due<=date()?'hot':'')+'">'+(active(j)?when(j.due):'—')+'</td><td class=rate>'+payText(j)+'</td><td>'+'<div class=rowtools>'+btn('Edit',"event.stopPropagation();job('"+j.id+"')",'plain')+btn('Delete',"event.stopPropagation();confirmJob('"+j.id+"')",'plain danger')+'</div>'+'</td></tr>').join('')+'</tbody></table>':'<div class=empty>'+(data.jobs.length?'No matching applications.'+btn('Clear filters','go(0)'):'No applications yet.'+btn('Add application','job()'))+'</div>'}

function turnPage(delta){
 rows(trackerPage+delta)
 $('#rows').scrollIntoView({block:'start'})
}
function modal(title,body,fn,label='Save',extras=''){if(dlg.open)dlg.close();dlg.innerHTML='<div class=row><h2>'+esc(title)+'</h2>'+btn('Close '+icon('close'),'dlg.close()','plain')+'</div><form>'+body+'<div class=actions style="margin-top:20px">'+(fn?'<button class=primary>'+label+'</button>':'')+extras+'</div></form>';dlg.querySelector('form').onsubmit=e=>{e.preventDefault();if(fn)fn(Object.fromEntries(new FormData(e.target)),e.target)};installWriter(dlg);dlg.showModal();dlg.scrollTop=0}
function field(o,k,t,type='text',req=false){return '<label>'+t+(type==='area'?'<textarea rows="4" name="'+k+'" '+(req?'required':'')+'>'+esc(o[k])+'</textarea>':'<input name="'+k+'" type="'+type+'" value="'+esc(o[k])+'" '+(req?'required':'')+'>')+'</label>'}
const pick=(o,k,t,type)=>'<label>'+t+'<select name="'+k+'"><option value="">None</option>'+data[type].map(r=>'<option value="'+r.id+'" '+(r.id===o[k]?'selected':'')+'>'+esc(r.title||r.name+' · '+r.company)+'</option>').join('')+'</select></label>'
function put(type,o,after){let i=data[type].findIndex(x=>x.id===o.id);if(i<0)data[type].unshift(o);else data[type][i]=o;save(after)}
function confirmJob(key){
 const j=find('jobs',key)
 if(!j)return
 const box=document.createElement('dialog')
 document.body.append(box)
 box.innerHTML='<h2>Delete application?</h2><p class=note>'+esc(j.role)+' · '+esc(j.company)+'</p><p>This permanently removes the application, its history and its follow-up reminders. Your saved recruiter, résumé and cover letters will stay available.</p><div class=actions style="margin-top:20px"><button autofocus>Cancel</button><button class=erase>Delete application</button></div>'
 box.onclose=()=>box.remove()
 box.querySelector('button').onclick=()=>box.close()
 box.querySelector('.erase').onclick=()=>{box.close();data.jobs=data.jobs.filter(x=>x.id!==key);save()}
 box.showModal()
}
function removeItem(t,key){if(t==='jobs')return confirmJob(key);if(data.jobs.some(j=>[j.cid,j.rid].includes(key)))return alert('Unlink this record from its applications first.');if(confirm('Permanently delete this record?')){data[t]=data[t].filter(x=>x.id!==key);save()}}
const del=(t,key)=>key?btn('Delete',"removeItem('"+t+"','"+key+"')",'plain danger'):''
const upload='<label>Attach a PDF or Word résumé<input type=file name=file accept=".pdf,.doc,.docx"></label>'
async function fileData(f){if(!f?.size)return {};if(f.size>10000000)throw Error('Choose a file under 10 MB.');return new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve({filename:f.name,src:r.result});r.onerror=()=>reject(Error('File unavailable'));r.readAsDataURL(f)})}
const methods=['Email','Phone call','Text message','LinkedIn','Job board','Video call','In person','Other']
function recruiterFields(j){
let chosen=(j.methods||'').split(', ')
return '<fieldset><legend>Contact methods</legend><small>Select all that apply</small><div class="channels">'+methods.map(m=>'<label><input type=checkbox name=channel value="'+m+'" '+(chosen.includes(m)?'checked':'')+'>'+m+'</label>').join('')+'</div></fieldset><label>Recruiter<select name=cid onchange="showRecruiter(this.form)"><option value="">No recruiter linked</option><option value="new" '+(!j.cid?'selected':'')+'>+ Add new recruiter</option>'+data.contacts.map(c=>'<option value="'+c.id+'" '+(j.cid===c.id?'selected':'')+'>'+esc([c.name,c.company,c.email].filter(Boolean).join(' · '))+'</option>').join('')+'</select></label><div id=person class=grid>'+field({},'newName','Recruiter name')+field({},'agency','Agency or employer')+field({},'newMail','Recruiter email','email')+field({},'newPhone','Recruiter phone','tel')+'</div><div id=info class=sub></div>'
}
function showRecruiter(form){
let key=form.elements.cid.value,c=find('contacts',key)
$('#person').hidden=key!=='new'
$('#person').querySelectorAll('input').forEach(i=>i.disabled=key!=='new')
$('#info').textContent=c?[c.name,c.company,c.email,c.phone].filter(Boolean).join(' · '):''
}
function resumeOptions(j){
 const selected=find('res',j.rid)?'saved':'none'
 const choice=(value,title)=>'<label class=option><input type=radio name=resumeMode value="'+value+'" onchange="switchResume(this.form)" '+(selected===value?'checked':'')+'>'+title+'</label>'
 return '<fieldset class=resumeBox><legend>Résumé submitted to employer</legend>'+
 choice('upload','Upload a résumé')+'<div data-mode="upload">'+upload+'<small>PDF, DOC or DOCX · Up to 10 MB. Saved for future applications.</small></div>'+
 choice('saved','Select an existing résumé')+'<div data-mode="saved">'+(data.res.length?pick(j,'rid','Saved résumés','res').replace('>None</option>','>Choose a résumé…</option>'):'<p class=sub>No saved résumés yet. Upload a file or enter its name below.</p>')+'</div>'+
 choice('manual','Enter a résumé name without a file')+'<div data-mode="manual">'+field({},'resumeName','Résumé name or filename')+'<small>Saves the name only. You can reuse it later.</small></div>'+
 choice('none','Résumé not submitted yet')+'</fieldset>'
}
function switchResume(form){
 const mode=form.elements.resumeMode.value
 form.querySelectorAll('[data-mode]').forEach(block=>{
  block.hidden=block.dataset.mode!==mode
  block.querySelectorAll('input,select').forEach(input=>{input.disabled=block.hidden;input.required=!block.hidden})
 })
}
function payFields(job){
 const amount=(name,label,hint)=>'<label>'+label+'<input name="'+name+'" inputmode="decimal" placeholder="'+hint+'" value="'+esc(job[name])+'"></label>'
 return '<fieldset class="pay"><legend>Pay rate (USD) · Optional</legend><div class="grid">'+
 '<label>Pay period<select name="payPeriod"><option value="">Choose a period</option>'+opts(['Hourly','Annual'],job.payPeriod)+'</select></label>'+
 amount('payRate','Rate or minimum','e.g. 37.50 or 85,000')+amount('payMax','Maximum (optional)','For a range')+
 '</div><small>For a single rate, leave the maximum blank. Leave both amounts blank if pay is unknown.</small></fieldset>'
}
function normalizePay(v){
 for(const k of ['payRate','payMax']){
  let raw=(v[k]||'').trim().replace(/^\$\s*/,'')
  if(raw&&!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(raw))return 'Use a dollar amount such as 45.50 or 95,000.'
  const n=Number(raw.replaceAll(',',''))
  if(raw&&(n<=0||n>=1e12))return 'Enter a positive pay amount below one trillion dollars.'
  v[k]=raw?String(n):''
 }
 if(!v.payRate&&v.payMax)return 'Enter the minimum rate before the maximum.'
 if(!v.payRate){v.payPeriod='';return}
 if(!['Hourly','Annual'].includes(v.payPeriod))return 'Choose Hourly or Annual for this pay rate.'
 if(v.payMax&&Number(v.payMax)<Number(v.payRate))return 'The maximum cannot be lower than the minimum.'
 if(v.payMax===v.payRate)v.payMax=''
}
const dollars=[0,2].map(minimumFractionDigits=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits}))
function payText(j){
 if(!j.payRate||!['Hourly','Annual'].includes(j.payPeriod))return '—'
 const usd=n=>dollars[Number.isInteger(Number(n))?0:1].format(Number(n))
 return usd(j.payRate)+(j.payMax?'–'+usd(j.payMax):'')+(j.payPeriod==='Hourly'?'/hr':'/yr')
}
function job(key){let j=find('jobs',key)||{status:'Applied',applied:date(),due:date(7),log:[]},r=find('res',j.rid)
modal(key?'Application details':'Add application','<div class=grid>'+field(j,'role','Job title','text',true)+field(j,'company','Company','text',true)+'<label>Status<select name=status onchange="changeStage(this.form)">'+opts(stages,j.status)+'</select></label>'+field(j,'applied','Date applied','date')+field(j,'due','Next follow-up','date')+field(j,'source','Source or job ID')+'</div>'+payFields(j)+recruiterFields(j)+resumeOptions(j)+applicationLetters(j)+field(j,'url','Job posting URL','url')+(j.url&&/^https?:\/\//.test(j.url)?'<a href="'+esc(j.url)+'" target=_blank rel=noopener>Open posting ↗</a>':'')+field(j,'jd','Job description','area')+field(j,'notes','Notes and interview details','area')+(key?'<h3>Activity history</h3>'+j.log.map(l=>'<p>'+esc(l)+'</p>').join(''):''),
async (v,form)=>{
const payError=normalizePay(v);if(payError)return alert(payError)
if(v.resumeMode==='saved'&&!find('res',v.rid))return alert('Select a saved résumé, upload a file or enter its name.')
if(v.resumeMode==='manual'&&!v.resumeName.trim())return alert('Enter a résumé name.')
if(v.resumeMode==='upload'&&(!v.file?.size||!/[.](pdf|docx?)$/i.test(v.file.name)))return alert('Choose a nonempty PDF or Word file.')
if(v.resumeMode!=='saved')v.rid=''
let f;try{f=await fileData(v.file)}catch(e){return alert(e.message)}
if(!v.company.trim()||!v.role.trim())return alert('Enter a company and title.')
if(!lead(v.status)&&!v.applied)return alert('Enter the date you applied.')
v.methods=new FormData(form).getAll('channel').join(', ')
delete v.channel
if(v.cid==='new'){
v.cid=''
let name=v.newName.trim(),email=v.newMail.trim(),phone=v.newPhone.trim(),agency=v.agency.trim()
if(!name&&(email||phone||agency))return alert('Enter the recruiter’s name or choose an existing recruiter.')
if(name){v.cid=id();data.contacts.unshift({id:v.cid,name,email,phone,company:agency||v.company})}
}
delete v.newPhone;delete v.agency
if(v.resumeMode==='manual'){v.rid=id();data.res.unshift({id:v.rid,title:v.resumeName.trim()})}
delete v.resumeMode;delete v.resumeName
if(f.src){v.rid=id();data.res.unshift({id:v.rid,title:f.filename+' · '+v.company,...f})}
delete v.file;delete v.newName;delete v.newMail
if(!key||v.status!==j.status)j.log.unshift(date()+' · '+v.status)
const jobId=key||id(),choice=v.openLetter;delete v.openLetter;put('jobs',{...v,id:jobId,log:j.log},choice?()=>letter(choice==='new'?null:choice,jobId):null)},'Save application',(key?btn(active(j)?'Follow-up draft':'Closing message',"draft('"+key+"')"):'')+(r?btn('View saved résumé',"resume('"+r.id+"')"):'')+del('jobs',key))
switchResume($('dialog form'));showRecruiter($('dialog form'));changeStage($('dialog form'),false)}
function changeStage(f,reset=true){let s=f.elements.status.value,a=f.elements.applied,d=f.elements.due;a.max=date();a.required=!lead(s);if(reset){if(lead(s))a.value='';else if(!a.value)a.value=date();if(!active({status:s}))d.value=''}d.readOnly=!active({status:s});a.readOnly=lead(s)}
function contact(key){let c=find('contacts',key)||{};modal('Recruiter details',field(c,'name','Full name','text',true)+field(c,'company','Organization')+field(c,'email','Email','email')+field(c,'phone','Phone','tel')+field(c,'notes','Notes and contact history','area'),v=>put('contacts',{...v,id:key||id()}),'Save recruiter',del('contacts',key))}
const sections={summary:'Professional summary',skills:'Technical skills',experience:'Experience',projects:'Projects',education:'Education & certifications'}
function attachmentOptions(r){
 if(!r.src)return upload
 return '<label>Attachment for this new version<select name="attachment" onchange="changeAttachment(this)">'+
  '<option value="keep">Keep '+esc(r.filename)+'</option><option value="replace">Replace with another file</option>'+
  '<option value="remove">Remove from this version only</option></select></label>'+
  '<small>Text edits do not change the attached document. The original version keeps its file.</small>'+
  '<div id="replacement" hidden>'+upload+'</div>'
}
function changeAttachment(choice){
 const replace=choice.value==='replace', file=choice.form.elements.file
 $('#replacement').hidden=!replace
 file.required=replace
 if(!replace)file.value=''
}
function resume(key){let r=find('res',key)||{name:demo?'Sample Candidate':'',contact:demo?'':''}
modal(key?'Résumé version':'Build a résumé',(key?'<p class=sub>Saving creates a separate version. The original stays linked to past applications.</p>':'')+field(r,'title','Version name','text',true)+(r.src?btn('Download '+esc(r.filename),"downloadFile('"+key+"')"):'')+attachmentOptions(r)+'<small>Attachments are stored as submitted. Fill in the fields below for printing and keyword analysis.</small>'+field(r,'name','Your name')+field(r,'contact','Location, email, phone and links')+Object.entries(sections).map(([k,t])=>field(r,k,t,'area')).join('')+field({},'description','Paste target job description for keyword check','area')+btn('Check keywords','matchResume()')+'<div id=match></div>',async v=>{
 let f
 if(v.attachment==='replace'&&!v.file?.size)return alert('Choose a nonempty replacement file.')
 try{
  f=v.attachment==='keep'?{src:r.src,filename:r.filename}:v.attachment==='remove'?{}:await fileData(v.file)
 }catch(e){return alert(e.message)}
 delete v.attachment;delete v.file;delete v.description;if(key&&v.title===r.title)v.title+=' · copy';put('res',{...v,...f,id:id()})},key?'Save as new version':'Save résumé',btn('Print / Save PDF','printResume()')+del('res',key))}
function downloadFile(key){let r=find('res',key),a=document.createElement('a');a.href=r.src;a.download=r.filename;a.click()}
function printResume(){let v=Object.fromEntries(new FormData($('dialog form')));if(!v.name||!Object.keys(sections).some(k=>v[k]))return alert('Enter a name and résumé content before printing.');$('#paper').innerHTML='<h1>'+esc(v.name)+'</h1>'+esc(v.contact)+Object.entries(sections).map(([k,t])=>v[k]?'<h2>'+t+'</h2>'+esc(v[k]):'').join('');dlg.close();window.print();dlg.showModal()}
function keywords(text,body){let words=text.toLowerCase().match(/[a-z][a-z0-9+#.-]*/g)||[],stop=new Set('the and you our will with from this that your for job have work are about their role who can other all years experience ability skills required team must into such including working strong responsibilities join what looking seeking position using use has across should within they more preferred requirements knowledge understanding'.split(' ')),freq=new Map()
for(let word of words){let k=word.replace(/[.-]+$/,'');if(k.length>=3&&!stop.has(k)||['bi','ai','r','c','go','ml'].includes(k))freq.set(k,(freq.get(k)||0)+1)}
let terms=[...freq.keys()].sort((a,b)=>freq.get(b)-freq.get(a)).slice(0,24),have=new Set((body.toLowerCase().match(/[a-z][a-z0-9+#.-]*/g)||[]).map(x=>x.replace(/[.-]+$/,'')))
return terms.length?'Found in résumé — '+(terms.filter(x=>have.has(x)).join(', ')||'none')+'\nReview — '+(terms.filter(x=>!have.has(x)).join(', ')||'none')+'\nOnly add skills you can demonstrate.':'Paste a job description to compare.'}
function matchResume(){let v=Object.fromEntries(new FormData($('dialog form')));$('#match').className='note';$('#match').textContent=keywords(v.description,Object.keys(sections).map(k=>v[k]).join(' '))}
function draft(key){
 const j=find('jobs',key)
 if(dlg.open && dlg.querySelector('select[name=status]')?.value && dlg.querySelector('select[name=status]').value!==j.status)
  return alert('Save the new application status before drafting a message.')
 const c=find('contacts',j.cid),r=find('res',j.rid),v={message:'Hello '+(c?.name.split(' ')[0]||'Hiring Team')+',\n\n'+({'Recruiter contacted me':'Thank you for reaching out about the '+j.role+' opportunity at '+j.company+'. Could you share the job description and the next steps?',Saved:'I’m interested in the '+j.role+' opening at '+j.company+'. Could you share what the team values most in a candidate?',Interview:'Thank you for considering me for the '+j.role+' position at '+j.company+'. Could you confirm the next steps and any materials I should prepare?',Offer:'Thank you for the '+j.role+' offer. Could you confirm the decision deadline and the next steps in writing?',Accepted:'Thank you for the opportunity to join '+j.company+' as '+j.role+'. I look forward to working with the team. Please let me know if you need anything from me before my start date.',Withdrawn:'Thank you for your time and consideration. I have withdrawn my application for the '+j.role+' position at '+j.company+'. I wish you and the team all the best.',Rejected:'Thank you for considering my application. I would appreciate any feedback you can share.'}[j.status]||'I’m following up on my application for the '+j.role+' role at '+j.company+' submitted on '+fmt(j.applied)+'. Is there an update on the hiring timeline? I’d be happy to provide any additional information.')+'\n\nBest regards,\n'+(r?.name||(demo?'Sample Candidate':'[Your name]')),due:active(j)?date(7):''}
modal((active(j)?'Follow-up · ':'Closing message · ')+j.company,'<p>'+esc(c?.email||'No recruiter email linked')+'</p>'+field(v,'message','Editable message · copy and send yourself','area')+btn('Copy message','copyDraft(this)')+(active(j)?field(v,'due','Next reminder · clear to finish','date'):'<small>This application is closed. No reminder will be scheduled.</small>')+'<small>Log only after contacting the recruiter. Nothing is sent automatically.</small>',x=>{j.due=active(j)?x.due:'';j.log.unshift(date()+(active(j)?' · Followed up — ':' · Closing message — ')+x.message);save()},active(j)?'Log completed follow-up':'Log closing message');$('dialog textarea').rows=10}
async function copyDraft(b){let a=$('dialog textarea');try{await navigator.clipboard.writeText(a.value);b.textContent='Copied'}catch{a.select();b.textContent='Press Ctrl+C to copy'}}
function editGoal(){modal('Career goal',field({goal:data.goal||goal},'goal','Target roles and work preferences','area',true),v=>{data.goal=v.goal;save()})}

function list(){let out='',card=(title,sub,actions)=>'<section class="panel card row"><div><h3>'+esc(title)+'</h3><p class=sub>'+esc(sub)+'</p></div><div class=actions>'+actions+'</div></section>',linked=(k,i)=>data.jobs.filter(j=>j[k]===i).map(j=>btn(esc(j.company+' · '+j.role),"job('"+j.id+"')",'plain')).join('')
if(page===5)out=letterList(card)
if(page===1)out=data.res.map(r=>card(r.title,r.filename||r.name||'Résumé draft',linked('rid',r.id)+btn('Open version',"resume('"+r.id+"')"))).join('')
if(page===2)out=data.contacts.map(c=>card(c.name,[c.company,c.email,c.phone].filter(Boolean).join(' · '),linked('cid',c.id)+btn('Edit recruiter',"contact('"+c.id+"')"))).join('')
if(page===3)out=queue().map(j=>card(when(j.due)+(j.due<date()?' · Overdue':'')+' — '+j.company,j.role+' · '+(find('contacts',j.cid)?.name||'No recruiter'),btn('Details',"job('"+j.id+"')")+btn('Reschedule',"schedule('"+j.id+"')")+btn('Draft message',"draft('"+j.id+"')",'primary'))).join('')
if(page===4)out='<section class="panel card"><div class="row actions"><h2>'+icon('Coach')+' Ask your coach</h2>'+btn('AI Writing Assistant','writingDesk()')+'</div><p class=sub>A local AI classifier matches your question to a coaching topic. Advice uses your saved records and templates.</p><label>Application<select id=target><option value="">All applications</option>'+data.jobs.map(j=>'<option value="'+j.id+'">'+esc(j.role+' · '+j.company)+'</option>').join('')+'</select></label><div class=actions>'+['What should I do next?','Review my résumé','Interview prep','Show my progress','Who should I contact?'].map(t=>btn(t,'ask(this.textContent)')).join('')+'</div><form onsubmit="event.preventDefault();ask(this.question.value)"><label>Your question<input name=question required placeholder="Which jobs need a follow-up?"></label><button class=primary>Ask coach '+icon('arrow')+'</button></form><div class=note id=answer></div><div class=actions id=steps></div></section>'
$('#list').innerHTML=out||'<section class="panel empty">'+['','Create your first résumé or attach a submitted file.','Add your first recruiting contact.','No open reminders. Set a follow-up date on an application.'][page]+btn(['','Build résumé','Add recruiter','View applications'][page],['','resume()','contact()','go(0)'][page])+'</section>'
if(page===4){$('#target').onchange=()=>ask('next');ask('next')}}
function schedule(key){let j=find('jobs',key);modal('Reschedule · '+j.company,field(j,'due','New date · clear to remove reminder','date'),v=>{j.due=v.due;save()})}
// Multinomial naive Bayes trained on short job-search intents, with Laplace smoothing.
const tokenize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z]+/g)||[]
const corpus=['next next priority prioritize today tasks action actions plan focus first do now what should i do next recommendations advice urgent','resume resume resumes match compare gaps missing keywords skills fit description tailor improve review cv qualifications experience relevant','interview interviews interview prepare prep questions practice star examples answer recruiter screening meeting technical','progress progress statistics stats report pipeline total count many applications submitted applied status overview results offers numbers how am i doing','contact recruiter contact follow up follow ups email write draft due overdue reminders reach message send who should i contact check in']
const training=corpus.map(tokenize),vocab=new Set(training.flat())
function predict(q){let words=tokenize(q).filter(w=>vocab.has(w)),scores=training.map(a=>words.reduce((s,w)=>s+Math.log((1+a.filter(x=>x===w).length)/(a.length+vocab.size)),0));return scores.indexOf(Math.max(...scores))}
// Resolve names before applying the general priority queue.
function coachTarget(q,chosen){
 const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu,' ').trim()
 const text=' '+normalize(q)+' '
 function named(field){
  const names=[...new Set(data.jobs.map(j=>normalize(j[field])))].filter(n=>n&&text.includes(' '+n+' '))
  return names.filter(n=>!names.some(m=>m!==n&&(' '+m+' ').includes(' '+n+' ')))
 }
 const companies=named('company'),roles=named('role')
 if(!companies.length&&roles.length&&/\bat\s+\S/i.test(q))
  return {error:'I could not match that employer. Check the company name and job title.'}
 if(!companies.length&&!roles.length){
  if(/\b(?:at|with|for)\s+(?!me\b|my\b|an?\b|the\b|this\b|today\b|tomorrow\b|interviews?\b|follow up\b|next\b)\S/i.test(q))
   return {error:'I could not match that name. Choose the application above or enter the full company and job title.'}
  return {job:chosen}
 }
 const matches=data.jobs.filter(j=>(!companies.length||companies.includes(normalize(j.company)))&&(!roles.length||roles.includes(normalize(j.role))))
 if(matches.length===1)return {job:matches[0]}
 if(matches.includes(chosen)&&companies.length<=1&&roles.length<=1)return {job:chosen}
 return {error:matches.length?'Which application do you mean? Select a specific role above and ask again.':'No application matches that company and title. Check the names and try again.'}
}
function ask(q){
 const target=$('#target'), result=coachTarget(q,find('jobs',target.value))
 if(result.error){$('#answer').textContent=result.error;$('#steps').innerHTML='';return}
 const selected=result.job
 if(selected)target.value=selected.id
 let a=selected?[selected]:data.jobs,kind=predict(q),open=a.filter(active),j=selected||queue().find(x=>x.due<=date())||open.find(x=>x.status==='Offer')||open.find(x=>x.status==='Interview')||queue()[0]||open[0],msg='',actions=''
if(kind===3){msg=a.filter(x=>x.applied).length+' submitted · '+a.filter(x=>x.status==='Saved').length+' saved · '+open.filter(x=>!x.due).length+' open without a reminder.\n'+stages.map(s=>s+' '+a.filter(x=>x.status===s).length).join('  /  ');actions=btn('Open tracker','go(0)')}
else if(!j){msg='Add an open role that fits your goal — '+(data.goal||goal)+'. Record the exact résumé and set a follow-up date.';actions=btn('Add application','job()')}
else{let r=find('res',j.rid),c=find('contacts',j.cid),body=Object.keys(sections).map(k=>r?.[k]||'').join(' ').trim()
msg=j.company+' · '+j.role+' · '+j.status+'\n'
actions=btn('Application details',"job('"+j.id+"')")
if(kind===1){msg+=!r?'Link the résumé you used, then compare it with the job description.':!body?'Enter résumé text in the builder and link the new version. Attached documents are stored without text extraction.':keywords(j.jd||'',body);actions+=btn('Résumé builder','go(1)')}
else if(kind===2){msg+='Practice a 60-second answer — What problem did you solve that prepares you for this '+j.role+' role? Explain the situation, your task, your action and a measurable result.'+(r?.skills?'\nChoose an example involving '+r.skills.split(',')[0]+'.':'')+'\nAsk the team how they measure success in the first 90 days.'}
else if(!active(j))msg+='This role is closed. Record the outcome and any feedback in your notes.'
else if(kind===4||j.due&&j.due<=date()){msg+=(j.due?'Follow-up '+(j.due<date()?'overdue since ':'scheduled for ')+when(j.due)+'. ':'No follow-up scheduled. ')+(c?'Review your last exchange with '+c.name+' before reaching out.':'Link a recruiter or check the application portal.')+' Log your outreach when complete.';actions+=btn('Draft follow-up',"draft('"+j.id+"')")}
else msg+=({'Recruiter contacted me':'Review the recruiter’s message and confirm the requirements before applying.',Offer:'Confirm the decision deadline and compare the role with your goal — '+(data.goal||goal),Interview:'Prepare a concrete example of your work and confirm the interview time.',Saved:'Compare your résumé to the posting before applying. Update the status once submitted.'}[j.status]||(!r?'Link your submitted résumé so you can reference it later.':!c?'Add a recruiting contact from your confirmation email.':'Review your notes before contacting '+c.name+'.'))+(j.due?'\nNext follow-up — '+when(j.due):'\nSet a reminder in application details.')}
$('#answer').textContent=msg;$('#steps').innerHTML=actions}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='CareerDesk-'+(demo?'demo-':'')+date()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
async function restore(el){try{let v=JSON.parse(await el.files[0].text());for(let k of ['jobs','res','contacts'])if(!Array.isArray(v[k])||v[k].some(o=>!/^[-a-f0-9]{36}$/.test(o.id)||Object.values(o).some(x=>typeof x!=='string'&&x!==o.log)))throw Error()
if(v.letters!==undefined&&(!Array.isArray(v.letters)||v.letters.some(l=>!/^[-a-f0-9]{36}$/.test(l.id)||typeof l.body!=='string'||typeof l.title!=='string'||Object.values(l).some(x=>typeof x!=='string'))))throw Error()
if(v.jobs.some(j=>!j.company||!j.role||!stages.includes(j.status)||!Array.isArray(j.log))||v.res.some(r=>r.src&&!/^data:[\w.+/-]*;base64,/.test(r.src)))throw Error()
if(confirm('Replace all records in the '+(demo?'demo':'personal')+' workspace with this backup?')){data=v;save()}}catch{alert('Select a valid CareerDesk JSON backup.')}el.value=''}

