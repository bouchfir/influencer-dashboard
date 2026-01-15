
const INFS_KEY  = "influencers_db_v1";

function read(key, fallback=[]) {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try { return JSON.parse(raw) ?? fallback; } catch { return fallback; }
}
function write(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}
function norm(s){ return String(s ?? "").trim().toLowerCase(); }

function fmtNum(n){
  const x = Number(n ?? 0);
  if (!Number.isFinite(x)) return "0";
  return x.toLocaleString("fr-FR");
}

function ensureAdminExists() {
  const u = read(USERS_KEY, null);
  if (u && Array.isArray(u) && u.length) return;

  // si localStorage vide, on ne crée rien ici: auth.js fera fallback users.json (admin)
  // mais si tu veux forcer un admin local:
  // write(USERS_KEY, [{username:"admin", password:"admin123", role:"admin"}]);
}

function renderUsers(users, q="") {
  const query = norm(q);
  const list = !query ? users : users.filter(u =>
    norm(u.username).includes(query) || norm(u.role).includes(query)
  );

  const tbody = document.getElementById("usersTbody");
  tbody.innerHTML = list.map(u => `
    <tr>
      <td><strong>${u.username}</strong></td>
      <td>${u.role}</td>
      <td>
        <div class="actions">
          <button class="small danger" data-action="delUser" data-username="${u.username}">Supprimer</button>
        </div>
      </td>
    </tr>
  `).join("");
}

function renderInfluencers(infs, q="") {
  const query = norm(q);
  const list = !query ? infs : infs.filter(i =>
    norm(i.username).includes(query) || norm(i.name).includes(query) || norm(i.platform).includes(query)
  );

  const tbody = document.getElementById("infTbody");
  tbody.innerHTML = list.map(i => `
    <tr>
      <td><strong>${i.username}</strong></td>
      <td>${i.name || `<span class="muted">-</span>`}</td>
      <td>${i.platform || `<span class="muted">-</span>`}</td>
      <td>${fmtNum(i.followers ?? 0)}</td>
      <td>${Number(i.engagement ?? 0).toFixed(1)}%</td>
      <td>
        <div class="actions">
          <button class="small" data-action="fillProfile" data-username="${i.username}">Éditer</button>
          <button class="small danger" data-action="delProfile" data-username="${i.username}">Supprimer</button>
        </div>
      </td>
    </tr>
  `).join("");
}

function upsertInfluencer(infs, inf) {
  const idx = infs.findIndex(x => x.username === inf.username);
  if (idx === -1) infs.push(inf);
  else infs[idx] = { ...infs[idx], ...inf };
  return infs;
}

