const KEY = 'doctorBrandApp.v1';
let db = JSON.parse(localStorage.getItem(KEY) || 'null') || structuredClone(DEFAULT_DATA);
const save = () => localStorage.setItem(KEY, JSON.stringify(db));
const $ = id => document.getElementById(id);
let activeCat = null, currentDoc = null, brands = [], idx = 0, zoomed = false;
let editing = null;

function show(id) {
  ['home', 'doctor', 'viewer', 'addPanel'].forEach(s =>
    $(s).classList.toggle('hidden', s !== id));
}
function depth() { return (history.state && history.state.d) || 0; }
function push(s) { history.pushState({ s, d: depth() + 1 }, ''); }
history.replaceState({ s: 'home', d: 0 }, '');

window.addEventListener('popstate', e => {
  const s = (e.state && e.state.s) || 'home';
  if (s === 'home') { show('home'); renderHome(); }
  else if (s === 'doctor') openDoctor(currentDoc, false);
  else if (s === 'viewer') openViewer(idx, false);
  else show('addPanel');
});

function showHome() {
  const n = depth();
  if (n > 0) history.go(-n);
  else { show('home'); renderHome(); }
}
function closeViewer() { history.back(); }

function renderChips() {
  const cats = Object.keys(db.categories);
  $('chips').innerHTML = '';
  ['All', ...cats].forEach(c => {
    const b = document.createElement('button');
    b.className = 'chip' + ((c === 'All' ? !activeCat : activeCat === c) ? ' active' : '');
    b.textContent = c;
    b.onclick = () => { activeCat = c === 'All' ? null : c; renderHome(); };
    $('chips').appendChild(b);
  });
}

function renderHome() {
  renderChips();
  const q = $('search').value.trim().toLowerCase();
  const list = db.doctors.filter(d =>
    (!activeCat || d.categories.includes(activeCat)) && d.name.toLowerCase().includes(q));
  $('doctorList').innerHTML = '';
  list.forEach(d => {
    const r = document.createElement('div');
    r.className = 'row';
    r.innerHTML = `<div><b>${d.name}</b><small>${d.categories.join(' + ')}</small></div>
      <div class="acts"><button data-e>&#9998;</button><button data-d>&#128465;</button></div>`;
    r.firstElementChild.onclick = () => openDoctor(d, true);
    r.querySelector('[data-e]').onclick = () => openAdd('doctor', d);
    r.querySelector('[data-d]').onclick = () => {
      if (confirm('Delete ' + d.name + '?')) {
        db.doctors = db.doctors.filter(x => x !== d); save(); renderHome();
      }
    };
    $('doctorList').appendChild(r);
  });
}
$('search').addEventListener('input', renderHome);

function openDoctor(d, pushIt) {
  currentDoc = d;
  const hidden = d.hidden || [];
  brands = [];
  d.categories.forEach(c => (db.categories[c] || []).forEach(n => {
    if (!brands.includes(n) && !hidden.includes(n)) brands.push(n);
  }));
  $('docName').textContent = d.name;
  $('docCat').textContent = d.categories.join(' + ') + ' | ' + brands.length + ' brands';
  $('brandList').innerHTML = '';
  brands.forEach((n, i) => {
    const r = document.createElement('div');
    r.className = 'row';
    r.innerHTML = `<b>${n}</b><span class="acts"><button data-x>&#128465;</button> &rsaquo;</span>`;
    r.onclick = () => openViewer(i, true);
    r.querySelector('[data-x]').onclick = ev => {
      ev.stopPropagation();
      if (confirm(n + ' ko ' + d.name + ' se hatana hai?')) {
        d.hidden = (d.hidden || []).concat(n);
        save();
        openDoctor(d, false);
      }
    };
    $('brandList').appendChild(r);
  });
  if (pushIt) push('doctor');
  show('doctor');
}

function imgFor(name) {
  return db.images[name] || 'images/' + encodeURIComponent(name.replace(/\//g, '-')) + '.jpg';
}

function openViewer(i, pushIt) {
  idx = i; zoomed = false;
  $('brandName').textContent = brands[i];
  $('brandImg').src = imgFor(brands[i]);
  $('brandImg').style.transform = 'scale(1)';
  $('counter').textContent = (i + 1) + ' / ' + brands.length;
  if (pushIt) push('viewer');
  show('viewer');
}

let sx = 0;
$('imgBox').addEventListener('touchstart', e => sx = e.touches[0].clientX);
$('imgBox').addEventListener('touchend', e => {
  if (zoomed) return;
  const dx = e.changedTouches[0].clientX - sx;
  if (Math.abs(dx) > 60) openViewer((idx + (dx < 0 ? 1 : -1) + brands.length) % brands.length, false);
});

$('brandImg').addEventListener('click', e => {
  const img = $('brandImg'), r = img.getBoundingClientRect();
  zoomed = !zoomed;
  if (zoomed) {
    const x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100;
    img.style.transformOrigin = x + '% ' + y + '%';
    img.style.transform = 'scale(2.5)';
  } else img.style.transform = 'scale(1)';
});

function openAdd(type, item) {
  editing = { type, item };
  $('addTitle').textContent = (item ? 'Edit ' : 'Naya ') + (type === 'doctor' ? 'Doctor' : 'Brand');
  $('fName').value = item ? (type === 'doctor' ? item.name : item) : '';
  $('fCat').innerHTML = Object.keys(db.categories).map(c => `<option>${c}</option>`).join('');
  if (item && type === 'doctor') $('fCat').value = item.categories[0];
  $('fImg').value = '';
  $('fImg').style.display = type === 'brand' ? '' : 'none';
  push('add');
  show('addPanel');
}

$('fSave').onclick = () => {
  const name = $('fName').value.trim(), cat = $('fCat').value;
  if (!name) return alert('Naam likhein');
  const { type, item } = editing;
  const done = () => { save(); showHome(); };
  if (type === 'doctor') {
    if (item) { item.name = name; item.categories = [cat]; }
    else db.doctors.push({ name, categories: [cat] });
    done();
  } else {
    if (!db.categories[cat].includes(name)) db.categories[cat].push(name);
    const f = $('fImg').files[0];
    if (f) {
      const rd = new FileReader();
      rd.onload = () => { db.images[name] = rd.result; done(); };
      rd.readAsDataURL(f);
    } else done();
  }
};
const delBtn = document.createElement('button');
delBtn.textContent = 'Photo delete karein';
delBtn.style.cssText = 'width:100%;padding:14px;margin-top:10px;border:0;border-radius:10px;background:#d93025;color:#fff;font-size:16px;';
$('viewer').appendChild(delBtn);
delBtn.onclick = () => {
  const n = brands[idx];
  if (!db.images[n]) return alert('Ye photo app se nahi daali gayi, isliye yahan se delete nahi hogi.');
  if (confirm(n + ' ki photo hatani hai?')) {
    delete db.images[n];
    save();
    openViewer(idx, false);
  }
};
showHome();

