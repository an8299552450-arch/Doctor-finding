const KEY = 'doctorBrandApp.v1';
let db = JSON.parse(localStorage.getItem(KEY) || 'null') || structuredClone(DEFAULT_DATA);
const save = () => localStorage.setItem(KEY, JSON.stringify(db));
const $ = id => document.getElementById(id);
let activeCat = null, currentDoc = null, brands = [], idx = 0, zoomed = false, editing = null;

function show(id) {
  ['home', 'doctor', 'viewer', 'addPanel'].forEach(s => $(s).classList.toggle('hidden', s !== id));
}
function showHome() { show('home'); renderHome(); }

function renderChips() {
  $('chips').innerHTML = '';
  ['All', ...Object.keys(db.categories)].forEach(c => {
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
    r.firstElementChild.onclick = () => openDoctor(d);
    r.querySelector('[data-e]').onclick = () => openAdd('doctor', d);
    r.querySelector('[data-d]').onclick = () => {
      if (confirm('Delete ' + d.name + '?')) { db.doctors = db.doctors.filter(x => x !== d); save(); renderHome(); }
    };
    $('doctorList').appendChild(r);
  });
}
$('search').addEventListener('input', renderHome);

function openDoctor(d) {
  currentDoc = d;
  brands = [];
  d.categories.forEach(c => (db.categories[c] || []).forEach(n => {
    if (!brands.includes(n)) brands.push(n);
  }));
  $('docName').textContent = d.name;
  $('docCat').textContent = d.categories.join(' + ') + ' | ' + brands.length + ' brands';
  $('brandList').innerHTML = '';
  brands.forEach((n, i) => {
    const r = document.createElement('div');
    r.className = 'row';
    r.innerHTML = `<b>${n}</b><span>&rsaquo;</span>`;
    r.onclick = () => openViewer(i);
    $('brandList').appendChild(r);
  });
  show('doctor');
}

function imgFor(name) {
  return db.images[name] || 'images/' + encodeURIComponent(name.replace(/\//g, '-')) + '.jpg';
}
function openViewer(i) {
  idx = i; zoomed = false;
  $('brandName').textContent = brands[i];
  $('brandImg').src = imgFor(brands[i]);
  $('brandImg').style.transform = 'scale(1)';
  $('counter').textContent = (i + 1) + ' / ' + brands.length;
  show('viewer');
}
function closeViewer() { openDoctor(currentDoc); }

let sx = 0;
$('imgBox').addEventListener('touchstart', e => sx = e.touches[0].clientX);
$('imgBox').addEventListener('touchend', e => {
  if (zoomed) return;
  const dx = e.changedTouches[0].clientX - sx;
  if (Math.abs(dx) > 60) openViewer((idx + (dx < 0 ? 1 : -1) + brands.length) % brands.length);
});
$('brandImg').addEventListener('click', e => {
  const img = $('brandImg'), r = img.getBoundingClientRect();
  zoomed = !zoomed;
  if (zoomed) {
    img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
    img.style.transform = 'scale(2.5)';
  } else img.style.transform = 'scale(1)';
});

function openAdd(type, item) {
  editing = { type, item };
  $('addTitle').textContent = (item ? 'Edit ' : 'Naya ') + (type === 'doctor' ? 'Doctor' : 'Brand');
  $('fName').value = item ? item.name : '';
  $('fCat').innerHTML = Object.keys(db.categories).map(c => `<option>${c}</option>`).join('');
  if (item) $('fCat').value = item.categories[0];
  $('fImg').style.display = type === 'brand' ? '' : 'none';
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

showHome();
