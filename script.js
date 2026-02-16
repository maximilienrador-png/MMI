// === CONFIGURATION ===
const LOGO_URL = 'https://i.postimg.cc/vZtCXqcc/MMI.png';

const regions = [
  { id: 1, nom: 'Analamanga' }, { id: 2, nom: 'Vakinankaratra' }, { id: 3, nom: 'Itasy' },
  { id: 4, nom: 'Bongolava' }, { id: 5, nom: 'Haute Matsiatra' }, { id: 6, nom: 'Amoron\'i Mania' },
  { id: 7, nom: 'Vatovavy-Fitovinany' }, { id: 8, nom: 'Ihorombe' }, { id: 9, nom: 'Atsimo-Atsinanana' },
  { id: 10, nom: 'Atsinanana' }, { id: 11, nom: 'Analanjirofo' }, { id: 12, nom: 'Alaotra-Mangoro' },
  { id: 13, nom: 'Boeny' }, { id: 14, nom: 'Sofia' }, { id: 15, nom: 'Betsiboka' },
  { id: 16, nom: 'Melaky' }, { id: 17, nom: 'Menabe' }, { id: 18, nom: 'Atsimo-Andrefana' },
  { id: 19, nom: 'Androy' }, { id: 20, nom: 'Anosy' }, { id: 21, nom: 'Diana' }, { id: 22, nom: 'Sava' }
];

const MONTANT_ADHESION = 10000;
let availableIds = [];
let users = [
  { id: 7, nom: 'Blanc', prenom: 'Administrateur', email: 'admin@asso.fr', tel: '01 23 45 67 89', whatsapp: '01 23 45 67 89', fonction: 'PA', etablissement: 'Siège', zap: '-', cisco: '-', dren: '-', region_id: 1, role: 'admin', statut: 'Actif', paiement: 'Payé', date_paiement: '2025-01-05', mode_paiement: 'Carte', password: 'admin123' }
];

// Helper
function getRegionName(regionId) {
  const region = regions.find(r => r.id === regionId);
  return region ? region.nom : 'Inconnue';
}

function getNextId() {
  if (availableIds.length > 0) return availableIds.shift();
  return Math.max(...users.map(u => u.id), 0) + 1;
}

