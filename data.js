/**
 * PDM Paleto — Admin JS
 * Credentials: admin / PDMpaleto2024
 */

// ── AUTH ──────────────────────────────────────────────────
const CREDENTIALS = { user: 'admin', pass: 'PDMpaleto2024' };

function checkSession() {
  return sessionStorage.getItem('pdm_logged') === '1';
}

function showPanel() {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('adminPanel').style.display = 'flex';
  initAdmin();
}

// Login
document.getElementById('loginBtn')?.addEventListener('click', doLogin);
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && document.getElementById('loginScreen').style.display !== 'none') doLogin();
});

function doLogin() {
  const u = document.getElementById('loginUser').value.trim();
  const p = document.getElementById('loginPass').value;
  const err = document.getElementById('loginError');
  if (u === CREDENTIALS.user && p === CREDENTIALS.pass) {
    sessionStorage.setItem('pdm_logged', '1');
    showPanel();
    err.textContent = '';
  } else {
    err.textContent = 'Identifiant ou mot de passe incorrect.';
    document.getElementById('loginPass').value = '';
  }
}

// Logout
document.getElementById('logoutBtn')?.addEventListener('click', () => {
  sessionStorage.removeItem('pdm_logged');
  location.reload();
});

// Check existing session
if (checkSession()) showPanel();

// ── TABS ──────────────────────────────────────────────────
document.querySelectorAll('.sidebar-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.sidebar-item').forEach(i => i.classList.remove('active'));
    item.classList.add('active');
    const tab = item.dataset.tab;
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.getElementById(`tab-${tab}`)?.classList.add('active');
    if (tab === 'vehicles') renderVehiclesList();
    if (tab === 'infos') loadInfosForm();
    if (tab === 'localisation') loadLocForm();
    if (tab === 'contacts') loadContactsForm();
  });
});

// ── VEHICLES ──────────────────────────────────────────────
const CATS = ['sedans', 'cayo', 'sandy'];
let editingId = null;

function renderVehiclesList() {
  const container = document.getElementById('adminVehiclesList');
  if (!container) return;
  container.innerHTML = '';

  CATS.forEach(cat => {
    const vehicles = PDM.getVehicles().filter(v => v.cat === cat);
    const section = document.createElement('div');
    section.className = 'admin-cat-section';
    section.innerHTML = `<div class="admin-cat-title">${PDM.catLabel(cat)}</div>`;

    if (vehicles.length === 0) {
      section.innerHTML += `<p class="admin-cat-empty">Aucun véhicule dans cette catégorie.</p>`;
    } else {
      vehicles.forEach(v => {
        const row = document.createElement('div');
        row.className = 'admin-vehicle-row';
        row.innerHTML = `
          <div class="admin-veh-thumb">
            ${v.img
              ? `<img src="${escHtml(v.img)}" alt="${escHtml(v.name)}" onerror="this.parentElement.innerHTML='<div class=\\'admin-veh-thumb-placeholder\\'>🚗</div>'" />`
              : `<div class="admin-veh-thumb-placeholder">🚗</div>`}
          </div>
          <div class="admin-veh-name">
            ${escHtml(v.name)}
            <small>${escHtml(v.desc || '')}</small>
          </div>
          <div class="admin-veh-price">${escHtml(v.price)}</div>
          <div></div>
          <div class="admin-veh-actions">
            <button class="btn-edit" data-id="${v.id}">Modifier</button>
            <button class="btn-delete" data-id="${v.id}">Supprimer</button>
          </div>
        `;
        section.appendChild(row);
      });
    }
    container.appendChild(section);
  });

  // Bind buttons
  container.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', () => openVehicleForm(btn.dataset.id));
  });
  container.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      if (confirm('Supprimer ce véhicule ?')) {
        PDM.deleteVehicle(btn.dataset.id);
        renderVehiclesList();
      }
    });
  });
}

