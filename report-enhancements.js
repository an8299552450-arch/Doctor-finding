/* Voice reporting, seven-day history and report insights */
(function(){
  const HISTORY_KEY='doctorBrandReportHistory.v1';
  const $r=id=>document.getElementById(id);
  const readHistory=()=>{
    const parse=key=>{try{const value=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value:[]}catch(e){return []}};
    const normalize=item=>{let date=String(item.date||'');if(/^\d{2}\/\d{2}\/\d{4}$/.test(date)){const [dd,mm,yyyy]=date.split('/');date=yyyy+'-'+mm+'-'+dd}return {...item,date,doctors:item.doctors||[],reminders:item.reminders||[],pharmacies:item.pharmacies||[],text:item.text||''}};
    const all=[...parse(HISTORY_KEY),...parse('doctorBrandApp.history.v1')].map(normalize);
    const unique=new Map();all.forEach(item=>{if(item.date&&item.text){const old=unique.get(item.date);if(!old||Number(item.savedAt||0)>Number(old.savedAt||0))unique.set(item.date,item)}});
    return [...unique.values()];
  };
  const dateKey=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
  const prune=items=>items.map(x=>{let date=String(x.date||'').trim();const parts=date.split('/');if(parts.length===3&&parts[2].length===4)date=parts[2]+'-'+parts[1]+'-'+parts[0];return {...x,date,savedAt:Number(x.savedAt)||0,doctors:Array.isArray(x.doctors)?x.doctors:[],reminders:Array.isArray(x.reminders)?x.reminders:[],pharmacies:Array.isArray(x.pharmacies)?x.pharmacies:[],text:String(x.text||'')}}).filter(x=>{const valid=x.date.length===10&&x.date[4]==='-'&&x.date[7]==='-'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date);if(!valid||!x.text.trim())return false;const age=Math.floor((Date.parse(dateKey()+'T00:00:00')-Date.parse(x.date+'T00:00:00'))/86400000);return Number.isFinite(age)&&age>=0&&age<7}).sort((a,b)=>b.savedAt-a.savedAt).slice(0,7);
  let history=prune(readHistory());
  const persist=()=>{history=prune(history);const data=JSON.stringify(history);localStorage.setItem(HISTORY_KEY,data);localStorage.setItem('doctorBrandApp.history.v1',data);renderHistory()};
  function makeControls(){
    const card=$r('reportGreeting')?.closest('.form-card');if(!card||$r('voiceReportTools'))return;
    const tools=document.createElement('section');tools.id='voiceReportTools';tools.className='report-tools';
    tools.innerHTML='<div class="tools-head"><div><b>Voice report assistant</b><small>Speak in Hindi or English. Check the text before generating.</small></div><select id="voiceLanguage" aria-label="Voice language"><option value="en-IN">English (India)</option><option value="hi-IN">Hindi (India)</option></select></div><div class="voice-buttons"><button type="button" class="secondary" data-voice="reminderNames">🎙 Reminder</button><button type="button" class="secondary" data-voice="reportNames">🎙 Call plan</button><button type="button" class="secondary" data-voice="pharmacyNames">🎙 Pharmacy</button></div><p id="voiceStatus" class="muted" role="status">Tap a microphone and speak. Voice recognition needs microphone permission and internet/browser support.</p><div class="analysis-panel"><div class="tools-head"><b>Daily report analysis</b><button type="button" class="secondary" id="analyzeReport">Analyze & suggest</button></div><div id="reportAnalysis" class="muted">Generate or enter today&#39;s activity, then analyze it for suggestions.</div></div><div class="history-shortcut"><span>Need an earlier report?</span><button type="button" class="secondary" id="openHistoryPage">Open report history →</button></div>';
    const generate=card.querySelector('button[onclick="generateReport()"]');card.insertBefore(tools,generate);
    tools.querySelectorAll('[data-voice]').forEach(b=>b.addEventListener('click',()=>startVoice(b.dataset.voice)));
    $r('analyzeReport').addEventListener('click',analyzeReport);$r('openHistoryPage').addEventListener('click',()=>window.openHistory());
  }
  function startVoice(target){
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){$r('voiceStatus').textContent='Voice recognition is not supported in this browser. Open the app in updated Chrome and allow microphone access.';return}
    const rec=new SR();rec.lang=$r('voiceLanguage').value;rec.continuous=false;rec.interimResults=false;
    $r('voiceStatus').textContent='Listening… speak now.';
    rec.onresult=e=>{const said=e.results[0][0].transcript.trim();if(/^(please\s+)?generate (the )?report[.! ]*$/i.test(said)){ $r('voiceStatus').textContent='Generating report from the entered fields…';window.generateReport();return }if(/^(please\s+)?analy[sz]e (the )?report[.! ]*$/i.test(said)){analyzeReport();$r('voiceStatus').textContent='Report analysis completed.';return}const area=$r(target);area.value+=(area.value.trim()?'\n':'')+said;area.dispatchEvent(new Event('input',{bubbles:true}));$r('voiceStatus').textContent='Added: '+said+' — review the text before generating.'};
    rec.onerror=e=>{$r('voiceStatus').textContent='Voice input error: '+e.error+'. Check microphone permission and try again.'};
    rec.onend=()=>{if($r('voiceStatus').textContent==='Listening… speak now.')$r('voiceStatus').textContent='No speech captured. Tap the microphone and try again.'};
    try{rec.start()}catch(e){$r('voiceStatus').textContent='Could not start microphone: '+e.message}
  }
  function capture(){
    const get=id=>($r(id)?.value||'').split('\n').map(x=>x.trim()).filter(Boolean);
    return {date:$r('reportDate').value||dateKey(),greeting:$r('reportGreeting').value||'Good Evening Sir,',reminders:get('reminderNames'),doctors:get('reportNames'),pharmacies:get('pharmacyNames'),text:$r('reportOutput').value||''};
  }
  function saveCurrentReport(){
    const x=capture();
    if(!x.text.trim())return false;
    let reportDate=String(x.date||dateKey()).trim();
    const parts=reportDate.split('/');if(parts.length===3&&parts[2].length===4)reportDate=parts[2]+'-'+parts[1]+'-'+parts[0]
    if(!(reportDate.length===10&&reportDate[4]==='-'&&reportDate[7]==='-'))reportDate=dateKey();
    const stamp=Date.now();
    const item={id:reportDate+'-'+stamp,date:reportDate,greeting:x.greeting,reminders:x.reminders,doctors:x.doctors,pharmacies:x.pharmacies,text:x.text,savedAt:stamp};
    try{
      history=prune([...readHistory().filter(h=>h.date!==reportDate),item]);
      const data=JSON.stringify(history);
      localStorage.setItem(HISTORY_KEY,data);
      localStorage.setItem('doctorBrandApp.history.v1',data);
      history=prune(readHistory());
      renderHistory();
      if($r('historyCount'))$r('historyCount').textContent=history.length+' / 7';
      if($r('historyTotal'))$r('historyTotal').textContent=String(history.length);
      return history.some(h=>h.date===reportDate&&h.text===x.text);
    }catch(error){
      if($r('reportStatus'))$r('reportStatus').textContent='Could not save report: '+error.message+' Check phone storage space.';
      return false;
    }
  }
  window.toggleReportEdit=function(){
    const area=$r('reportOutput'),button=$r('editReport');
    if(!area||!area.value.trim())return;
    const isReadOnly=area.readOnly || area.hasAttribute('readonly');
    if(isReadOnly){
      area.readOnly=false;
      area.removeAttribute('readonly');
      area.disabled=false;
      area.setAttribute('inputmode','text');
      area.setAttribute('autocapitalize','sentences');
      if(button)button.textContent='Finish editing';
      if($r('saveReport'))$r('saveReport').disabled=false;
      if($r('copyReport'))$r('copyReport').disabled=false;
      if($r('reportStatus'))$r('reportStatus').textContent='Editing is ON. Tap inside the report if the keyboard does not open automatically, make your changes, then tap Finish editing.';
      // Focus is triggered directly from the Edit button tap for mobile browsers.
      area.removeAttribute('disabled');area.disabled=false;
      try{area.focus({preventScroll:false})}catch(e){area.focus()}
      try{area.click();const end=area.value.length;area.setSelectionRange(end,end)}catch(e){}
      if($r('reportStatus'))$r('reportStatus').textContent='Editing is ON. Tap the report text if your keyboard does not appear.';
      setTimeout(()=>{if(!area.readOnly){try{area.focus({preventScroll:false})}catch(e){area.focus()}}},250);
    }else{
      area.readOnly=true;
      area.setAttribute('readonly','readonly');
      if(button)button.textContent='Edit report';
      if($r('saveReport'))$r('saveReport').disabled=false;
      if($r('copyReport'))$r('copyReport').disabled=false;
      if($r('reportStatus'))$r('reportStatus').textContent='Editing finished. Tap Save report to History to keep your changes.';
    }
  };
  $r('reportOutput')?.addEventListener('input',function(){
    if($r('saveReport'))$r('saveReport').disabled=false;
    if($r('reportStatus'))$r('reportStatus').textContent='Unsaved edits. Tap Save report to History.';
  });
  window.saveReportToHistory=function(){
    if(!$r('reportOutput')?.value.trim()){
      if($r('reportStatus'))$r('reportStatus').textContent='Generate the report first, then save it to History.';
      return;
    }
    const saved=saveCurrentReport();
    if(saved){
      if($r('saveReport'))$r('saveReport').disabled=false;
      if($r('reportStatus'))$r('reportStatus').textContent='Report saved successfully. Saved reports: '+history.length+'/7.';
    }
  };
  function analyzeReport(){
    const x=capture(),notes=[];
    if(!x.reminders.length)notes.push('Reminder Plan is empty. Add a reminder or confirm that there are none.');
    if(!x.doctors.length)notes.push('Call Plan is empty. Add doctors visited today or confirm Nil.');
    if(!x.pharmacies.length)notes.push('Pharmacy Visit is empty. Add visits or confirm Nil.');
    const reminders=x.reminders.map(s=>s.toLowerCase());
    const repeated=x.reminders.filter((v,i)=>reminders.indexOf(v.toLowerCase())!==i);
    if(repeated.length)notes.push('Duplicate reminder entries: '+[...new Set(repeated)].join(', ')+'.');
    const called=new Set(x.doctors.map(s=>s.toLowerCase()));
    const reminderNotCalled=x.reminders.filter(s=>!called.has(s.toLowerCase())&&!s.toLowerCase().includes('hospital'));
    if(reminderNotCalled.length)notes.push('Reminder names not present in today’s Call Plan: '+reminderNotCalled.join(', ')+'. Consider whether a call/visit should be added.');
    const last=history.filter(h=>h.date!==x.date);
    const recentNames=[...new Set(last.flatMap(h=>h.doctors||[]))];
    const notToday=recentNames.filter(n=>!called.has(n.toLowerCase()));
    if(notToday.length)notes.push('Doctors appearing in saved reports from the last 7 days but not in today’s Call Plan: '+notToday.slice(0,8).join(', ')+'. Review whether follow-up is due.');
    if(!notes.length)notes.push('The report has entries in all three sections and no duplicate reminder names were detected. Review doctor-brand mapping before sharing.');
    const panel=$r('reportAnalysis');panel.innerHTML='';const ul=document.createElement('ul');notes.forEach(n=>{const li=document.createElement('li');li.textContent=n;ul.appendChild(li)});panel.appendChild(ul);
    const missing=recentNames.filter(n=>!called.has(n.toLowerCase()));if(missing.length){const b=document.createElement('button');b.className='secondary';b.type='button';b.textContent='Add recent doctors to Call Plan';b.onclick=()=>{$r('reportNames').value=[...new Set([...x.doctors,...missing])].join('\n');$r('reportNames').dispatchEvent(new Event('input',{bubbles:true}));};panel.appendChild(b)}
  }
  function renderHistory(){
    history=prune(readHistory());
    const box=$r('reportHistory');if(!box)return;box.innerHTML='';
    const count=$r('historyCount');if(count)count.textContent=history.length+' / 7';
    const total=$r('historyTotal');if(total)total.textContent=history.length;
    const query=($r('historySearch')?.value||'').trim().toLowerCase();
    const shown=history.filter(h=>(h.date||'').includes(query)||(h.doctors||[]).some(n=>n.toLowerCase().includes(query))||(h.text||'').toLowerCase().includes(query));
    if(!history.length){box.innerHTML='<div class="history-empty"><span>◷</span><b>No saved reports yet</b><p>Generate your first WhatsApp report. It will appear here automatically.</p><button type="button" class="primary" id="historyMakeReport">Create a report</button></div>';const b=$r('historyMakeReport');if(b)b.onclick=()=>window.openReports();return}
    if(!shown.length){box.innerHTML='<p class="muted history-no-results">No reports match your search.</p>';return}
    shown.forEach(h=>{
      const item=document.createElement('article');item.className='history-card';
      const top=document.createElement('div');top.className='history-card-top';
      const date=document.createElement('div');date.className='history-date';date.textContent=h.date;
      const tag=document.createElement('span');tag.className='history-tag';tag.textContent='SAVED';
      top.append(date,tag);
      const stats=document.createElement('div');stats.className='history-stats';
      [['Doctors',(h.doctors||[]).length],['Reminders',(h.reminders||[]).length],['Pharmacies',(h.pharmacies||[]).length]].forEach(([label,value])=>{const s=document.createElement('span');s.innerHTML='<b>'+value+'</b> '+label;stats.appendChild(s)});
      const preview=document.createElement('p');preview.className='history-preview';preview.textContent=(h.doctors||[]).slice(0,3).join(' · ')||'No doctor names recorded';
      const actions=document.createElement('div');actions.className='history-actions';
      const view=document.createElement('button');view.className='primary';view.textContent='View report';view.onclick=()=>{window.openReports();$r('reportDate').value=h.date;$r('reportGreeting').value=h.greeting||'Good Evening Sir,';$r('reminderNames').value=(h.reminders||[]).join('\n');$r('reportNames').value=(h.doctors||[]).join('\n');$r('pharmacyNames').value=(h.pharmacies||[]).join('\n');$r('reportOutput').value=h.text||'';$r('reportOutput').setAttribute('readonly','readonly');if($r('editReport')){$r('editReport').disabled=!h.text;$r('editReport').textContent='Edit report'}$r('copyReport').disabled=!h.text;if($r('saveReport'))$r('saveReport').disabled=!h.text;$r('reportStatus').textContent='Loaded saved report for '+h.date};
      const copy=document.createElement('button');copy.className='secondary';copy.textContent='Copy';copy.onclick=async()=>{try{await navigator.clipboard.writeText(h.text);copy.textContent='Copied ✓';setTimeout(()=>copy.textContent='Copy',1500)}catch(e){$r('reportOutput').value=h.text;$r('reportOutput').select();document.execCommand('copy');copy.textContent='Copied ✓';setTimeout(()=>copy.textContent='Copy',1500)}};
      actions.append(view,copy);item.append(top,stats,preview,actions);box.appendChild(item);
    });
  }
  window.renderReportHistory=renderHistory;
  $r('historySearch')?.addEventListener('input',renderHistory);
  window.addEventListener('storage',event=>{if(event.key===HISTORY_KEY||event.key==='doctorBrandApp.history.v1'){history=prune(readHistory());renderHistory()}});
  const originalCopy=window.copyReportText;
  window.copyReportText=async function(){
    if(typeof originalCopy==='function')await originalCopy.apply(this,arguments);
    if($r('reportOutput')?.value){
      saveCurrentReport();
      if($r('saveReport'))$r('saveReport').disabled=false;
      if($r('reportStatus'))$r('reportStatus').textContent='Report copied and automatically saved in 7-day history.';
    }
  };
  const originalGenerate=window.generateReport;
  window.generateReport=function(){originalGenerate.apply(this,arguments);if($r('reportOutput').value){$r('reportOutput').setAttribute('readonly','readonly');if($r('editReport')){$r('editReport').disabled=false;$r('editReport').textContent='Edit report'}saveCurrentReport();if($r('saveReport'))$r('saveReport').disabled=false;$r('reportStatus').textContent+=' Saved in 7-day history.'}};
  const originalBackup=window.backupToPhone;
  window.backupToPhone=async function(){
    try{const payload={app:'Doctor Finding',version:2,createdAt:new Date().toISOString(),data:db,reportHistory:history};const file=new File([JSON.stringify(payload,null,2)],'doctor-finding-backup-'+dateKey()+'.json',{type:'application/json'});if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Doctor Finding backup',text:'Save this backup file in your phone storage.'});return}const url=URL.createObjectURL(file);const a=document.createElement('a');a.href=url;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);alert('Backup file created. Check your Downloads folder and keep a copy in your phone storage.')}catch(e){if(e.name!=='AbortError')alert('Could not create backup: '+e.message)}
  };
  const originalRestore=window.restoreFromPhone;
  window.restoreFromPhone=function(file){
    if(!file)return;
    const reader=new FileReader();
    reader.onload=()=>{
      try{
        const parsed=JSON.parse(reader.result);
        const incoming=parsed&&parsed.data?parsed.data:parsed;
        if(!incoming||!Array.isArray(incoming.doctors)||!incoming.categories||typeof incoming.categories!=='object')throw new Error('This is not a valid Doctor Finding backup.');
        if(!confirm('Restore this backup? Your current data will first be saved as a recovery backup on this device.'))return;
        const currentHistory=readHistory();
        const recovery={app:'Doctor Finding Recovery',version:1,createdAt:new Date().toISOString(),data:db,reportHistory:currentHistory};
        const recoveryText=JSON.stringify(recovery);
        try{
          localStorage.setItem('doctorBrandApp.preRestoreRecovery.v1',recoveryText);
          localStorage.setItem('doctorBrandApp.preRestoreRecoveryAt',recovery.createdAt);
        }catch(storageError){
          throw new Error('Could not create the safety backup because phone storage is full. Nothing was restored. Free some storage and try again.');
        }
        const restored=JSON.parse(JSON.stringify(incoming));
        restored.images=restored.images||{};
        restored.doctors.forEach(d=>{d.customBrands=Array.isArray(d.customBrands)?d.customBrands:[];d.hidden=Array.isArray(d.hidden)?d.hidden:[];d.categories=Array.isArray(d.categories)?d.categories:[]});
        const backupHistory=Array.isArray(parsed.reportHistory)?parsed.reportHistory:(Array.isArray(parsed.history)?parsed.history:[]);
        db=restored;
        history=prune(backupHistory);
        localStorage.setItem(HISTORY_KEY,JSON.stringify(history));
        localStorage.setItem('doctorBrandApp.history.v1',JSON.stringify(history));
        save();
        renderHome();
        renderHistory();
        alert('Backup restored successfully. Your previous data is also saved on this device as a recovery backup.');
      }catch(e){alert('Restore failed: '+e.message)}
    };
    reader.onerror=()=>alert('Could not read the selected backup file. Please choose the JSON backup again.');
    reader.readAsText(file);
  };
  window.restoreSafetyBackup=function(){try{const raw=localStorage.getItem('doctorBrandApp.preRestoreRecovery.v1');if(!raw){alert('No pre-restore recovery backup is available on this device.');return}const recovery=JSON.parse(raw);const incoming=recovery&&recovery.data;if(!incoming||!Array.isArray(incoming.doctors)||!incoming.categories)throw new Error('The recovery backup is invalid.');if(!confirm('Recover the data that was on this device before the last restore? Current data will be replaced.'))return;db=JSON.parse(JSON.stringify(incoming));db.doctors.forEach(d=>{d.customBrands=Array.isArray(d.customBrands)?d.customBrands:[];d.hidden=Array.isArray(d.hidden)?d.hidden:[]});history=prune(Array.isArray(recovery.reportHistory)?recovery.reportHistory:[]);localStorage.setItem(HISTORY_KEY,JSON.stringify(history));localStorage.setItem('doctorBrandApp.history.v1',JSON.stringify(history));save();renderHome();renderHistory();alert('Previous data recovered successfully.')}catch(e){alert('Recovery failed: '+e.message)}};
  makeControls();renderHistory();
  const d=$r('reportDate');if(d)d.addEventListener('change',()=>{history=prune(history);renderHistory()});
})();