// --- Fonctions de mise à jour des vues ---
function updateCoordView() {
  const coordRegionId = 1;
  document.getElementById('region-name').innerText = getRegionName(coordRegionId);
  const coordMembers = users.filter(u => u.region_id === coordRegionId && u.role === 'membre');
  const tbody = document.getElementById('coord-members');
  if (!tbody) return;
  tbody.innerHTML = '';
  coordMembers.forEach(m => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${m.prenom} ${m.nom}</td>
      <td>${m.email}</td>
      <td>${m.tel}</td>
      <td>${m.fonction || '-'}</td>
      <td>${m.etablissement || '-'}</td>
      <td>${m.statut}</td>
      <td class="paiement-statut ${m.paiement === 'Payé' ? 'paye' : 'en-attente'}">${m.paiement}</td>
      <td>
        <button class="action-btn" onclick="alert('Modifier ${m.prenom} ${m.nom}')">Modifier</button>
        <button class="action-btn" onclick="alert('Contacter ${m.prenom} ${m.nom}')">Contacter</button>
        ${m.paiement === 'En attente' ? `<button class="action-btn" onclick="simulerPaiement(${m.id})">Payer</button>` : ''}
        ${m.paiement === 'Payé' ? `
          <button class="action-btn" onclick="imprimerTicket(${m.id})">Ticket</button>
          <button class="action-btn" onclick="genererBadge(${m.id})">Badge</button>
        ` : ''}
      </td>
    `;
    tbody.appendChild(row);
  });
  document.getElementById('coord-count').innerText = coordMembers.length;

  const coordUser = users.find(u => u.role === 'coordinateur' && u.region_id === coordRegionId);
  if (coordUser) {
    document.getElementById('coord-my-fee-status').innerText = coordUser.paiement;
    const payBtn = document.getElementById('pay-my-fee-btn');
    if (payBtn) {
      if (coordUser.paiement === 'En attente') {
        payBtn.style.display = 'inline-block';
        payBtn.replaceWith(payBtn.cloneNode(true));
        document.getElementById('pay-my-fee-btn').addEventListener('click', () => {
          const nomSaisi = prompt('Entrez votre nom :');
          const prenomSaisi = prompt('Entrez votre prénom :');
          if (nomSaisi !== coordUser.nom || prenomSaisi !== coordUser.prenom) {
            alert('Les informations ne correspondent pas. Paiement annulé.');
            return;
          }
          if (confirm('Payer votre propre cotisation ?')) {
            alert('Redirection vers la passerelle de paiement... (simulation)');
            setTimeout(() => {
              coordUser.paiement = 'Payé';
              coordUser.date_paiement = new Date().toISOString().split('T')[0];
              coordUser.expiration = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
              const modes = ['Carte', 'Chèque', 'Espèces', 'Virement'];
              coordUser.mode_paiement = modes[Math.floor(Math.random() * modes.length)];
              updateCoordView();
              updateAdminMembers();
              updateFinancePayments();
              updateAdminDashboard();
              updateAdminTickets();
              updateFinanceTickets();
              alert('Votre paiement a été enregistré.');
            }, 500);
          }
        });
      } else {
        payBtn.style.display = 'none';
      }
    }
  }
}

function updateAdminMembers() {
  const tbody = document.getElementById('admin-members-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  users.forEach(u => {
    if (u.role === 'admin') return;
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${u.id}</td>
      <td>${u.prenom} ${u.nom}</td>
      <td>${u.email}</td>
      <td>${u.tel}</td>
      <td>${u.whatsapp || '-'}</td>
      <td>${u.fonction || '-'}</td>
      <td>${u.etablissement || '-'}</td>
      <td>${u.zap || '-'}</td>
      <td>${u.cisco || '-'}</td>
      <td>${u.dren || '-'}</td>
      <td>${getRegionName(u.region_id)}</td>
      <td>${u.role}</td>
      <td>${u.statut}</td>
      <td class="paiement-statut ${u.paiement === 'Payé' ? 'paye' : 'en-attente'}">${u.paiement}</td>
      <td>${u.date_paiement || '-'}</td>
      <td>${u.mode_paiement || '-'}</td>
      <td>
        <button class="action-btn" onclick="alert('Éditer ${u.prenom} ${u.nom}')">Éditer</button>
        <button class="action-btn" onclick="alert('Changer rôle')">Changer rôle</button>
        ${u.paiement === 'En attente' ? `<button class="action-btn" onclick="marquerPaiement(${u.id})">Enregistrer paiement</button>` : ''}
        <button class="action-btn" onclick="supprimerMembre(${u.id})">Supprimer</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function updateFinancePayments() {
  const regionFilter = document.getElementById('finance-region-filter')?.value || 'all';
  const statutFilter = document.getElementById('finance-statut-filter')?.value || 'all';
  let filteredUsers = users.filter(u => u.role !== 'admin');
  if (regionFilter !== 'all') filteredUsers = filteredUsers.filter(u => u.region_id == regionFilter);
  if (statutFilter !== 'all') filteredUsers = filteredUsers.filter(u => u.paiement === statutFilter);
  const totalMembres = filteredUsers.length;
  const payes = filteredUsers.filter(u => u.paiement === 'Payé').length;
  const enAttente = filteredUsers.filter(u => u.paiement === 'En attente').length;
  const montantEncaisse = payes * MONTANT_ADHESION;
  const recettePrevisionnelle = totalMembres * MONTANT_ADHESION;
  document.getElementById('total-membres').innerText = totalMembres;
  document.getElementById('payes-count').innerText = payes;
  document.getElementById('en-attente-count').innerText = enAttente;
  document.getElementById('montant-encaisse').innerText = montantEncaisse + ' Ar';
  document.getElementById('recette-previsionnelle').innerText = recettePrevisionnelle + ' Ar';
  const tbody = document.getElementById('finance-payments-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  filteredUsers.forEach(u => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${u.prenom} ${u.nom}</td>
      <td>${u.email}</td>
      <td>${getRegionName(u.region_id)}</td>
      <td>${MONTANT_ADHESION} Ar</td>
      <td class="paiement-statut ${u.paiement === 'Payé' ? 'paye' : 'en-attente'}">${u.paiement}</td>
      <td>${u.date_paiement || '-'}</td>
      <td>${u.mode_paiement || '-'}</td>
      <td>
        ${u.paiement === 'En attente' 
          ? `<button class="action-btn" onclick="marquerPaiement(${u.id})">Confirmer paiement</button>` 
          : `<button class="action-btn" onclick="alert('Détail du paiement de ${u.prenom} ${u.nom}')">Voir détail</button>`}
      </td>
    `;
    tbody.appendChild(row);
  });
}