function openVehicleForm(id = null) {
  editingId = id;
  const wrap = document.getElementById('vehicleFormWrap');
  wrap.style.display = 'block';
  document.getElementById('formTitle').textContent = id ? 'Modifier le véhicule' : 'Nouveau véhicule';

  if (id) {
    const v = PDM.getVehicles().find(v => v.id === id);
    if (v) {
      document.getElementById('vName').value = v.name || '';
      document.getElementById('vCat').value = v.cat || 'sedans';
      document.getElementById('vPrice').value = v.price || '';
      document.getElementById('vImg').value = v.img || '';
      document.getElementById('vDesc').value = v.desc || '';
    }
  } else {
    document.getElementById('vName').value = '';
    document.getElementById('vCat').value = 'sedans';
    document.getElementById('vPrice').value = '';
    document.getElementById('vImg').value = '';
    document.getElementById('vDesc').value = '';
  }
  wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

document.getElementById('btnAddVehicle')?.addEventListener('click', () => openVehicleForm());

document.getElementById('btnCancelVehicle')?.addEventListener('click', () => {
  document.getElementById('vehicleFormWrap').style.display = 'none';
  editingId = null;
});

document.getElementById('btnSaveVehicle')?.addEventListener('click', () => {
  const name = document.getElementById('vName').value.trim();
  const cat  = document.getElementById('vCat').value;
  const price= document.getElementById('vPrice').value.trim();
  const img  = document.getElementById('vImg').value.trim();
  const desc = document.getElementById('vDesc').value.trim();

  if (!name || !price) { alert('Nom et prix sont obligatoires.'); return; }

  if (editingId) {
    PDM.updateVehicle(editingId, { name, cat, price, img, desc });
  } else {
    PDM.addVehicle({ name, cat, price, img, desc });
  }
  document.getElementById('vehicleFormWrap').style.display = 'none';
  editingId = null;
  renderVehiclesList();
});

// ── INFOS ─────────────────────────────────────────────────
function loadInfosForm() {
  const i = PDM.getInfos();
  document.getElementById('infoNom').value = i.nom || '';
  document.getElementById('infoSlogan').value = i.slogan || '';
  document.getElementById('infoDesc1').value = i.desc1 || '';
  document.getElementById('infoDesc2').value = i.desc2 || '';
}
document.getElementById('btnSaveInfos')?.addEventListener('click', () => {
  PDM.saveInfos({
    nom: document.getElementById('infoNom').value,
    slogan: document.getElementById('infoSlogan').value,
    desc1: document.getElementById('infoDesc1').value,
    desc2: document.getElementById('infoDesc2').value,
  });
  showSaved('infosSaved');
});

// ── LOCALISATION ──────────────────────────────────────────
function loadLocForm() {
  const l = PDM.getLoc();
  document.getElementById('locImgUrl').value = l.imgUrl || '';
  document.getElementById('locAdresseEdit').value = l.adresse || '';
  document.getElementById('locHorairesEdit').value = l.horaires || '';
  document.getElementById('locContactEdit').value = l.contact || '';
}
document.getElementById('btnSaveLoc')?.addEventListener('click', () => {
  PDM.saveLoc({
    imgUrl: document.getElementById('locImgUrl').value,
    adresse: document.getElementById('locAdresseEdit').value,
    horaires: document.getElementById('locHorairesEdit').value,
    contact: document.getElementById('locContactEdit').value,
  });
  showSaved('locSaved');
});

// ── CONTACTS ──────────────────────────────────────────────
function loadContactsForm() {
  const c = PDM.getContacts();
  document.getElementById('ctDiscord').value = c.discord || '';
  document.getElementById('ctIngame').value = c.ingame || '';
  document.getElementById('ctRecrutement').value = c.recrutement || '';
}
document.getElementById('btnSaveContacts')?.addEventListener('click', () => {
  PDM.saveContacts({
    discord: document.getElementById('ctDiscord').value,
    ingame: document.getElementById('ctIngame').value,
    recrutement: document.getElementById('ctRecrutement').value,
  });
  showSaved('contactsSaved');
});

// ── UTILS ─────────────────────────────────────────────────
function showSaved(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.display = 'block';
  setTimeout(() => el.style.display = 'none', 2500);
}
function escHtml(str) {
  const d = document.createElement('div');
  d.textContent = str || '';
  return d.innerHTML;
}

// ── INIT ──────────────────────────────────────────────────
function initAdmin() {
  renderVehiclesList();
  loadInfosForm();
}