document.addEventListener("DOMContentLoaded", () => {
  ensureAdminExists();

  let users = read(USERS_KEY, []);
  let infs  = read(INFS_KEY, []);

  // Tabs
  document.querySelectorAll(".tab").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const tab = btn.dataset.tab;
      document.querySelectorAll(".tabpane").forEach(p => p.classList.remove("show"));
      document.getElementById(`tab-${tab}`).classList.add("show");
    });
  });

  // Initial render
  renderUsers(users);
  renderInfluencers(infs);

  // Search
  document.getElementById("searchUsers").addEventListener("input", (e) => {
    users = read(USERS_KEY, []);
    renderUsers(users, e.target.value);
  });
  document.getElementById("searchInf").addEventListener("input", (e) => {
    infs = read(INFS_KEY, []);
    renderInfluencers(infs, e.target.value);
  });

  // Add User
  const userMsg = document.getElementById("userMsg");
  document.getElementById("addUserForm").addEventListener("submit", (e) => {
    e.preventDefault();
    users = read(USERS_KEY, []);

    const username = document.getElementById("uUsername").value.trim();
    const password = document.getElementById("uPassword").value.trim();
    const role = document.getElementById("uRole").value;
    const createProfile = document.getElementById("uCreateProfile").value;

    if (!username || !password) {
      userMsg.textContent = "Username et password obligatoires.";
      userMsg.style.color = "#fecaca";
      return;
    }
    if (users.some(u => norm(u.username) === norm(username))) {
      userMsg.textContent = "Ce username existe déjà.";
      userMsg.style.color = "#fecaca";
      return;
    }

    users.push({ username, password, role });
    write(USERS_KEY, users);

    // créer profil influenceur si demandé
    if (role === "influenceur" && createProfile === "yes") {
      infs = read(INFS_KEY, []);
      infs = upsertInfluencer(infs, { username, name:"", platform:"", followers:0, engagement:0, views:0 });
      write(INFS_KEY, infs);
      renderInfluencers(infs, document.getElementById("searchInf").value);
    }

    e.target.reset();
    userMsg.textContent = "Compte ajouté ✅";
    userMsg.style.color = "#bbf7d0";
    renderUsers(users, document.getElementById("searchUsers").value);
  });

  // Add / Update Influencer profile
  const infMsg = document.getElementById("infMsg");
  document.getElementById("addInfForm").addEventListener("submit", (e) => {
    e.preventDefault();
    users = read(USERS_KEY, []);
    infs  = read(INFS_KEY, []);

    const username = document.getElementById("iUsername").value.trim();
    if (!username) {
      infMsg.textContent = "Username obligatoire.";
      infMsg.style.color = "#fecaca";
      return;
    }

    // Username doit exister comme user influenceur
    const acc = users.find(u => norm(u.username) === norm(username));
    if (!acc) {
      infMsg.textContent = "Ce username n'existe pas dans les comptes.";
      infMsg.style.color = "#fecaca";
      return;
    }
    if (acc.role !== "influenceur") {
      infMsg.textContent = "Ce compte n'est pas un influenceur.";
      infMsg.style.color = "#fecaca";
      return;
    }

    const inf = {
      username,
      name: document.getElementById("iName").value.trim(),
      platform: document.getElementById("iPlatform").value.trim(),
      followers: Number(document.getElementById("iFollowers").value || 0),
      engagement: Number(document.getElementById("iEngagement").value || 0),
      views: Number(document.getElementById("iViews").value || 0),
    };

    infs = upsertInfluencer(infs, inf);
    write(INFS_KEY, infs);

    infMsg.textContent = "Profil enregistré ✅";
    infMsg.style.color = "#bbf7d0";
    renderInfluencers(infs, document.getElementById("searchInf").value);
  });

  // Actions (delete user/profile, fill)
  document.body.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const action = btn.dataset.action;
    const username = btn.dataset.username;
    if (!action || !username) return;

    if (action === "delUser") {
      const ok = confirm(`Supprimer le compte "${username}" ?`);
      if (!ok) return;

      users = read(USERS_KEY, []);
      infs  = read(INFS_KEY, []);

      // empêcher de supprimer son propre admin connecté
      const me = getCurrentUser();
      if (me?.username === username) {
        alert("Tu ne peux pas supprimer ton propre compte.");
        return;
      }

      users = users.filter(u => u.username !== username);
      infs  = infs.filter(i => i.username !== username);

      write(USERS_KEY, users);
      write(INFS_KEY, infs);

      renderUsers(users, document.getElementById("searchUsers").value);
      renderInfluencers(infs, document.getElementById("searchInf").value);
    }

    if (action === "delProfile") {
      const ok = confirm(`Supprimer le profil "${username}" ?`);
      if (!ok) return;

      infs = read(INFS_KEY, []);
      infs = infs.filter(i => i.username !== username);
      write(INFS_KEY, infs);
      renderInfluencers(infs, document.getElementById("searchInf").value);
    }

    if (action === "fillProfile") {
      infs = read(INFS_KEY, []);
      const inf = infs.find(i => i.username === username);
      if (!inf) return;

      document.getElementById("iUsername").value = inf.username;
      document.getElementById("iName").value = inf.name ?? "";
      document.getElementById("iPlatform").value = inf.platform ?? "";
      document.getElementById("iFollowers").value = inf.followers ?? 0;
      document.getElementById("iEngagement").value = inf.engagement ?? 0;
      document.getElementById("iViews").value = inf.views ?? 0;

      // aller sur l’onglet profils
      document.querySelector('[data-tab="profiles"]').click();
    }
  });

  // Reset DB (clear localStorage DB)
  document.getElementById("resetAll").addEventListener("click", () => {
    const ok = confirm("Reset DB : supprimer users/influencers de localStorage ?");
    if (!ok) return;
    localStorage.removeItem(USERS_KEY);
    localStorage.removeItem(INFS_KEY);
    users = [];
    infs = [];
    renderUsers(users);
    renderInfluencers(infs);
    alert("DB reset ✅ (admin reste disponible via users.json)");
  });
});
// ---------- ANALYTICS (Chart.js) ----------
let followersChart, engagementChart, viewsChart;

function getInfluencersDB() {
  const raw = localStorage.getItem("influencers_db_v1");
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}

function fillAnalyticsSelect(infs) {
  const sel = document.getElementById("analyticsSelect");
  if (!sel) return;

  sel.innerHTML = `<option value="__all__">Tous (global)</option>` +
    infs.map(i => `<option value="${i.username}">${i.username}</option>`).join("");
}

function buildTop(infs, key, topN=8) {
  // tri desc par key
  const sorted = [...infs].sort((a,b) => Number(b[key]||0) - Number(a[key]||0));
  const top = sorted.slice(0, topN);
  return {
    labels: top.map(x => x.username),
    values: top.map(x => Number(x[key] || 0))
  };
}

function buildSingle(inf, key) {
  return {
    labels: [inf.username],
    values: [Number(inf[key] || 0)]
  };
}

function destroyCharts() {
  if (followersChart) followersChart.destroy();
  if (engagementChart) engagementChart.destroy();
  if (viewsChart) viewsChart.destroy();
  followersChart = engagementChart = viewsChart = null;
}