function updateAdminDashboard() {
  const totalMembres = users.filter(u => u.role === 'membre').length;
  const totalCoords = users.filter(u => u.role === 'coordinateur').length;
  const totalFinance = users.filter(u => u.role === 'finance').length;
  const paiementsAttente = users.filter(u => u.paiement === 'En attente').length;
  const montantEncaisse = users.filter(u => u.paiement === 'Payé').length * MONTANT_ADHESION;
  const recettePrevisionnelle = users.filter(u => u.role !== 'admin').length * MONTANT_ADHESION;
  document.getElementById('admin-total-membres').innerText = totalMembres;
  document.getElementById('admin-total-coords').innerText = totalCoords;
  document.getElementById('admin-total-finance').innerText = totalFinance;
  document.getElementById('admin-paiements-attente').innerText = paiementsAttente;
  document.getElementById('admin-montant-encaisse').innerText = montantEncaisse + ' Ar';
  document.getElementById('admin-recette-previsionnelle').innerText = recettePrevisionnelle + ' Ar';
}

function updateRegionsList() {
  const list = document.getElementById('regions-list');
  if (!list) return;
  list.innerHTML = '';
  regions.forEach(r => {
    const li = document.createElement('li');
    li.innerHTML = `${r.nom} <button class="action-btn" onclick="alert('Modifier région ${r.nom}')">Modifier</button>`;
    list.appendChild(li);
  });
}

