const KEY='smart-pool-maluku4-v1';
const emptyData={schools:[],students:[],staff:[],exams:[],ten_centers:[],ten_candidates:[]};
let data=load(),editing=null;
if(!data.ten_centers.length){
 data.ten_centers=[
  {id:'ten-150841EB',code:'150841EB',name:'Institut Menkao 4',school:'Institut Menkao 4',location:'',createdAt:new Date().toISOString()},
  {id:'ten-150842EB',code:'150842EB',name:'Institut Bita',school:'Institut Bita',location:'',createdAt:new Date().toISOString()},
  {id:'ten-150843EB',code:'150843EB',name:'Institut Peda BU',school:'Institut Peda BU',location:'',createdAt:new Date().toISOString()},
  {id:'ten-150844EB',code:'150844EB',name:'I.T.A Menkao',school:'I.T.A Menkao',location:'',createdAt:new Date().toISOString()},
  {id:'ten-150845EB',code:'150845EB',name:'C.S. Gertrude Abinga',school:'C.S. Gertrude Abinga',location:'',createdAt:new Date().toISOString()}
 ];
 localStorage.setItem(KEY,JSON.stringify(data));
}
const fields={
 schools:[['code','Code établissement','text'],['name','Nom de l’établissement','text'],['regime','Régime de gestion','select',['Public','Conventionné','Privé']],['location','Localisation','text']],
 students:[['matricule','Matricule','text'],['name','Nom complet','text'],['sex','Sexe','select',['F','M']],['school','Établissement','text'],['class','Classe','text'],['option','Option','text']],
 staff:[['matricule','Matricule / DINACOPE','text'],['name','Nom complet','text'],['sex','Sexe','select',['F','M']],['role','Fonction','select',['Enseignant','Directeur','Inspecteur','Agent administratif','Autre']],['school','Établissement / Service','text'],['service','Service / Bureau','text'],['hierarchy_level','Niveau hiérarchique','select',['Chef de Pool','Responsable de service','Chef de bureau / cellule','Agent','Agent d’appoint']],['supervisor','Supérieur hiérarchique','text'],['grade','Grade actuel','text'],['salary_paid','Salaire payé ?','select',['Oui','Non']],['bonus_paid','Prime payée ?','select',['Oui','Non']],['banked','Bancarisé ?','select',['Oui','Non']],['admin_position','Position administrative','text']],
 exams:[['code','Code centre','text'],['center','Nom du centre','text'],['person','Nom de l’intervenant','text'],['role','Rôle','select',['Surveillant','Conseiller d’orientation (COSP)','Chef de centre','Secrétaire de centre']],['sex','Sexe','select',['F','M']],['origin','Provenance','text']],
 ten_centers:[['code','Code centre TENASOSP','text'],['name','Nom du centre','text'],['school','Établissement','text'],['location','Localisation','text']],
 ten_candidates:[['matricule','Matricule officiel (laisser vide pour provisoire)','text'],['name','Nom','text'],['postname','Post-nom','text'],['firstname','Prénom','text'],['sex','Sexe','select',['F','M']],['birth_date','Date de naissance','text'],['birth_place','Lieu de naissance','text'],['school','Établissement','text'],['school_code','Code établissement','text'],['center_code','Code centre','text'],['percentage','Pourcentage','text'],['choice1','Choix d’orientation 1','text'],['choice2','Choix d’orientation 2','text'],['choice3','Choix d’orientation 3','text']]
};
const labels={schools:'Établissements',students:'Élèves',staff:'Personnel',exams:'Affectations',ten_centers:'Centres TENASOSP',ten_candidates:'Candidats TENASOSP'};
function load(){try{return {...emptyData,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return {...emptyData}}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(s){const t=document.getElementById('toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2300)}
function showPage(id){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('visible',p.id===id));document.querySelectorAll('.nav').forEach(n=>n.classList.toggle('active',n.dataset.page===id));document.getElementById('page-title').textContent=({dashboard:'Tableau de bord',schools:'Établissements',students:'Élèves',staff:'Personnel',exams:'Examens & affectations',tenasosp:'TENASOSP',hierarchy:'Mise en place hiérarchique',reports:'Rapports & statistiques'})[id];if(id==='reports')report();if(id==='hierarchy')renderHierarchy()}
document.querySelectorAll('.nav').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>showPage(b.dataset.go)));
function openForm(type,item=null){editing=item?{type,id:item.id}:null;document.getElementById('form-title').textContent=(item?'Modifier : ':'Ajouter : ')+labels[type];const box=document.getElementById('form-fields');box.innerHTML=fields[type].map(([key,label,kind,opts])=>{const val=item?.[key]??'';const req=type==='ten_candidates'?(['name','school'].includes(key)?' required':''):' required';let input=kind==='select'?'<select name="'+key+'"'+req+'><option value="">Sélectionner…</option>'+opts.map(o=>'<option '+(val===o?'selected':'')+'>'+esc(o)+'</option>').join('')+'</select>':'<input name="'+key+'" value="'+esc(val)+'"'+req+' placeholder="'+esc(label)+'">';return '<div class="field"><label>'+esc(label)+'</label>'+input+'</div>'}).join('');document.getElementById('record-dialog').showModal()}
document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>openForm(b.dataset.add)));
document.getElementById('close-dialog').onclick=document.getElementById('cancel-dialog').onclick=()=>document.getElementById('record-dialog').close();
document.getElementById('record-form').addEventListener('submit',e=>{e.preventDefault();let t=editing?.type;if(!t){const title=document.getElementById('form-title').textContent;t=Object.keys(labels).find(k=>title.includes(labels[k]))}const obj=Object.fromEntries(new FormData(e.target));
if(t==='ten_candidates'&&!String(obj.matricule||'').trim())obj.matricule=makeTempMatricule();
if(t==='ten_candidates'&&data.ten_candidates.some(x=>x.matricule===obj.matricule&&x.id!==editing?.id)){toast('Ce matricule existe déjà. Vérifiez le candidat.');return;}
if(editing){data[t]=data[t].map(x=>x.id===editing.id?{...x,...obj}:x);toast('Enregistrement modifié.')}else{obj.id=crypto.randomUUID?crypto.randomUUID():String(Date.now());obj.createdAt=new Date().toISOString();data[t].unshift(obj);toast('Enregistrement ajouté.')}save();document.getElementById('record-dialog').close()});
function renderTable(type){const q=(document.getElementById('search-'+type)?.value||'').toLowerCase();const rows=data[type].filter(x=>Object.values(x).join(' ').toLowerCase().includes(q));const cols=fields[type];document.getElementById('table-'+type).innerHTML=rows.length?rows.map(x=>'<tr>'+cols.map(([k])=>'<td>'+esc(x[k]||'—')+'</td>').join('')+'<td><button class="action" data-edit="'+type+'|'+x.id+'">Modifier</button><button class="action delete" data-delete="'+type+'|'+x.id+'">Supprimer</button></td></tr>').join(''):'<tr><td colspan="'+(cols.length+1)+'" class="empty">Aucun enregistrement. Utilisez le bouton « Ajouter » pour commencer.</td></tr>'}
function render(){Object.keys(labels).forEach(renderTable);renderHierarchy();const n=type=>data[type].length;document.getElementById('count-schools').textContent=n('schools');document.getElementById('count-students').textContent=n('students');document.getElementById('count-staff').textContent=n('staff');document.getElementById('count-centers').textContent=new Set(data.exams.map(x=>x.code||x.center)).size;const girls=data.students.filter(x=>x.sex==='F').length,boys=data.students.filter(x=>x.sex==='M').length,total=girls+boys;document.getElementById('girls-count').textContent=girls;document.getElementById('boys-count').textContent=boys;document.getElementById('girls-bar').style.width=(total?girls/total*100:0)+'%';document.getElementById('boys-bar').style.width=(total?boys/total*100:0)+'%';document.getElementById('gender-note').textContent=total?'Répartition calculée sur '+total+' élève(s).':'Les statistiques apparaîtront après l’enregistrement des élèves.';document.getElementById('recent-list').innerHTML=Object.keys(labels).flatMap(k=>data[k].slice(0,3).map(x=>({type:k,name:x.name||x.person||x.center||x.code,date:x.createdAt||''}))).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5).map(x=>'<div class="recent-row"><span>'+esc(x.name)+'</span><small>'+labels[x.type]+'</small></div>').join('')||'Aucune donnée enregistrée pour le moment.';document.getElementById('report-students').textContent=n('students');document.getElementById('report-staff').textContent=n('staff');document.getElementById('report-girls').textContent=girls;document.getElementById('report-boys').textContent=boys;const tc=data.ten_candidates.length;document.getElementById('ten-centers-count').textContent=data.ten_centers.length;document.getElementById('ten-candidates-count').textContent=tc;document.getElementById('ten-results-count').textContent=data.ten_candidates.filter(x=>x.percentage!==''&&x.percentage!=null).length;document.getElementById('ten-temp-count').textContent=data.ten_candidates.filter(x=>String(x.matricule||'').startsWith('TMP-M4-')).length}
document.addEventListener('click',e=>{const ed=e.target.closest('[data-edit]');if(ed){const [t,id]=ed.dataset.edit.split('|');openForm(t,data[t].find(x=>x.id===id))}const del=e.target.closest('[data-delete]');if(del){const [t,id]=del.dataset.delete.split('|');if(confirm('Confirmer la suppression de cet enregistrement ?')){data[t]=data[t].filter(x=>x.id!==id);save();toast('Enregistrement supprimé.')}}const csv=e.target.closest('[data-csv]');if(csv)downloadCSV(csv.dataset.csv)});
Object.keys(labels).forEach(t=>{const el=document.getElementById('search-'+t);if(el)el.addEventListener('input',()=>renderTable(t));});
function makeTempMatricule(){const year=new Date().getFullYear();const prefix='TMP-M4-'+year+'-';const nums=data.ten_candidates.map(x=>String(x.matricule||'')).filter(x=>x.startsWith(prefix)).map(x=>Number(x.slice(prefix.length))).filter(Number.isFinite);return prefix+String(Math.max(0,...nums)+1).padStart(5,'0');}
document.getElementById('import-ten-candidates').addEventListener('click',()=>document.getElementById('ten-csv-file').click());
document.getElementById('ten-csv-file').addEventListener('change',async e=>{
 const file=e.target.files[0];if(!file)return;
 const textContent=await file.text();const delimiter=(textContent.split(/\r?\n/)[0].includes(';')?';':',');
 const rows=parseCSV(textContent,delimiter);if(rows.length<2){toast('Fichier vide ou format CSV invalide.');e.target.value='';return;}
 const norm=s=>String(s||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9%]/g,'');
 const headers=rows[0].map(norm);
 const aliases={matricule:['matricule','numero matricule'],name:['nom'],postname:['postnom'],firstname:['prenom'],sex:['sexe','genre'],birth_date:['datedenaissance','date naissance'],birth_place:['lieudenaissance','lieunaissance'],school:['etablissement','ecole','nomecole'],school_code:['codeetablissement','codeecole'],center_code:['codecentre','centre'],percentage:['pourcentage','%','resultat'],choice1:['choix1','choixorientation1'],choice2:['choix2','choixorientation2'],choice3:['choix3','choixorientation3']};
 const at=key=>headers.findIndex(h=>aliases[key].includes(h));
 let added=0,skipped=0;
 rows.slice(1).forEach(row=>{if(!row.some(v=>String(v||'').trim()))return;const o={};Object.keys(aliases).forEach(k=>{const i=at(k);o[k]=i>=0?String(row[i]||'').trim():'';});
 if(!o.name){skipped++;return;}if(!o.matricule)o.matricule=makeTempMatricule();
 if(data.ten_candidates.some(x=>x.matricule===o.matricule)){skipped++;return;}
 o.id=crypto.randomUUID?crypto.randomUUID():String(Date.now()+added);o.createdAt=new Date().toISOString();data.ten_candidates.push(o);added++;
 });
 save();toast(added+' candidat(s) importé(s), '+skipped+' ignoré(s).');e.target.value='';
});
function parseCSV(source,delimiter){const out=[];let row=[],cell='',quoted=false;for(let i=0;i<source.length;i++){const c=source[i];if(c==='"'&&quoted&&source[i+1]==='"'){cell+='"';i++;}else if(c==='"'){quoted=!quoted;}else if(c===delimiter&&!quoted){row.push(cell);cell='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&source[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()))out.push(row);row=[];cell='';}else cell+=c;}row.push(cell);if(row.some(v=>v.trim()))out.push(row);return out;}
function downloadCSV(type){const cols=fields[type],rows=[cols.map(x=>x[1]),...data[type].map(x=>cols.map(([k])=>x[k]||''))];const csv='\ufeff'+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\n');download(labels[type].toLowerCase()+'.csv',csv,'text/csv;charset=utf-8')}
function download(name,content,mime){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type:mime}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
document.getElementById('export-all').onclick=()=>download('sauvegarde-smart-pool.json',JSON.stringify(data,null,2),'application/json');
document.getElementById('download-report').onclick=()=>{const rows=[['Indicateur','Valeur'],['Établissements',data.schools.length],['Élèves',data.students.length],['Filles',data.students.filter(x=>x.sex==='F').length],['Garçons',data.students.filter(x=>x.sex==='M').length],['Personnel',data.staff.length],['Affectations',data.exams.length]];download('rapport-pool-maluku4.csv','\ufeff'+rows.map(r=>r.join(';')).join('\n'),'text/csv;charset=utf-8')};
function report(){document.getElementById('report-summary').innerHTML=Object.keys(labels).map(k=>'<p><b>'+labels[k]+':</b> '+data[k].length+' enregistrement(s)</p>').join('')}
render();
function renderHierarchy(){const box=document.getElementById('hierarchy-tree');if(!box)return;const order=['Chef de Pool','Responsable de service','Chef de bureau / cellule','Agent','Agent d’appoint'];const people=[...data.staff].sort((a,b)=>order.indexOf(a.hierarchy_level||'Agent')-order.indexOf(b.hierarchy_level||'Agent'));if(!people.length){box.innerHTML='<p class="empty">Aucun agent enregistré. Ajoutez le personnel, puis renseignez son niveau et son supérieur hiérarchique.</p>';return;}box.innerHTML=order.map(level=>{const group=people.filter(p=>(p.hierarchy_level||'Agent')===level);if(!group.length)return '';return '<div class="hierarchy-level"><h4>'+esc(level)+'</h4><div class="hierarchy-cards">'+group.map(p=>'<article class="hierarchy-card"><strong>'+esc(p.name||'Nom non renseigné')+'</strong><span>'+esc(p.role||'Fonction non précisée')+'</span><small>'+esc(p.service||p.school||'Service non précisé')+'</small>'+(p.supervisor?'<small>Supérieur : '+esc(p.supervisor)+'</small>':'')+'</article>').join('')+'</div></div>'}).join('');}


// === MODULE TENASOSP 2026 : centres, affectations, palmares et statistiques ===
data.ten_assignments = data.ten_assignments || [];
data.ten_publications = data.ten_publications || [];
data.ten_candidates = data.ten_candidates || [];
fields.ten_candidates.unshift(['code_candidat','Code candidat généré','text']);
fields.ten_candidates.push(
 ['participation','Participation','select',['Présent','Absent']],
 ['resultat','Résultat','select',['En attente','Réussi avant délibération','Réussi après délibération','Échec']]
);
const tenRoot=document.getElementById('tenasosp');
const tenExtra=document.createElement('div');
tenExtra.id='tenasosp-workflow';
tenExtra.innerHTML=`
 <div class="panel ten-role-panel">
  <div><h3>Espace utilisateur</h3><p class="muted">Choisissez le profil de démonstration pour afficher les fonctions correspondantes. Les droits réels nécessitent l'activation de l'authentification centrale.</p></div>
  <div class="ten-role-controls"><select id="ten-role"><option value="admin">Administrateur — Informaticien du Pool</option><option value="school">Chef d'établissement</option></select><select id="ten-role-school"><option value="">Établissement concerné</option></select></div>
 </div>
 <div id="ten-admin-tools">\n  <div class="panel"><h3>Codification des candidats</h3><p class="muted">Après réception de la liste nominale, l'administrateur peut générer un code interne unique pour chaque candidat. Le matricule officiel, s'il existe, reste inchangé.</p><button class="btn btn-primary" id="ten-generate-codes">Générer les codes des candidats sans code</button></div>
  <div class="toolbar"><div><h2>Affectation des intervenants</h2><p>Chefs de centre, secrétaires et surveillants.</p></div><button class="btn btn-primary" id="ten-add-assignment">＋ Affecter un intervenant</button></div>
  <div class="panel"><div class="table-wrap"><table><thead><tr><th>Centre</th><th>Intervenant</th><th>Rôle</th><th>Contact</th><th>Action</th></tr></thead><tbody id="ten-assignments-body"></tbody></table></div></div>
  <div class="toolbar"><div><h2>Publication du palmarès</h2><p>Importer un palmarès CSV pour le rendre consultable dans la plateforme.</p></div><label class="btn btn-primary" for="ten-palmares-file">＋ Importer le palmarès CSV</label><input id="ten-palmares-file" type="file" accept=".csv,.txt" hidden></div>
  <div class="panel"><div id="ten-publication-status" class="muted">Aucun palmarès importé.</div></div>
 </div>
 <div class="toolbar"><div><h2>Répartition automatique par centre et établissement</h2><p>Nombre de candidats inscrits calculé depuis la liste nominative.</p></div><button class="btn btn-light" id="ten-refresh-stats">Actualiser</button></div>
 <div class="panel"><div class="table-wrap"><table><thead><tr><th>Centre</th><th>Établissement</th><th>Filles</th><th>Garçons</th><th>Total candidats</th></tr></thead><tbody id="ten-distribution-body"></tbody></table></div></div>
 <div class="toolbar"><div><h2>Statistiques TENASOSP</h2><p>Inscrits, participants, réussites avant/après délibération, échecs et absents.</p></div><button class="btn btn-light" id="ten-export-statistics">Exporter les statistiques CSV</button></div>
 <div class="stats-grid ten-stat-grid">
  <article class="stat-card"><span>Inscrits</span><strong id="ts-inscrits">0</strong></article>
  <article class="stat-card"><span>Participants</span><strong id="ts-participants">0</strong></article>
  <article class="stat-card"><span>Réussites avant</span><strong id="ts-before">0</strong></article>
  <article class="stat-card"><span>Réussites après</span><strong id="ts-after">0</strong></article>
  <article class="stat-card"><span>Échecs</span><strong id="ts-fails">0</strong></article>
  <article class="stat-card"><span>Absents</span><strong id="ts-absents">0</strong></article>
 </div>
 <div class="panel"><h3>Statistiques détaillées par établissement</h3><div class="table-wrap"><table><thead><tr><th>Établissement</th><th>Inscrits F</th><th>Inscrits G</th><th>Inscrits total</th><th>Participants</th><th>Réussites avant</th><th>Réussites après</th><th>Échecs</th><th>Absents</th></tr></thead><tbody id="ten-school-stats-body"></tbody></table></div></div>
`;
tenRoot.appendChild(tenExtra);
function tenSchoolNames(){return [...new Set(data.ten_candidates.map(x=>x.school).filter(Boolean))].sort();}
function tenRole(){return document.getElementById('ten-role').value;}
function tenRenderWorkflow(){
 const schoolSel=document.getElementById('ten-role-school'), old=schoolSel.value;
 schoolSel.innerHTML='<option value="">Établissement concerné</option>'+tenSchoolNames().map(s=>'<option>'+esc(s)+'</option>').join('');
 schoolSel.value=old;
 document.getElementById('ten-admin-tools').style.display=tenRole()==='admin'?'block':'none';
 const chosen=schoolSel.value;
 document.getElementById('table-ten_candidates').closest('.panel').querySelector('.table-tools').style.display='flex';
 document.getElementById('ten-assignments-body').innerHTML=data.ten_assignments.length?data.ten_assignments.map((x,i)=>'<tr><td>'+esc(x.center)+'</td><td>'+esc(x.person)+'</td><td>'+esc(x.role)+'</td><td>'+esc(x.contact||'—')+'</td><td><button class="action delete" data-ten-assignment="'+i+'">Supprimer</button></td></tr>').join(''):'<tr><td colspan="5" class="empty">Aucune affectation.</td></tr>';
 document.getElementById('ten-publication-status').textContent=data.ten_publications.length?'Dernière publication : '+data.ten_publications[data.ten_publications.length-1].name+' — '+data.ten_publications[data.ten_publications.length-1].count+' lignes importées.':'Aucun palmarès importé.';
 const grouped={};
 data.ten_candidates.forEach(c=>{
  const key=(c.center_code||'Centre non affecté')+'||'+(c.school||'Établissement non précisé');
  if(!grouped[key])grouped[key]={center:key.split('||')[0],school:key.split('||')[1],f:0,g:0,total:0};
  grouped[key].total++; if(c.sex==='F')grouped[key].f++; if(c.sex==='M')grouped[key].g++;
 });
 document.getElementById('ten-distribution-body').innerHTML=Object.values(grouped).map(x=>'<tr><td>'+esc(x.center)+'</td><td>'+esc(x.school)+'</td><td>'+x.f+'</td><td>'+x.g+'</td><td><b>'+x.total+'</b></td></tr>').join('')||'<tr><td colspan="5" class="empty">Aucun candidat encodé.</td></tr>';
 const cs=data.ten_candidates.filter(c=>tenRole()==='admin'||!chosen||c.school===chosen);
 const counts={
  inscrits:cs.length,
  participants:cs.filter(c=>c.participation==='Présent').length,
  before:cs.filter(c=>c.resultat==='Réussi avant délibération').length,
  after:cs.filter(c=>c.resultat==='Réussi après délibération').length,
  fails:cs.filter(c=>c.resultat==='Échec').length,
  absents:cs.filter(c=>c.participation==='Absent').length
 };
 Object.entries({'inscrits':'inscrits','participants':'participants','before':'before','after':'after','fails':'fails','absents':'absents'}).forEach(([k,id])=>document.getElementById('ts-'+id).textContent=counts[k]);
 const by={};cs.forEach(c=>{const s=c.school||'Non précisé';if(!by[s])by[s]={f:0,g:0,total:0,participants:0,before:0,after:0,fails:0,absents:0};const z=by[s];z.total++;if(c.sex==='F')z.f++;if(c.sex==='M')z.g++;if(c.participation==='Présent')z.participants++;if(c.resultat==='Réussi avant délibération')z.before++;if(c.resultat==='Réussi après délibération')z.after++;if(c.resultat==='Échec')z.fails++;if(c.participation==='Absent')z.absents++;});
 document.getElementById('ten-school-stats-body').innerHTML=Object.entries(by).map(([s,x])=>'<tr><td>'+esc(s)+'</td><td>'+x.f+'</td><td>'+x.g+'</td><td>'+x.total+'</td><td>'+x.participants+'</td><td>'+x.before+'</td><td>'+x.after+'</td><td>'+x.fails+'</td><td>'+x.absents+'</td></tr>').join('')||'<tr><td colspan="9" class="empty">Aucune statistique disponible.</td></tr>';
}
document.getElementById('ten-role').addEventListener('change',tenRenderWorkflow);
document.getElementById('ten-role-school').addEventListener('change',tenRenderWorkflow);
document.getElementById('ten-generate-codes').addEventListener('click',()=>{\n let n=0;data.ten_candidates.forEach((c)=>{if(!c.code_candidat){c.code_candidat='M4-TEN-2026-'+String(data.ten_candidates.indexOf(c)+1).padStart(5,'0');n++;}});localStorage.setItem(KEY,JSON.stringify(data));render();toast(n+' code(s) candidat généré(s).');\n});\ndocument.getElementById('ten-add-assignment').addEventListener('click',()=>{
 const centers=data.ten_centers.map(x=>x.name+' ['+x.code+']').join('\n');
 const center=prompt('Centre concerné (nom ou code) :\n'+centers);if(!center)return;
 const person=prompt('Nom complet de l’intervenant :');if(!person)return;
 const role=prompt('Rôle : Chef de centre, Secrétaire de centre ou Surveillant');if(!role)return;
 const contact=prompt('Téléphone ou contact (facultatif) :')||'';
 data.ten_assignments.push({center,person,role,contact,createdAt:new Date().toISOString()});localStorage.setItem(KEY,JSON.stringify(data));tenRenderWorkflow();toast('Affectation enregistrée.');
});
document.getElementById('ten-assignments-body').addEventListener('click',e=>{
 const b=e.target.closest('[data-ten-assignment]');if(!b)return;
 if(confirm('Supprimer cette affectation ?')){data.ten_assignments.splice(Number(b.dataset.tenAssignment),1);localStorage.setItem(KEY,JSON.stringify(data));tenRenderWorkflow();}
});
document.getElementById('ten-palmares-file').addEventListener('change',async e=>{
 const file=e.target.files[0];if(!file)return;const raw=await file.text();const rows=parseCSV(raw,raw.split(/\r?\n/)[0].includes(';')?';':',');
 if(rows.length<2){toast('Le fichier CSV est vide ou invalide.');return;}
 const headers=rows[0].map(x=>String(x).trim().toLowerCase());
 const idx=names=>headers.findIndex(h=>names.includes(h));
 const mi=idx(['matricule','numero matricule']),pi=idx(['pourcentage','%','resultat']);
 let matched=0;
 rows.slice(1).forEach(r=>{const m=mi>=0?String(r[mi]||'').trim():'';if(!m)return;const c=data.ten_candidates.find(x=>x.matricule===m);if(c){if(pi>=0)c.percentage=String(r[pi]||'').trim();matched++;}});
 data.ten_publications.push({name:file.name,count:rows.length-1,matched,at:new Date().toISOString()});
 localStorage.setItem(KEY,JSON.stringify(data));render();tenRenderWorkflow();toast('Palmarès importé. '+matched+' candidat(s) rapproché(s) par matricule.');e.target.value='';
});
document.getElementById('ten-refresh-stats').onclick=tenRenderWorkflow;
document.getElementById('ten-export-statistics').onclick=()=>{
 const lines=[['Établissement','Inscrits F','Inscrits G','Inscrits total','Participants','Réussites avant','Réussites après','Échecs','Absents']];
 document.querySelectorAll('#ten-school-stats-body tr').forEach(tr=>{if(tr.querySelectorAll('td').length===9)lines.push([...tr.querySelectorAll('td')].map(td=>td.textContent));});
 const csv='\ufeff'+lines.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\n');
 download('statistiques-tenasosp.csv',csv,'text/csv;charset=utf-8');
};
const oldRender=render;
render=function(){oldRender();tenRenderWorkflow();};
tenRenderWorkflow();
