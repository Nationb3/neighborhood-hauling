(function(){
  const MATERIALS = {
    'Red cinder':{price:38,density:.6},
    '3/4" minus':{price:34,density:1.4},
    'Topsoil':{price:39,density:1.1},
    'Pea gravel':{price:45,density:1.4},
    'Fill dirt':{price:22,density:1.3}
  };
  const ZONES = {
    'Bend':{fee:125,label:'Zone 1 · Bend'},
    'Tumalo / Sunriver':{fee:165,label:'Zone 2'},
    'Redmond / Sisters / La Pine':{fee:195,label:'Zone 3'},
    'Somewhere else':{fee:null,label:'Zone 4 / outside area'}
  };
  const HAUL = {
    'Dirt / spoils':295,'Concrete / asphalt':345,'Yard debris':265,'Mixed demo':375
  };
  const FAQ = [
    {k:['minimum','smallest','small load','one yard','1 yard'],a:'The minimum is one yard. Small loads go in our single-axle truck so you are not paying to move a half-empty tandem.'},
    {k:['soon','how fast','tomorrow','today','when can','lead time'],a:'Most loads go out within 2–4 business days, often next day in winter. I can show you open delivery days if you want to book.'},
    {k:['driveway','damage','crack','paver'],a:'A loaded tandem can weigh 50,000 lbs. On concrete or pavers we drop on plywood or near the edge, and the driver will flag any risky spot before dumping.'},
    {k:['home','be there','present'],a:'You do not need to be home. Mark the spot with a flag or chalk and we will text a photo when the load is dropped.'},
    {k:['haul-off','haul off','dump fee','take away','remove','removal'],a:'Haul-off is priced by the load and includes the truck, loading with our machine and dump or recycling fees. Want me to start a haul-off booking?'},
    {k:['contractor','builder','hourly','account','billing'],a:'Yes, we run hourly and daily trucking for contractors, multiple trucks, and monthly billing. Pick "Contractor trucking" and we will set it up.'},
    {k:['price','cost','how much','rate','charge'],a:'Material runs from $22/yd (fill dirt) to $45/yd (pea gravel). Delivery is a flat $125 in Bend, $165 to Tumalo or Sunriver, and $195 to Redmond, Sisters or La Pine.'},
    {k:['hours','open','sunday','saturday'],a:'We deliver Monday–Friday 7am–5pm and Saturday 8am–2pm. Closed Sundays.'},
    {k:['cinder'],a:'Red cinder is the Bend classic: light, drains fast and does not wash out. Great for driveways, xeriscape and trails. From $38/yd.'},
    {k:['area','redmond','sisters','la pine','prineville','madras','serve'],a:'We serve Bend, Tumalo, Sunriver, Redmond, Sisters, La Pine and Terrebonne at flat rates. Prineville and Madras are quoted by phone.'}
  ];

  let s = {}; let step = null;
  const $ = sel => document.querySelector(sel);

  // ---------- build UI ----------
  const launcher = document.createElement('button');
  launcher.className = 'chat-launch'; launcher.type = 'button';
  launcher.setAttribute('aria-controls','chatPanel'); launcher.setAttribute('aria-expanded','false');
  launcher.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>Book a load</span>';
  const panel = document.createElement('section');
  panel.className = 'chat'; panel.id = 'chatPanel'; panel.setAttribute('aria-label','Booking assistant'); panel.hidden = true;
  panel.innerHTML =
    '<header class="chat__head"><div><p class="chat__title">Book with Neighborhood Hauling</p><p class="chat__status"><span class="chat__dot"></span>Usually confirms within an hour</p></div>' +
    '<div class="chat__tools"><button type="button" class="chat__icon" data-act="restart" aria-label="Start over" title="Start over"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg></button>' +
    '<button type="button" class="chat__icon" data-act="close" aria-label="Close chat" title="Close"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div></header>' +
    '<div class="chat__log" role="log" aria-live="polite"></div>' +
    '<div class="chat__chips"></div>' +
    '<form class="chat__form"><label for="chatInput" class="visually-hidden">Message</label><input id="chatInput" autocomplete="off" placeholder="Type a message…"><button type="submit" aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/></svg></button></form>';
  document.body.append(launcher, panel);
  const log = panel.querySelector('.chat__log'), chips = panel.querySelector('.chat__chips'),
        form = panel.querySelector('.chat__form'), input = panel.querySelector('#chatInput');

  function open(){ panel.hidden = false; launcher.setAttribute('aria-expanded','true'); document.body.classList.add('chat-open'); if(!log.children.length) start(); setTimeout(()=>input.focus(),50); }
  function close(){ panel.hidden = true; launcher.setAttribute('aria-expanded','false'); document.body.classList.remove('chat-open'); launcher.focus(); }
  launcher.addEventListener('click', () => panel.hidden ? open() : close());
  panel.querySelector('[data-act=close]').addEventListener('click', close);
  panel.querySelector('[data-act=restart]').addEventListener('click', () => { log.innerHTML=''; start(); });
  document.addEventListener('keydown', e => { if(e.key==='Escape' && !panel.hidden) close(); });
  document.querySelectorAll('[data-open-chat]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); open(); }));

  // ---------- messaging ----------
  function scroll(){ log.scrollTop = log.scrollHeight; }
  function user(text){ const m = document.createElement('div'); m.className='msg msg--me'; m.textContent=text; log.append(m); scroll(); }
  function bot(text, opts={}){
    return new Promise(res => {
      const t = document.createElement('div'); t.className='msg msg--bot msg--typing'; t.innerHTML='<span></span><span></span><span></span>'; log.append(t); scroll();
      setTimeout(() => {
        t.classList.remove('msg--typing'); t.textContent = '';
        if (opts.node) t.append(opts.node); else t.textContent = text;
        scroll(); res();
      }, opts.fast ? 250 : 550);
    });
  }
  function setChips(list, handler){
    chips.innerHTML = '';
    list.forEach(label => {
      const b = document.createElement('button'); b.type='button'; b.className='chip'; b.textContent = label;
      b.addEventListener('click', () => { chips.innerHTML=''; user(label); handler(label); });
      chips.append(b);
    });
  }
  function ask(text, chipList, handler, placeholder, accepts){
    if (accepts) handler.accepts = v => accepts.test(v);
    step = handler; input.placeholder = placeholder || 'Type a message…';
    chips.innerHTML = '';
    return bot(text).then(() => { if (chipList) setChips(chipList, handler); });
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = input.value.trim(); if(!v) return;
    input.value=''; chips.innerHTML=''; user(v);
    const faq = matchFaq(v);
    if (step && step.free) { step(v); return; }
    if (step && step.accepts && step.accepts(v)) { step(v); return; }
    if (faq) { bot(faq).then(resume); return; }
    if (step) { step(v); return; }
    bot("I can book a delivery or haul-off, or answer questions about materials, prices and delivery areas.").then(start);
  });
  function matchFaq(v){ const t=v.toLowerCase(); const f = FAQ.find(q => q.k.some(k => t.includes(k))); return f && f.a; }
  let resumeFn = null;
  function resume(){ if (resumeFn) resumeFn(); else start(); }
  function mark(fn){ resumeFn = fn; return fn(); }
  const money = n => '$' + Math.round(n).toLocaleString();

  // ---------- flows ----------
  function start(){
    s = {}; resumeFn = null;
    mark(() => ask("Hi, I'm the Neighborhood Hauling booking assistant. What can we do for you?",
      ['Material delivery','Haul-off','Contractor trucking','Ask a question'], pickService, null, /^(book|deliver|haul|contract)/i));
  }
  function pickService(v){
    const t = v.toLowerCase();
    if (t.includes('haul')) { s.service='Haul-off'; return haulWhat(); }
    if (t.includes('contract')) { s.service='Contractor trucking'; return contractor(); }
    if (t.includes('question')) { step = null; resumeFn = null; return bot('Sure — ask me anything about materials, prices, timing or delivery areas.').then(()=>{ step = null; setChips(['What does delivery cost?','Minimum order?','Do I need to be home?'], q => { const a = matchFaq(q); bot(a).then(()=>setChips(['Book a delivery','Book a haul-off'], pickService)); }); }); }
    if (t.includes('deliver') || t.includes('book') || Object.keys(MATERIALS).some(m=>t.includes(m.toLowerCase()))) { s.service='Delivery'; return material(); }
    const faq = matchFaq(v); if (faq) return bot(faq).then(start);
    return ask('Got it. Is this a material delivery, a haul-off, or contractor trucking?', ['Material delivery','Haul-off','Contractor trucking'], pickService);
  }

  // delivery
  function material(){
    mark(() => ask('Which material do you need?', [...Object.keys(MATERIALS),'Not sure'], v => {
      const m = Object.keys(MATERIALS).find(k => v.toLowerCase().includes(k.toLowerCase().replace('"','')) || v.toLowerCase().includes(k.toLowerCase()));
      if (m) { s.material = m; return qty(); }
      if (/minus|base|3\/4/.test(v.toLowerCase())) { s.material='3/4" minus'; return qty(); }
      if (/soil|dirt/.test(v.toLowerCase())) { s.material= /fill/.test(v.toLowerCase())?'Fill dirt':'Topsoil'; return qty(); }
      return advise();
    }, 'Material', /cinder|minus|base|soil|dirt|pea|gravel|not sure/i));
  }
  function advise(){
    ask("No problem. What's the project?", ['Driveway or parking','Garden beds or lawn','Paths or play area','Filling a low spot'], v => {
      const t = v.toLowerCase();
      const rec = t.includes('drive')||t.includes('park') ? ['3/4" minus','Compacts hard for a driveway base. Many Bend folks top it with red cinder.'] :
                  t.includes('garden')||t.includes('lawn') ? ['Topsoil','Screened 3/8" minus, ready for beds and new lawns.'] :
                  t.includes('path')||t.includes('play') ? ['Pea gravel','Rounded, comfortable underfoot and drains well.'] :
                  ['Fill dirt','Cheapest way to raise grade — $22/yd.'];
      s.material = rec[0];
      bot(`I'd go with ${rec[0]}. ${rec[1]}`).then(qty);
    });
  }
  function qty(){
    const h = v => {
      if (/calc|help|not sure|unsure/i.test(v)) return calcL();
      const n = parseFloat(v); if (n>0 && n<=200) { s.yards = Math.ceil(n); return zone(); }
      return bot('Just a number of yards works, like "6". Or tap "Help me calculate".').then(()=>setChips(['3 yards','6 yards','10 yards','Help me calculate'], h));
    };
    h.accepts = v => /^\d/.test(v);
    mark(() => ask(`How many cubic yards of ${s.material}?`, ['3 yards','6 yards','10 yards','Help me calculate'], h, 'Yards, e.g. 6'));
  }
  function num(prompt, key, next, ph){
    const h = v => { const n = parseFloat(v); if (n>0) { s[key]=n; return next(); } return bot('Please enter a number.').then(()=>{ step = h; }); };
    h.free = true;
    return ask(prompt, null, h, ph);
  }
  function calcL(){ num('Length of the area in feet?', 'L', calcW, 'Feet, e.g. 40'); }
  function calcW(){ num('Width in feet?', 'W', calcD, 'Feet, e.g. 12'); }
  function calcD(){ num('How deep, in inches? (2–4" for gravel top, 4–6" for base or topsoil)', 'D', () => {
    const yd = Math.ceil(s.L*s.W*(s.D/12)/27*1.1);
    s.yards = Math.max(1, yd);
    bot(`That's about ${s.yards} cubic yards with 10% added for compaction.`).then(zone);
  }, 'Inches, e.g. 4'); }

  function zone(){
    mark(() => ask('Where is the delivery?', Object.keys(ZONES), v => {
      const t = v.toLowerCase();
      let z = Object.keys(ZONES).find(k => k.toLowerCase()===t);
      if (!z) z = /bend|97701|97702|97703/.test(t) ? 'Bend' : /tumalo|sunriver|three rivers/.test(t) ? 'Tumalo / Sunriver' : /redmond|sisters|la pine|lapine|terrebonne/.test(t) ? 'Redmond / Sisters / La Pine' : 'Somewhere else';
      s.zone = z; date();
    }, 'Town or ZIP', /[a-z0-9]/i));
  }
  function days(){
    const out=[]; const d=new Date(); d.setDate(d.getDate()+2);
    while(out.length<5){ if(d.getDay()!==0) out.push(d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})); d.setDate(d.getDate()+1); }
    return out;
  }
  function date(){
    const opts = days();
    mark(() => ask('Pick a delivery day. These are open:', opts, v => { s.date = v; win(); }, 'Or type a date'));
  }
  function win(){
    mark(() => ask('Morning or afternoon window?', ['Morning (7–11am)','Midday (11am–2pm)','Afternoon (2–5pm)'], v => { s.window = v; s.service==='Delivery' ? access() : contact(); }));
  }
  function access(){
    mark(() => ask('How is truck access at the drop spot?', ['Wide open','Tight driveway or HOA street','Not sure'], v => {
      const t = v.toLowerCase();
      s.truck = t.includes('tight') || s.yards<=5 ? 'Single-axle dump (5 yd)' : s.yards>12 ? 'Truck & pup (24 yd)' : 'Tandem dump (12 yd)';
      if (t.includes('tight') && s.yards>5) s.truck = `Single-axle dump, ${Math.ceil(s.yards/5)} trips`;
      s.access = v;
      bot(`We'll send a ${s.truck}.`, {fast:true}).then(contact);
    }));
  }

  // haul-off
  function haulWhat(){
    mark(() => ask('What are we hauling away?', Object.keys(HAUL), v => {
      s.haul = Object.keys(HAUL).find(k => k.toLowerCase()===v.toLowerCase()) ||
        (/concrete|asphalt/i.test(v)?'Concrete / asphalt':/yard|brush|branch|sod/i.test(v)?'Yard debris':/dirt|soil|spoil/i.test(v)?'Dirt / spoils':'Mixed demo');
      haulLoads();
    }, null, /dirt|soil|spoil|concrete|asphalt|yard|brush|demo|junk/i));
  }
  function haulLoads(){
    mark(() => ask('Roughly how much? One dump truck load is about 12 yards — a 10×12 ft pile, 3 ft high.', ['1 load','2 loads','3+ loads','Not sure'], v => {
      const n = parseInt(v); s.loads = n>0 ? n : 1; s.loadsLabel = v; zone();
    }));
  }

  function contractor(){
    s.service = 'Contractor trucking';
    mark(() => ask('What do you need trucks for?', ['Material haul to site','Export spoils','Hourly truck rental'], v => { s.job = v;
      ask('How many trucks and for how long?', ['1 truck, 1 day','2+ trucks, 1 day','Multi-day job'], v2 => { s.trucks = v2; s.zone = s.zone || 'Bend'; date(); });
    }));
  }

  // contact
  function contact(){
    const h = v => { s.name = v.trim().slice(0,60); phone(); }; h.free = true;
    mark(() => ask("Almost done. What's your name?", null, h, 'Your name'));
  }
  function phone(){
    const h = v => {
      const d = v.replace(/\D/g,'');
      if (d.length===10 || (d.length===11 && d[0]==='1')) { const x=d.slice(-10); s.phone=`(${x.slice(0,3)}) ${x.slice(3,6)}-${x.slice(6)}`; return addr(); }
      return bot('That number looks off — a 10-digit phone number, please.').then(()=>{ step = h; input.placeholder='(541) 555-1234'; });
    }; h.free = true;
    mark(() => ask(`Thanks, ${s.name.split(' ')[0]}. Best phone number for the driver to text?`, null, h, '(541) 555-1234'));
  }
  function addr(){
    const h = v => { s.address = v.trim().slice(0,120); summary(); }; h.free = true;
    mark(() => ask('Street address for the job?', null, h, 'Street address'));
  }

  function summary(){
    resumeFn = summary; step = null; input.placeholder = 'Type a message…';
    const z = ZONES[s.zone] || ZONES['Bend'];
    const rows = [['Service', s.service]];
    let total = null;
    if (s.service==='Delivery'){
      const m = MATERIALS[s.material]; const mat = m.price*s.yards;
      const trips = s.truck && /(\d+) trips/.test(s.truck) ? parseInt(s.truck.match(/(\d+) trips/)[1]) : Math.max(1, Math.ceil(s.yards/(s.yards>12?24:12)));
      const fee = z.fee===null ? null : z.fee*trips;
      rows.push(['Material', `${s.yards} yd ${s.material}`],['Truck', s.truck],['Material est.', money(mat)],['Delivery', fee===null?'Quoted by phone':money(fee)+(trips>1?` (${trips} trips)`:'')]);
      total = fee===null ? null : mat+fee;
    } else if (s.service==='Haul-off'){
      const per = HAUL[s.haul]; const fee = z.fee===null?0:Math.max(0,z.fee-125);
      rows.push(['Hauling', `${s.haul} · ${s.loadsLabel}`],['Per load', money(per+fee)+' incl. dump fees']);
      total = (per+fee)*s.loads;
    } else {
      rows.push(['Job', s.job],['Trucks', s.trucks],['Rate','$135/hr per truck, 4 hr min']);
    }
    rows.push(['Area', s.zone],['When', `${s.date} · ${s.window}`],['Contact', `${s.name} · ${s.phone}`],['Address', s.address]);

    const card = document.createElement('div'); card.className='bk';
    const h = document.createElement('p'); h.className='bk__h'; h.textContent='Your booking'; card.append(h);
    const dl = document.createElement('dl');
    rows.forEach(([k,v]) => { const d=document.createElement('div'); const dt=document.createElement('dt'); dt.textContent=k; const dd=document.createElement('dd'); dd.textContent=v; d.append(dt,dd); dl.append(d); });
    card.append(dl);
    const tot = document.createElement('p'); tot.className='bk__total';
    tot.innerHTML = '<span>Estimated total</span>'; const b=document.createElement('strong'); b.textContent = total===null ? 'Call for quote' : money(total); tot.append(b);
    card.append(tot);
    const fine = document.createElement('p'); fine.className='bk__fine'; fine.textContent='Estimate only. We confirm the final price by text before the truck rolls.'; card.append(fine);
    bot('', {node: card}).then(() => setChips(['Confirm booking','Change something','Start over'], v => {
      if (v.startsWith('Confirm')) return confirm();
      if (v.startsWith('Start')) { log.innerHTML=''; return start(); }
      ask('What would you like to change?', s.service==='Delivery' ? ['Material','Amount','Date','Address'] : ['Date','Address','Phone'], c => {
        if (c==='Material') return material(); if (c==='Amount') return qty(); if (c==='Date') return date(); if (c==='Phone') return phone(); return addr();
      });
    }));
  }
  function confirm(){
    const id = 'NH-' + Math.floor(1000 + Math.random()*9000);
    s.id = id; resumeFn = null; step = null;
    bot(`You're booked. Your request number is ${id}. We'll text ${s.phone} within an hour to confirm the window, and again when the truck is 20 minutes out.`)
      .then(() => bot('Mark the drop spot with a flag or chalk before delivery day. Anything else?', {fast:true}))
      .then(() => setChips(['Book another load','Ask a question','Close'], v => { if (v==='Close') return close(); if (v.startsWith('Book')) { log.innerHTML=''; return start(); } pickService('question'); }));
    window.dispatchEvent(new CustomEvent('nh:booking', {detail: {...s}}));
  }
})();
