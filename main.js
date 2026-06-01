/**
 * PDM Paleto — Shared Data Layer
 * All persistent data is stored in localStorage
 */

const PDM = {

  // ── VEHICLES ──────────────────────────────────────────────
  getVehicles() {
    try {
      return JSON.parse(localStorage.getItem('pdm_vehicles') || '[]');
    } catch { return []; }
  },
  saveVehicles(vehicles) {
    localStorage.setItem('pdm_vehicles', JSON.stringify(vehicles));
  },
  addVehicle(vehicle) {
    const vehicles = this.getVehicles();
    vehicle.id = Date.now().toString();
    vehicles.push(vehicle);
    this.saveVehicles(vehicles);
    return vehicle;
  },
  updateVehicle(id, data) {
    const vehicles = this.getVehicles();
    const idx = vehicles.findIndex(v => v.id === id);
    if (idx !== -1) { vehicles[idx] = { ...vehicles[idx], ...data }; this.saveVehicles(vehicles); }
  },
  deleteVehicle(id) {
    const vehicles = this.getVehicles().filter(v => v.id !== id);
    this.saveVehicles(vehicles);
  },

  // ── INFOS ──────────────────────────────────────────────────
  getInfos() {
    try {
      return JSON.parse(localStorage.getItem('pdm_infos') || 'null') || {
        nom: 'PDM Paleto',
        slogan: "L'excellence automobile au cœur de Paleto Bay.",
        desc1: "Bienvenue chez PDM Paleto, le concessionnaire de référence de Paleto Bay. Nous proposons une sélection rigoureuse de véhicules pour tous les besoins — que vous soyez en ville, sur les routes de Sandy Shores ou dans les eaux de Cayo Perico.",
        desc2: "Notre équipe de professionnels est à votre disposition pour vous conseiller et vous accompagner dans votre acquisition, avec des tarifs transparents et un service irréprochable."
      };
    } catch { return {}; }
  },
  saveInfos(infos) {
    localStorage.setItem('pdm_infos', JSON.stringify(infos));
  },

  // ── LOCALISATION ───────────────────────────────────────────
  getLoc() {
    try {
      return JSON.parse(localStorage.getItem('pdm_loc') || 'null') || {
        imgUrl: '',
        adresse: 'Paleto Bay, Blaine County\nSan Andreas',
        horaires: 'Lundi — Vendredi : 09h00 – 20h00\nSamedi : 10h00 – 18h00\nDimanche : Sur rendez-vous',
        contact: 'Discord : PDM Paleto\nEn jeu : /appel PDM'
      };
    } catch { return {}; }
  },
  saveLoc(loc) {
    localStorage.setItem('pdm_loc', JSON.stringify(loc));
  },

  // ── CONTACTS ───────────────────────────────────────────────
  getContacts() {
    try {
      return JSON.parse(localStorage.getItem('pdm_contacts') || 'null') || {
        discord: "Rejoignez notre serveur Discord pour toute demande, acquisition ou information.",
        ingame: "Appelez-nous directement en jeu ou rendez-vous sur place à Paleto Bay.",
        recrutement: "Vous souhaitez rejoindre l'équipe PDM ? Contactez-nous via Discord."
      };
    } catch { return {}; }
  },
  saveContacts(contacts) {
    localStorage.setItem('pdm_contacts', JSON.stringify(contacts));
  },

  // ── CATEGORY LABELS ────────────────────────────────────────
  catLabel(cat) {
    const map = {
      sedans: 'Sedans',
      cayo: 'Véhicules — Cayo Perico',
      sandy: 'Véhicules — Sandy Shores'
    };
    return map[cat] || cat;
  }
};
