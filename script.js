// localStorage backend for demo
const DB = {
  save(k,v){localStorage.setItem(k,JSON.stringify(v))},
  load(k,def){try{return JSON.parse(localStorage.getItem(k))||def}catch{return def}},
  push(k,item){const list=DB.load(k,[]);list.push(item);DB.save(k,list);return list}
};

function recommendPlan(user){
  if(user.budget==='High'||user.visitFreq==='Frequently')return'Premium';
  if(user.budget==='Medium'||user.telemedicine==='Yes')return'Standard';
  return'Basic';
}

// registration
document.addEventListener('DOMContentLoaded',()=>{
  document.getElementById('year')?.textContent=new Date().getFullYear();
  document.getElementById('year2')?.textContent=new Date().getFullYear();
  document.getElementById('year3')?.textContent=new Date().getFullYear();
  document.getElementById('year4')?.textContent=new Date().getFullYear();
  document.getElementById('year5')?.textContent=new Date().getFullYear();
  document.getElementById('year6')?.textContent=new Date().getFullYear();

  const regForm=document.getElementById('registerForm');
  if(regForm){
    regForm.addEventListener('submit',e=>{
      e.preventDefault();
      const user={fullName:regForm.fullName.value.trim(),email:regForm.email.value.trim().toLowerCase(),phone:regForm.phone.value,visitFreq:regForm.visitFreq.value,telemedicine:regForm.telemedicine.value,budget:regForm.budget.value,createdAt:new Date().toISOString()};
      if(!user.fullName||!user.email||!regForm.password){} // form doesn't have password here
      const users=DB.load('users',[]);
      if(users.some(u=>u.email===user.email)){alert('An account with that email exists');return}
      user.plan=recommendPlan(user);
      users.push(user);DB.save('users',users);
      localStorage.setItem('currentUserEmail',user.email);
      const mount=document.getElementById('registerResult');
      mount.innerHTML=`<div class="card"><h2>Registration successful 🎉</h2><p>Welcome <b>${user.fullName}</b>. Recommended plan: <b>${user.plan}</b></p><p><a class="btn" href="chat.html">Talk to a doctor</a> <a class="btn secondary" href="appointment.html">Book appointment</a></p></div>`;
    });
  }

  // chat
  const chatForm=document.getElementById('chatForm');
  const chatBox=document.getElementById('chatBox');
  if(chatForm && chatBox){
    function renderChat(){chatBox.innerHTML='';DB.load('messages',[]).forEach(m=>{const d=document.createElement('div');d.className='msg '+(m.role==='you'?'you':'doc');d.innerText=m.text;chatBox.appendChild(d)});chatBox.scrollTop=chatBox.scrollHeight}
    renderChat();
    chatForm.addEventListener('submit',e=>{e.preventDefault();const text=chatForm.message.value.trim();if(!text)return;DB.push('messages',{role:'you',text,time:Date.now()});renderChat();chatForm.reset();setTimeout(()=>{const canned=['Doctor: Thanks for your message. Rest and hydrate.','Doctor: Monitor symptoms and book if worse.','Doctor: Please tell me how long this has lasted.'];const reply=canned[Math.floor(Math.random()*canned.length)];DB.push('messages',{role:'doc',text:reply,time:Date.now()});renderChat()},800)});
  }

  // diagnosis
  const dxForm=document.getElementById('dxForm');
  if(dxForm){
    dxForm.addEventListener('submit',e=>{e.preventDefault();const syms=[...dxForm.querySelectorAll('input[type=checkbox]:checked')].map(i=>i.value);const note=dxForm.freeText.value.trim();let result='Monitor at home. If worse, see a doctor.';const s=new Set(syms.map(x=>x.toLowerCase()));if(s.has('cold')&&s.has('cough'))result='Likely common cold. Rest & fluids.';if(s.has('fever')&&s.has('cough'))result='Possible viral infection. Seek care if persistent.';if(s.has('chest pain')&&s.has('shortness of breath'))result='Urgent: seek emergency care.';document.getElementById('dxResult').innerHTML=`<div class='card'><h3>Feedback</h3><p>${result}</p></div>`;DB.push('diagnoses',{symptoms:syms,note,result,time:Date.now()})});
  }

  // appointment
  const apptForm=document.getElementById('apptForm');
  if(apptForm){
    apptForm.addEventListener('submit',e=>{e.preventDefault();const appt={name:apptForm.name.value.trim(),reason:apptForm.reason.value.trim(),date:apptForm.date.value,time:apptForm.time.value,hospital:apptForm.hospital.value||apptForm.nearest.value,createdAt:Date.now()};if(!appt.name||!appt.reason||!appt.date||!appt.time){alert('Complete all fields');return}DB.push('appointments',appt);alert(`Appointment booked for ${appt.name} at ${appt.hospital} on ${appt.date} ${appt.time}`);window.location.href='index.html'})
  }

  // dashboard
  const apptsMount=document.getElementById('apptsMount');if(apptsMount){const appts=DB.load('appointments',[]).slice(-5).reverse();if(appts.length===0){apptsMount.innerHTML='<p class="small">No appointments yet.</p>'}else{apptsMount.innerHTML='<table class="table"><thead><tr><th>When</th><th>Hospital</th><th>Reason</th></tr></thead><tbody>'+appts.map(a=>`<tr><td>${a.date} ${a.time||''}</td><td>${a.hospital||''}</td><td>${a.reason||''}</td></tr>`).join('')+'</tbody></table>'}}
  const msgsMount=document.getElementById('msgsMount');if(msgsMount){const msgs=DB.load('messages',[]).slice(-5).reverse();if(msgs.length===0)msgsMount.innerHTML='<p class="small">No messages yet.</p>';else msgsMount.innerHTML=msgs.map(m=>`<div class="msg ${m.role==='you'?'you':'doc'}">${m.text}</div>`).join('')}
});