function renderCharts(modeUsername="__all__") {
  const infs = getInfluencersDB();

  const selected = modeUsername !== "__all__"
    ? infs.find(i => i.username === modeUsername)
    : null;

  const dataFollowers = selected ? buildSingle(selected, "followers") : buildTop(infs, "followers");
  const dataEng       = selected ? buildSingle(selected, "engagement") : buildTop(infs, "engagement");
  const dataViews     = selected ? buildSingle(selected, "views") : buildTop(infs, "views");

  destroyCharts();

  const cF = document.getElementById("chartFollowers");
  const cE = document.getElementById("chartEngagement");
  const cV = document.getElementById("chartViews");
  if (!cF || !cE || !cV) return;

  // IMPORTANT: obtenir le context 2D pour gradients
  const ctxF = cF.getContext("2d");
  const ctxE = cE.getContext("2d");
  const ctxV = cV.getContext("2d");

  // Hauteur fixe pour un rendu premium
  cF.parentElement.style.height = "280px";
  cE.parentElement.style.height = "280px";
  cV.parentElement.style.height = "280px";

  // Followers: bar arrondies + gradient
  followersChart = new Chart(ctxF, {
    type: "bar",
    data: {
      labels: dataFollowers.labels,
      datasets: [{
        label: "Followers",
        data: dataFollowers.values,
        backgroundColor: makeGradient(ctxF, "rgba(14,165,233,0.95)", "rgba(124,58,237,0.55)"),
        borderColor: "rgba(255,255,255,0.18)",
        borderWidth: 1,
        borderRadius: 12,
        borderSkipped: false
      }]
    },
    options: modernOptions()
  });

  // Engagement: couleurs par barre (palette) + gradient
  const engPal = palette(dataEng.labels.length);
  engagementChart = new Chart(ctxE, {
    type: "bar",
    data: {
      labels: dataEng.labels,
      datasets: [{
        label: "Engagement (%)",
        data: dataEng.values,
        backgroundColor: dataEng.labels.map((_, i) => makeGradient(ctxE, engPal[i][0], engPal[i][1])),
        borderColor: "rgba(255,255,255,0.18)",
        borderWidth: 1,
        borderRadius: 12,
        borderSkipped: false
      }]
    },
    options: modernOptions()
  });

  // Views: line chart + area gradient (plus "analytics")
  viewsChart = new Chart(ctxV, {
    type: "line",
    data: {
      labels: dataViews.labels,
      datasets: [{
        label: "Vues",
        data: dataViews.values,
        fill: true,
        tension: 0.35,
        pointRadius: 4,
        pointHoverRadius: 6,
        borderWidth: 2,
        borderColor: "rgba(34,197,94,0.95)",
        backgroundColor: makeGradient(ctxV, "rgba(34,197,94,0.30)", "rgba(2,6,23,0.02)")
      }]
    },
    options: modernOptions()
  });
}

function makeGradient(ctx, c1, c2) {
  const g = ctx.createLinearGradient(0, 0, 0, 260);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  return g;
}

function palette(n) {
  const p = [
    ["rgba(14,165,233,0.95)", "rgba(124,58,237,0.55)"],  // blue -> purple
    ["rgba(34,197,94,0.95)",  "rgba(14,165,233,0.55)"],  // green -> blue
    ["rgba(244,63,94,0.95)",  "rgba(249,115,22,0.55)"],  // pink -> orange
    ["rgba(168,85,247,0.95)", "rgba(59,130,246,0.55)"],  // violet -> blue
    ["rgba(250,204,21,0.95)", "rgba(34,197,94,0.55)"],   // yellow -> green
    ["rgba(99,102,241,0.95)", "rgba(236,72,153,0.55)"]   // indigo -> pink
  ];
  const out = [];
  for (let i = 0; i < n; i++) out.push(p[i % p.length]);
  return out;
}

function modernOptions() {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "rgba(2,6,23,0.92)",
        titleColor: "#e5e7eb",
        bodyColor: "#cbd5e1",
        borderColor: "rgba(148,163,184,0.25)",
        borderWidth: 1,
        padding: 12,
        displayColors: false
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: "rgba(148,163,184,0.9)" }
      },
      y: {
        beginAtZero: true,
        grid: { color: "rgba(148,163,184,0.10)" },
        ticks: { color: "rgba(148,163,184,0.9)" }
      }
    }
  };
}


function initAnalytics() {
  const infs = getInfluencersDB();
  fillAnalyticsSelect(infs);
  renderCharts("__all__");

  const sel = document.getElementById("analyticsSelect");
  if (!sel) return;
  sel.addEventListener("change", () => {
    renderCharts(sel.value);
  });
}

// Appeler initAnalytics au chargement (à la fin du DOMContentLoaded)
document.addEventListener("DOMContentLoaded", () => {
  // petit délai pour être sûr que le DOM charts existe
  setTimeout(initAnalytics, 0);
});
