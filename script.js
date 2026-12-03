(() => {
    'use strict';
    const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const store = { get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };

    /* ====== CONFIG: put the hospital's real WhatsApp number (91XXXXXXXXXX) once confirmed ====== */
    const CFG = { wa: '', tel: '07582266171', opdFrom: 10, opdTo: 16 };

    /* ====== DATA (compiled from public listings – verify with hospital) ====== */
    const DEPTS = [
        { id: 'med', ic: '🩺', en: 'General Medicine', hi: 'सामान्य चिकित्सा' },
        { id: 'car', ic: '❤️', en: 'Cardiology', hi: 'हृदय रोग' },
        { id: 'gas', ic: '🍽️', en: 'Gastroenterology', hi: 'पेट व लिवर रोग' },
        { id: 'uro', ic: '💧', en: 'Urology', hi: 'मूत्र रोग' },
        { id: 'ort', ic: '🦴', en: 'Orthopaedics', hi: 'हड्डी व जोड़ रोग' },
        { id: 'ped', ic: '👶', en: 'Paediatrics', hi: 'बाल रोग' },
        { id: 'gyn', ic: '🤰', en: 'Gynaecology & Obstetrics', hi: 'स्त्री रोग व प्रसूति' },
        { id: 'neu', ic: '🧠', en: 'Neurology & Neurosurgery', hi: 'न्यूरो रोग' },
        { id: 'den', ic: '🦷', en: 'Dental Care', hi: 'दंत चिकित्सा' },
        { id: 'ayu', ic: '🌿', en: 'Ayurveda, Panchkarma & Naturopathy', hi: 'आयुर्वेद व प्राकृतिक चिकित्सा' },
        { id: 'pat', ic: '🧪', en: 'Pathology Lab', hi: 'पैथोलॉजी जाँच' },
        { id: 'rad', ic: '🩻', en: 'Radiology (MRI, CT, X-Ray, TMT)', hi: 'रेडियोलॉजी (MRI, CT, X-Ray, TMT)' }
    ];
    const DOCS = [
        { n: 'Nitin Jain', q: 'MD Medicine', d: 'med', f: 10, t: 16 },
        { n: 'Mithun Kumar Jain', q: 'DNB Gastro, MD Medicine', d: 'gas', f: 10, t: 16 },
        { n: 'Madhur Jain', q: 'DrNB Cardiology', d: 'car', f: 10, t: 16 },
        { n: 'Pallavi Jain', q: 'MD Paediatrics', d: 'ped', f: 10, t: 16 },
        { n: 'Mayank Jain', q: 'MS, MCh Urology', d: 'uro', f: 10, t: 16 },
        { n: 'Rajneesh Mishra', q: 'MBBS, MS Ortho', d: 'ort', f: 14.5, t: 16 },
        { n: 'Atul Jain', q: 'MBBS, D.Ortho', d: 'ort', f: 11, t: 13 },
        { n: 'Neeraj Kumar Jain', q: 'MD Pathology', d: 'pat', f: 10, t: 16 }
    ];
    const RULES = [
        { k: ['chest pain', 'सीने', 'heart', 'palpitation', 'धड़कन', 'breath', 'सांस', 'साँस'], d: 'car', urgent: true },
        { k: ['stroke', 'lakwa', 'लकवा', 'unconscious', 'बेहोश', 'fits', 'seizure', 'दौरा', 'headache', 'सिर दर्द', 'migraine'], d: 'neu', urgent: true },
        { k: ['fever', 'बुखार', 'cold', 'cough', 'खांसी', 'खाँसी', 'bp', 'sugar', 'diabetes', 'weakness', 'कमजोरी', 'thyroid'], d: 'med' },
        { k: ['stomach', 'पेट', 'acidity', 'gas', 'liver', 'लिवर', 'vomit', 'उल्टी', 'loose', 'दस्त', 'jaundice', 'पीलिया'], d: 'gas' },
        { k: ['kidney', 'stone', 'पथरी', 'urine', 'पेशाब', 'prostate'], d: 'uro' },
        { k: ['knee', 'घुटन', 'joint', 'जोड़', 'back pain', 'कमर', 'fracture', 'हड्डी', 'bone', 'shoulder'], d: 'ort' },
        { k: ['child', 'baby', 'बच्चे', 'बच्चा', 'infant', 'vaccin', 'टीका'], d: 'ped' },
        { k: ['pregnan', 'गर्भ', 'period', 'माहवारी', 'delivery', 'प्रसव', 'pcod'], d: 'gyn' },
        { k: ['tooth', 'दांत', 'दाँत', 'gum', 'मसूड'], d: 'den' },
        { k: ['panchkarma', 'पंचकर्म', 'ayurved', 'आयुर्वेद', 'naturopathy'], d: 'ayu' }
    ];
    const SLOT_STEP = 0.5;

    /* ====== i18n ====== */
    const I18N = {
        en: { nDept: 'Departments', nDoc: 'Doctors', nTools: 'Health Tools', nFac: 'Facilities', nFaq: 'FAQ', nBook: 'Book OPD', emg: '🚨 24×7 Emergency:', hT: 'Care with compassion for all of Bundelkhand', hS: 'A charitable multi-speciality hospital on Khurai Road, Sagar, serving since 1993 with modern, Ayurvedic and naturopathy care.', call: '📞 Call Hospital', dT: 'Our Departments', docT: 'Our Doctors', toolT: 'Health Tools', bkT: 'Book OPD Appointment', facT: 'Facilities & Schemes', abT: 'About the Trust', fqT: 'Frequently Asked Questions', cT: 'Visit Us' },
        hi: { nDept: 'विभाग', nDoc: 'चिकित्सक', nTools: 'हेल्थ टूल्स', nFac: 'सुविधाएँ', nFaq: 'सवाल-जवाब', nBook: 'OPD बुक करें', emg: '🚨 24×7 आपातकालीन:', hT: 'पूरे बुंदेलखंड के लिए सेवा भाव से इलाज', hS: 'खुरई रोड, सागर में 1993 से सेवारत चैरिटेबल मल्टी-स्पेशलिटी अस्पताल – आधुनिक, आयुर्वेदिक व प्राकृतिक चिकित्सा।', call: '📞 अस्पताल को कॉल करें', dT: 'हमारे विभाग', docT: 'हमारे चिकित्सक', toolT: 'हेल्थ टूल्स', bkT: 'OPD अपॉइंटमेंट बुक करें', facT: 'सुविधाएँ व योजनाएँ', abT: 'ट्रस्ट के बारे में', fqT: 'अक्सर पूछे जाने वाले सवाल', cT: 'हमसे मिलें' }
    };
    let lang = store.get('bt_lang', 'en');
    const dn = d => d[lang];
    const applyLang = () => {
        document.documentElement.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
        $$('[data-i]').forEach(e => (e.textContent = I18N[lang][e.dataset.i]));
        $('#langBtn').textContent = lang === 'en' ? 'हिंदी' : 'English';
        renderDepts(); renderDocs(); fillBookDepts();
    };
    $('#langBtn').onclick = () => { lang = lang === 'en' ? 'hi' : 'en'; store.set('bt_lang', lang); applyLang(); };

    /* ====== Theme ====== */
    const setTheme = t => { document.documentElement.dataset.theme = t; $('#themeBtn').textContent = t === 'dark' ? '☀️' : '🌙'; store.set('bt_theme', t); };
    setTheme(store.get('bt_theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    $('#themeBtn').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

    /* ====== Helpers ====== */
    const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove('show'), 3200); };
    const pad = n => String(n).padStart(2, '0');
    const fmtH = h => { const H = Math.floor(h), m = h % 1 ? '30' : '00', ap = H >= 12 ? 'PM' : 'AM'; return `${H % 12 || 12}:${m} ${ap}`; };
    const inOpd = d => { const n = new Date(), h = n.getHours() + n.getMinutes() / 60; return n.getDay() !== 0 && h >= d.f && h < d.t; };
    const deptOf = id => DEPTS.find(x => x.id === id);

    /* ====== Departments ====== */
    function renderDepts() {
        $('#deptGrid').innerHTML = DEPTS.map(d => `<button class="card hov text-left" data-d="${d.id}"><div class="text-3xl">${d.ic}</div><h3 class="font-bold mt-2">${esc(dn(d))}</h3><p class="mut text-sm mt-1">${lang === 'en' ? 'Book OPD →' : 'OPD बुक करें →'}</p></button>`).join('');
        $$('#deptGrid [data-d]').forEach(b => (b.onclick = () => { B.dept = b.dataset.d; B.doc = ''; fillBookDepts(); go(1); $('#booking').scrollIntoView(); }));
    }

    /* ====== Doctors (search + filter + live availability) ====== */
    const fs = $('#docDept');
    fs.innerHTML = '<option value="">All departments</option>' + DEPTS.filter(d => DOCS.some(x => x.d === d.id)).map(d => `<option value="${d.id}">${esc(d.en)}</option>`).join('');
    function renderDocs() {
        const q = $('#docQ').value.trim().toLowerCase(), f = fs.value;
        const list = DOCS.filter(d => (!f || d.d === f) && (!q || (d.n + d.q + deptOf(d.d).en + deptOf(d.d).hi).toLowerCase().includes(q)));
        $('#docGrid').innerHTML = list.length ? list.map(d => {
            const on = inOpd(d), ini = d.n.split(' ').map(w => w[0]).slice(0, 2).join('');
            return `<article class="card hov flex flex-col gap-2"><div class="flex gap-3 items-center"><div class="av">${ini}</div><div><h3 class="font-bold">Dr. ${esc(d.n)}</h3><p class="mut text-sm">${esc(d.q)}</p></div></div>
      <p class="text-sm">${deptOf(d.d).ic} ${esc(dn(deptOf(d.d)))}</p><p class="text-sm mut">OPD: ${fmtH(d.f)} – ${fmtH(d.t)} · Mon–Sat</p>
      <div class="flex justify-between items-center mt-auto"><span class="tag ${on ? 't-ok' : 't-no'}">${on ? '● In OPD now' : 'Not in OPD now'}</span><button class="btn b1 sm" data-doc="${esc(d.n)}">${lang === 'en' ? 'Book' : 'बुक करें'}</button></div></article>`;
        }).join('') : '<p class="mut col-span-full text-center">No doctor found.</p>';
        $$('#docGrid [data-doc]').forEach(b => (b.onclick = () => { const d = DOCS.find(x => x.n === b.dataset.doc); B.dept = d.d; B.doc = d.n; fillBookDepts(); go(1); $('#booking').scrollIntoView(); }));
        const n = DOCS.filter(inOpd).length; $('#liveCount').textContent = n;
    }
    $('#docQ').oninput = renderDocs; fs.onchange = renderDocs;

    /* ====== Health tools ====== */
    $('#symGo').onclick = () => {
        const t = $('#symIn').value.toLowerCase().trim(), out = $('#symOut');
        if (t.length < 3) { out.innerHTML = '<span class="err">Please describe your symptom.</span>'; return; }
        const hit = RULES.find(r => r.k.some(k => t.includes(k)));
        const d = deptOf(hit ? hit.d : 'med');
        out.innerHTML = (hit && hit.urgent ? `<p class="font-bold" style="color:var(--bad)">⚠️ This may be serious – call <a class="underline" href="tel:${CFG.tel}">${CFG.tel}</a> or go to the nearest emergency now.</p>` : '') +
            `<p class="mt-2">Suggested department: <b>${d.ic} ${esc(d.en)}</b></p><button class="btn b1 sm mt-2" id="symBook">Book ${esc(d.en)}</button>
      <p class="text-xs mut mt-2">Guidance only – not a diagnosis. A doctor must examine you.</p>`;
        $('#symBook').onclick = () => { B.dept = d.id; B.doc = ''; fillBookDepts(); go(1); $('#booking').scrollIntoView(); };
    };
    $$('[data-sym]').forEach(c => (c.onclick = () => { $('#symIn').value = c.dataset.sym; $('#symGo').click(); }));
    $('#bmiGo').onclick = () => {
        const h = +$('#bmiH').value / 100, w = +$('#bmiW').value, o = $('#bmiOut');
        if (!(h > 0.5 && h < 2.5 && w > 2 && w < 400)) { o.innerHTML = '<span class="err">Enter valid height (cm) and weight (kg).</span>'; return; }
        const v = w / (h * h), c = v < 18.5 ? 'Underweight' : v < 23 ? 'Normal' : v < 25 ? 'Overweight (at risk)' : 'Obese';
        o.innerHTML = `<p class="text-2xl font-extrabold">${v.toFixed(1)} <span class="tag t-pri">${c}</span></p><p class="text-xs mut mt-1">Asian-Indian cut-offs (23 / 25). Discuss with a doctor.</p>`;
    };

    /* ====== Booking ====== */
    const B = { step: 1, dept: '', doc: '', date: null, slot: null, name: '', age: '', gender: '', mobile: '', token: '' };
    const demo = { on: store.get('bt_demo', 'on') !== 'off' };
    const paintDemo = () => { $('#demoSw').setAttribute('aria-checked', demo.on); $('#demoLbl').textContent = demo.on ? 'Demo Mode: ON' : 'Demo Mode: OFF'; $('#demoBan').style.display = demo.on ? 'block' : 'none'; };
    $('#demoSw').onclick = () => { demo.on = !demo.on; store.set('bt_demo', demo.on ? 'on' : 'off'); paintDemo(); };
    paintDemo();

    const setErr = (id, m) => { $(id).textContent = m || ''; return !m; };
    const win = () => { const d = DOCS.find(x => x.n === B.doc); return d ? [d.f, d.t] : [CFG.opdFrom, CFG.opdTo]; };
    function fillBookDepts() {
        $('#bDept').innerHTML = '<option value="">— Select —</option>' + DEPTS.map(d => `<option value="${d.id}" ${B.dept === d.id ? 'selected' : ''}>${d.ic} ${esc(dn(d))}</option>`).join('');
        fillBookDocs();
    }
    function fillBookDocs() {
        const l = DOCS.filter(d => d.d === B.dept);
        $('#bDoc').innerHTML = `<option value="">${l.length ? 'Any available doctor' : 'OPD desk (doctor assigned at reception)'}</option>` + l.map(d => `<option value="${esc(d.n)}" ${B.doc === d.n ? 'selected' : ''}>Dr. ${esc(d.n)} (${esc(d.q)})</option>`).join('');
    }
    $('#bDept').onchange = e => { B.dept = e.target.value; B.doc = ''; fillBookDocs(); };
    $('#bDoc').onchange = e => (B.doc = e.target.value);

    function buildDates() {
        const box = $('#dates'); box.innerHTML = '';
        for (let i = 0; i < 8; i++) {
            const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i);
            const b = document.createElement('button'); b.type = 'button'; b.className = 'chip';
            b.textContent = (i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })) + (d.getDay() === 0 ? ' (Sun)' : '');
            if (d.getDay() === 0) b.disabled = true;
            b.onclick = () => { $$('#dates .chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); B.date = d; B.slot = null; buildSlots(); };
            box.appendChild(b);
        }
    }
    function buildSlots() {
        const box = $('#slots'); box.innerHTML = ''; if (!B.date) return;
        const [f, t] = win(), now = new Date(), isToday = B.date.toDateString() === now.toDateString(), nh = now.getHours() + now.getMinutes() / 60 + 0.25;
        let n = 0;
        for (let h = f; h + SLOT_STEP <= t; h += SLOT_STEP) {
            if (isToday && h < nh) continue;
            const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = fmtH(h); n++;
            b.onclick = () => { $$('#slots .chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); B.slot = h; };
            box.appendChild(b);
        }
        if (!n) box.innerHTML = '<p class="mut text-sm col-span-full">No slots left today – choose another date.</p>';
    }
    function go(n) {
        B.step = n;
        $$('.panel').forEach(p => p.classList.toggle('show', +p.dataset.s === n));
        $$('.dot').forEach((d, i) => d.classList.toggle('on', i < n)); $$('.ln').forEach((l, i) => l.classList.toggle('on', i < n - 1));
        if (n === 2) { buildDates(); $('#slots').innerHTML = ''; B.date = null; B.slot = null; }
    }
    $('#n1').onclick = () => { if (setErr('#e1', B.dept ? '' : 'Please choose a department.')) go(2); };
    $('#n2').onclick = () => { if (setErr('#e2', !B.date ? 'Please pick a date.' : B.slot == null ? 'Please pick a time slot.' : '')) go(3); };
    $('#b2').onclick = () => go(1); $('#b3').onclick = () => go(2);
    $$('#genders .chip').forEach(c => (c.onclick = () => { $$('#genders .chip').forEach(x => x.classList.remove('on')); c.classList.add('on'); B.gender = c.textContent; }));
    $('#n3').onclick = () => {
        B.name = $('#pn').value.trim(); B.age = $('#pa').value.trim(); B.mobile = $('#pm').value.trim();
        const m = B.name.length < 2 ? 'Enter patient name.' : !(B.age !== '' && +B.age >= 0 && +B.age <= 120) ? 'Enter valid age (0–120).' : !B.gender ? 'Select gender.' : !/^[6-9]\d{9}$/.test(B.mobile) ? 'Enter a valid 10-digit mobile number.' : '';
        if (setErr('#e3', m)) { slip(); go(4); }
    };
    const dText = () => B.date.toDateString() + ', ' + fmtH(B.slot) + ' – ' + fmtH(B.slot + SLOT_STEP);
    const msg = () => `नमस्ते, मैं भाग्योदय तीर्थ चिकित्सालय में OPD अपॉइंटमेंट बुक करना चाहता/चाहती हूँ।\nHello, I would like to book an OPD appointment.\n\nToken: ${B.token}\nPatient: ${B.name} (${B.age} yrs, ${B.gender})\nMobile: ${B.mobile}\nDepartment: ${dn(deptOf(B.dept))}\nDoctor: ${B.doc ? 'Dr. ' + B.doc : 'Any available / OPD desk'}\nWhen: ${dText()}`;
    function slip() {
        B.token = 'BT-' + pad(B.date.getDate()) + pad(B.date.getMonth() + 1) + '-' + Math.floor(100 + Math.random() * 900);
        const rows = [['Token', B.token], ['Patient', `${B.name}, ${B.age} yrs, ${B.gender}`], ['Mobile', B.mobile], ['Department', dn(deptOf(B.dept))], ['Doctor', B.doc ? 'Dr. ' + B.doc : 'Any available / OPD desk'], ['When', dText()]];
        $('#slip').innerHTML = '<p class="brand font-bold text-lg pri mb-2">🏥 Bhagyoday Tirth Chikitsalay – OPD Slip</p>' + rows.map(r => `<div class="flex justify-between gap-3 py-1 text-sm" style="border-bottom:1px solid var(--bd)"><span class="mut">${r[0]}</span><b class="text-right">${esc(r[1])}</b></div>`).join('') + '<p class="text-xs mut mt-3">Preview token – confirm with the hospital. Carry ID & previous reports.</p>';
    }
    $('#wa').onclick = () => {
        if (demo.on) { $('#waPrev').textContent = msg(); $('#modal').classList.add('open'); }
        else if (!CFG.wa) toast('WhatsApp number not set in script.js (CFG.wa).');
        else window.open(`https://wa.me/${CFG.wa}?text=${encodeURIComponent(msg())}`, '_blank', 'noopener');
    };
    $('#ics').onclick = () => {
        const st = h => `${B.date.getFullYear()}${pad(B.date.getMonth() + 1)}${pad(B.date.getDate())}T${pad(Math.floor(h))}${h % 1 ? '30' : '00'}00`;
        const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BT Demo//EN', 'BEGIN:VEVENT', 'UID:' + B.token + '@bt-demo', 'DTSTAMP:' + st(0).slice(0, 8) + 'T000000', 'DTSTART:' + st(B.slot), 'DTEND:' + st(B.slot + SLOT_STEP), 'SUMMARY:OPD – Bhagyoday Tirth Chikitsalay', 'LOCATION:Khurai Road, Sagar MP 470002', 'DESCRIPTION:' + B.token + ' / ' + dn(deptOf(B.dept)), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = B.token + '.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    $('#prt').onclick = () => print();
    $('#again').onclick = () => { Object.assign(B, { dept: '', doc: '', date: null, slot: null, gender: '' }); $$('#genders .chip').forEach(x => x.classList.remove('on')); fillBookDepts(); go(1); };
    $$('[data-x]').forEach(b => (b.onclick = () => $('#modal').classList.remove('open')));
    $('#modal').onclick = e => e.target.id === 'modal' && $('#modal').classList.remove('open');
    addEventListener('keydown', e => e.key === 'Escape' && $('#modal').classList.remove('open'));

    /* ====== Misc ====== */
    $('#menu').onclick = () => $('#mnav').classList.toggle('hidden');
    $$('#mnav a').forEach(a => (a.onclick = () => $('#mnav').classList.add('hidden')));
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: 0.1 });
    $$('.rv').forEach(e => io.observe(e));
    addEventListener('scroll', () => ($('#top').style.display = scrollY > 600 ? 'block' : 'none'), { passive: true });
    $('#top').onclick = () => scrollTo({ top: 0 });
    $('#yr').textContent = new Date().getFullYear();
    applyLang(); go(1); setInterval(renderDocs, 60000);
})();