function updateCoordsList() {
  const tbody = document.getElementById('coords-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  const coords = users.filter(u => u.role === 'coordinateur');
  coords.forEach(c => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${c.prenom} ${c.nom}</td>
      <td>${c.email}</td>
      <td>${getRegionName(c.region_id)}</td>
      <td>
        <button class="action-btn" onclick="alert('Réaffecter ${c.prenom} ${c.nom}')">Changer région</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function updateAccountsList() {
  const tbody = document.getElementById('accounts-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  const accounts = users.filter(u => u.role === 'coordinateur' || u.role === 'finance');
  accounts.forEach(a => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${a.prenom} ${a.nom}</td>
      <td>${a.email}</td>
      <td>${a.role === 'coordinateur' ? 'Coordinateur' : 'Équipe finance'}</td>
      <td>${a.role === 'coordinateur' ? getRegionName(a.region_id) : '-'}</td>
      <td>
        <button class="action-btn" onclick="alert('Modifier ${a.prenom} ${a.nom}')">Modifier</button>
        <button class="action-btn" onclick="alert('Révoquer ${a.prenom} ${a.nom}')">Révoquer</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

function updateUserSelect() {
  const select = document.getElementById('user-select');
  if (!select) return;
  select.innerHTML = '<option value="">Sélectionnez un utilisateur</option>';
  const accounts = users.filter(u => u.role === 'coordinateur' || u.role === 'finance');
  accounts.forEach(u => {
    const option = document.createElement('option');
    option.value = u.id;
    option.textContent = `${u.prenom} ${u.nom} (${u.email}) - ${u.role === 'coordinateur' ? 'Coordinateur' : 'Finance'} ${u.role === 'coordinateur' ? ' - ' + getRegionName(u.region_id) : ''}`;
    select.appendChild(option);
  });
}

function updateAdminTickets() {
  const tbody = document.getElementById('admin-tickets-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  const payes = users.filter(u => u.role !== 'admin' && u.paiement === 'Payé');
  payes.forEach(u => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${u.prenom} ${u.nom}</td>
      <td>${u.email}</td>
      <td>${getRegionName(u.region_id)}</td>
      <td>${MONTANT_ADHESION} Ar</td>
      <td>${u.date_paiement || '-'}</td>
      <td>${u.mode_paiement || '-'}</td>
      <td><button class="action-btn" onclick="imprimerTicket(${u.id})">Imprimer</button></td>
    `;
    tbody.appendChild(row);
  });
}

function updateFinanceTickets() {
  const tbody = document.getElementById('finance-tickets-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';
  const payes = users.filter(u => u.role !== 'admin' && u.paiement === 'Payé');
  payes.forEach(u => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${u.prenom} ${u.nom}</td>
      <td>${u.email}</td>
      <td>${getRegionName(u.region_id)}</td>
      <td>${MONTANT_ADHESION} Ar</td>
      <td>${u.date_paiement || '-'}</td>
      <td>${u.mode_paiement || '-'}</td>
      <td><button class="action-btn" onclick="imprimerTicket(${u.id})">Imprimer</button></td>
    `;
    tbody.appendChild(row);
  });
}

function populateRegionSelects() {
  const selectIds = ['region-select-home', 'region-select-coord', 'region-select-admin', 'finance-region-filter', 'account-region'];
  selectIds.forEach(id => {
    const select = document.getElementById(id);
    if (!select) return;
    const oldValue = select.value;
    if (id === 'finance-region-filter') select.innerHTML = '<option value="all">Toutes les régions</option>';
    else if (id === 'account-region') select.innerHTML = '<option value="">Sélectionnez une région</option>';
    else select.innerHTML = '<option value="">Choisissez votre région</option>';
    regions.forEach(r => {
      const option = document.createElement('option');
      option.value = r.id;
      option.textContent = r.nom;
      select.appendChild(option);
    });
    if (oldValue && oldValue !== '') select.value = oldValue;
  });
}

// --- Fonctions globales (pour les onclick) ---
window.simulerPaiement = function(userId) {
  const user = users.find(u => u.id === userId);
  if (!user) return;
  const nomSaisi = prompt('Entrez le nom du membre :');
  const prenomSaisi = prompt('Entrez le prénom du membre :');
  if (nomSaisi !== user.nom || prenomSaisi !== user.prenom) {
    alert('Les informations ne correspondent pas. Paiement annulé.');
    return;
  }
  if (confirm('Simulation : procéder au paiement de la cotisation ?')) {
    alert('Redirection vers la passerelle de paiement... (simulation)');
    setTimeout(() => { marquerPaiement(userId); }, 500);
  }
};

window.marquerPaiement = function(userId) {
  const user = users.find(u => u.id === userId);
  if (user && user.paiement === 'En attente') {
    user.paiement = 'Payé';
    user.date_paiement = new Date().toISOString().split('T')[0];
    user.expiration = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const modes = ['Carte', 'Chèque', 'Espèces', 'Virement'];
    user.mode_paiement = modes[Math.floor(Math.random() * modes.length)];
    updateCoordView();
    updateAdminMembers();
    updateFinancePayments();
    updateCoordsList();
    updateAccountsList();
    updateAdminDashboard();
    updateAdminTickets();
    updateFinanceTickets();
    alert(`Paiement de ${user.prenom} ${user.nom} enregistré (${user.mode_paiement}).`);
  } else alert('Utilisateur non trouvé ou déjà payé.');
};

window.supprimerMembre = function(userId) {
  if (confirm('Supprimer ce membre ?')) {
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users.splice(index, 1);
      availableIds.push(userId);
      availableIds.sort((a, b) => a - b);
      updateCoordView();
      updateAdminMembers();
      updateFinancePayments();
      updateCoordsList();
      updateAccountsList();
      updateAdminDashboard();
      updateAdminTickets();
      updateFinanceTickets();
      alert('Membre supprimé. Son ID pourra être réutilisé.');
    }
  }
};

window.imprimerTicket = function(userId) {
  const user = users.find(u => u.id === userId);
  if (!user) return;
  const regionName = getRegionName(user.region_id);
  const date = user.date_paiement ? new Date(user.date_paiement).toLocaleDateString('fr-FR') : 'Non payé';
  const montant = MONTANT_ADHESION.toLocaleString('fr-FR') + ' Ar';
  const ticketHTML = `
    <html>
      <head>
        <title>Ticket de cotisation</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            line-height: 1.4;
            width: 80mm;
            margin: 0 auto;
            background: white;
            padding: 2mm;
          }
          .ticket {
            width: 100%;
            border: 1px solid #000;
            padding: 3mm;
            border-radius: 2mm;
          }
          .logo-container { text-align: center; margin-bottom: 3mm; }
          .logo {
            width: 18mm;
            height: 18mm;
            border-radius: 50%;
            object-fit: cover;
          }
          h2 { text-align: center; font-size: 14px; margin-bottom: 4mm; color: #0077b6; }
          .info { margin-bottom: 2mm; display: flex; justify-content: space-between; }
          .label { font-weight: bold; }
          .footer { text-align: center; margin-top: 4mm; font-size: 10px; border-top: 1px dashed #999; padding-top: 2mm; }
          @media print {
            body { width: 80mm; margin: 0; padding: 0; }
            .ticket { border: none; }
          }
        </style>
      </head>
      <body>
        <div class="ticket">
          <div class="logo-container"><img src="${LOGO_URL}" alt="Logo" class="logo"></div>
          <h2>Mpanabe Manova Ifotony (MMI)</h2>
          <div class="info"><span class="label">Nom :</span> <span>${user.prenom} ${user.nom}</span></div>
          <div class="info"><span class="label">Email :</span> <span>${user.email}</span></div>
          <div class="info"><span class="label">Région :</span> <span>${regionName}</span></div>
          <div class="info"><span class="label">Fonction :</span> <span>${user.fonction || '-'}</span></div>
          <div class="info"><span class="label">Établissement :</span> <span>${user.etablissement || '-'}</span></div>
          <div class="info"><span class="label">Montant :</span> <span>${montant}</span></div>
          <div class="info"><span class="label">Date paiement :</span> <span>${date}</span></div>
          <div class="info"><span class="label">Mode :</span> <span>${user.mode_paiement || '-'}</span></div>
          <div class="footer">Merci de votre contribution !</div>
        </div>
      </body>
    </html>
  `;
  const printWindow = window.open('', '_blank');
  printWindow.document.write(ticketHTML);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
};

window.genererBadge = function(userId) {
  const user = users.find(u => u.id === userId);
  if (!user) return;
  const regionName = getRegionName(user.region_id);
  const dateExpiration = user.expiration ? new Date(user.expiration).toLocaleDateString('fr-FR') : '';
  const qrData = `Nom: ${user.nom}\nPrénom: ${user.prenom}\nEmail: ${user.email}\nRégion: ${regionName}\nExpiration: ${dateExpiration}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}`;
  const badgeHTML = `
    <html>
      <head>
        <title>Badge membre</title>
        <style>
          body { font-family: Arial, sans-serif; width: 85mm; margin: auto; padding: 5mm; background: white; }
          .badge { border: 2px solid #0077b6; border-radius: 10px; padding: 5mm; text-align: center; }
          .logo { width: 22mm; height: 22mm; border-radius: 50%; object-fit: cover; margin-bottom: 2mm; }
          h2 { color: #0077b6; margin: 2mm 0; font-size: 16px; }
          .info { text-align: left; margin: 2mm 0; font-size: 12px; }
          .qr { margin: 3mm 0; }
          .footer { font-size: 10px; color: #666; margin-top: 3mm; }
        </style>
      </head>
      <body>
        <div class="badge">
          <img src="${LOGO_URL}" alt="Logo" class="logo">
          <h2>Mpanabe Manova Ifotony (MMI)</h2>
          <div class="info"><strong>Nom :</strong> ${user.prenom} ${user.nom}</div>
          <div class="info"><strong>Fonction :</strong> ${user.fonction || '-'}</div>
          <div class="info"><strong>Région :</strong> ${regionName}</div>
          <div class="info"><strong>Valable jusqu'au :</strong> ${dateExpiration}</div>
          <div class="qr"><img src="${qrUrl}" alt="QR Code" width="50mm"></div>
          <div class="footer">Présentez ce badge lors des réunions</div>
        </div>
      </body>
    </html>
  `;
  const badgeWindow = window.open('', '_blank');
  badgeWindow.document.write(badgeHTML);
  badgeWindow.document.close();
  badgeWindow.focus();
};

// --- Écouteurs directs (au chargement) ---
document.addEventListener('DOMContentLoaded', function() {
  populateRegionSelects();

  // Boutons de rôle
  document.querySelectorAll('.role-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      const role = this.dataset.role;
      const password = prompt('Entrez votre mot de passe :');
      if (!password) return;
      const usersWithRole = users.filter(u => u.role === role);
      const user = usersWithRole.find(u => u.password === password);
      if (!user) {
        alert('Mot de passe incorrect pour ce rôle.');
        return;
      }
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      document.getElementById('home-screen').classList.remove('active');
      if (role === 'coord') {
        document.getElementById('coord-screen').classList.add('active');
        updateCoordView();
      } else if (role === 'admin') {
        document.getElementById('admin-screen').classList.add('active');
        updateAdminMembers();
        updateRegionsList();
        updateCoordsList();
        updateAccountsList();
        updateAdminDashboard();
        updateAdminTickets();
      } else if (role === 'finance') {
        document.getElementById('finance-screen').classList.add('active');
        updateFinancePayments();
        updateFinanceTickets();
      }
    });
  });

  // Boutons retour
  document.querySelectorAll('.home-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      document.getElementById('home-screen').classList.add('active');
    });
  });

  // Afficher/masquer formulaire inscription
  const showBtn = document.getElementById('show-inscription-btn');
  if (showBtn) {
    showBtn.addEventListener('click', function(e) {
      e.preventDefault();
      const container = document.getElementById('inscription-form-container');
      if (container.style.display === 'none' || container.style.display === '') {
        container.style.display = 'block';
        this.innerHTML = '<i class="fas fa-pen"></i> Masquer le formulaire';
      } else {
        container.style.display = 'none';
        this.innerHTML = '<i class="fas fa-pen"></i> Inscription en ligne';
      }
    });
  }

  // Onglets principaux
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      const parentTabs = this.closest('.tabs');
      if (!parentTabs) return;
      parentTabs.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      const tabId = this.dataset.tab;
      const parentScreen = this.closest('.screen');
      if (!parentScreen) return;
      parentScreen.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      const targetTab = document.getElementById(tabId);
      if (targetTab) targetTab.classList.add('active');
      if (tabId === 'finance-tickets') updateFinanceTickets();
    });
  });

  // Sous-onglets admin
  document.querySelectorAll('.admin-tab-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      const parentAdminTabs = this.closest('.admin-tabs');
      if (!parentAdminTabs) return;
      parentAdminTabs.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      const tabId = this.dataset.adminTab;
      const parentScreen = this.closest('.screen');
      if (!parentScreen) return;
      parentScreen.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));
      const targetTab = document.getElementById('admin-' + tabId);
      if (targetTab) targetTab.classList.add('active');
      if (tabId === 'dashboard') updateAdminDashboard();
      if (tabId === 'accounts') updateAccountsList();
      if (tabId === 'coords') updateCoordsList();
      if (tabId === 'regions') updateRegionsList();
      if (tabId === 'settings') updateUserSelect();
      if (tabId === 'tickets') updateAdminTickets();
    });
  });

  // Boutons de simulation
  document.getElementById('add-region')?.addEventListener('click', () => alert('Fonctionnalité : ajouter une région (simulation)'));
  document.getElementById('assign-coord')?.addEventListener('click', () => alert('Fonctionnalité : assigner un coordinateur (simulation)'));
  document.getElementById('export-finance')?.addEventListener('click', () => alert('Simulation : export des données financières au format CSV.'));
  document.querySelector('.email-all')?.addEventListener('click', () => alert('Envoi d\'un email à tous les membres de la région (simulation)'));

  // Filtres finance
  document.getElementById('finance-region-filter')?.addEventListener('change', updateFinancePayments);
  document.getElementById('finance-statut-filter')?.addEventListener('change', updateFinancePayments);

  // Soumissions de formulaires
  document.getElementById('registration-form-home')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const nom = form.querySelector('input[placeholder="Nom"]').value;
    const prenom = form.querySelector('input[placeholder="Prénom"]').value;
    const email = form.querySelector('input[placeholder="Email"]').value;
    const tel = form.querySelector('input[placeholder="Téléphone"]').value;
    const whatsapp = form.querySelector('input[placeholder="WhatsApp"]').value;
    const fonction = document.getElementById('fonction-select').value;
    const etablissement = form.querySelector('input[placeholder="Établissement"]').value;
    const zap = form.querySelector('input[placeholder="ZAP"]').value;
    const cisco = form.querySelector('input[placeholder="CISCO"]').value;
    const dren = form.querySelector('input[placeholder="DREN"]').value;
    const regionSelect = form.querySelector('#region-select-home');
    const regionId = regionSelect.value;
    const photoInput = document.getElementById('photo-upload');
    const photo = photoInput.files[0] ? photoInput.files[0].name : null;
    if (!nom || !prenom || !email || !tel || !fonction || !etablissement || !zap || !cisco || !dren || !regionId) {
      alert('Veuillez remplir tous les champs obligatoires.');
      return;
    }
    const newId = getNextId();
    const newUser = {
      id: newId, nom, prenom, email, tel, whatsapp: whatsapp || tel,
      fonction, etablissement, zap, cisco, dren,
      region_id: parseInt(regionId), role: 'membre', statut: 'Actif',
      paiement: 'En attente', date_paiement: null, mode_paiement: null, photo
    };
    users.push(newUser);
    updateCoordView();
    updateAdminMembers();
    updateFinancePayments();
    updateAdminDashboard();
    form.reset();
    photoInput.value = '';
    alert(`Inscription enregistrée avec l'ID ${newId}${photo ? ' et photo ' + photo : ''}. Le coordinateur pourra valider le paiement.`);
  });

  document.getElementById('create-account-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nom = document.getElementById('account-nom').value;
    const prenom = document.getElementById('account-prenom').value;
    const email = document.getElementById('account-email').value;
    const tel = document.getElementById('account-tel').value;
    const whatsapp = document.getElementById('account-whatsapp')?.value || '';
    const fonction = document.getElementById('account-fonction').value;
    const etablissement = document.getElementById('account-etablissement').value;
    const zap = document.getElementById('account-zap').value;
    const cisco = document.getElementById('account-cisco').value;
    const dren = document.getElementById('account-dren').value;
    const regionId = document.getElementById('account-region').value;
    const role = document.getElementById('account-role').value;
    const password = document.getElementById('account-password').value;
    const photoInput = document.getElementById('account-photo');
    const photo = photoInput.files[0] ? photoInput.files[0].name : null;
    if (!nom || !prenom || !email || !tel || !fonction || !etablissement || !zap || !cisco || !dren || !regionId || !role || !password) {
      alert('Veuillez remplir tous les champs obligatoires.');
      return;
    }
    const newId = getNextId();
    const newUser = {
      id: newId, nom, prenom, email, tel, whatsapp: whatsapp || tel,
      fonction, etablissement, zap, cisco, dren,
      region_id: parseInt(regionId), role, statut: 'Actif',
      paiement: 'Payé', date_paiement: new Date().toISOString().split('T')[0], mode_paiement: 'Carte',
      password, photo,
      expiration: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    };
    users.push(newUser);
    alert(`Compte ${role === 'coordinateur' ? 'coordinateur' : 'finance'} créé pour ${prenom} ${nom} avec l'ID ${newId}.`);
    e.target.reset();
    photoInput.value = '';
    updateAccountsList();
    updateCoordsList();
    updateAdminMembers();
    updateAdminDashboard();
    updateAdminTickets();
    updateFinanceTickets();
  });

  document.getElementById('password-reset-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const userId = document.getElementById('user-select').value;
    const newPassword = document.getElementById('new-password').value;
    if (!userId || !newPassword) {
      alert('Veuillez sélectionner un utilisateur et entrer un nouveau mot de passe.');
      return;
    }
    const user = users.find(u => u.id == userId);
    if (user) {
      user.password = newPassword;
      alert(`Mot de passe modifié pour ${user.prenom} ${user.nom}.`);
      document.getElementById('password-reset-form').reset();
      updateAccountsList();
    }
  });
});