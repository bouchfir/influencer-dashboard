const STORAGE_KEY = "influencers_db_v1";

async function loadInfluencersFromJson() {
  const res = await fetch("./assets/data/influencers.json");
  if (!res.ok) throw new Error("influencers.json introuvable");
  const data = await res.json();
  return Array.isArray(data) ? data : (data.influencers || []);
}

function readDB() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : null;
}

function writeDB(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function fmtNum(n) {
  const x = Number(n ?? 0);
  if (!Number.isFinite(x)) return "0";
  return x.toLocaleString("fr-FR");
}

function avg(nums) {
  const arr = nums.filter(n => Number.isFinite(Number(n)));
  if (!arr.length) return 0;
  return arr.reduce((a,b)=>a+Number(b),0)/arr.length;
}

function calcInsights(inf) {
  const followers = Number(inf.followers ?? 0);
  const eng = Number(inf.engagement ?? 0);
  const views = Number(inf.views ?? 0);

  const res = [];

  if (followers >= 200000) res.push("Très grande audience : idéal pour campagnes nationales.");
  else if (followers >= 50000) res.push("Audience solide : bon rapport coût / portée.");
  else res.push("Audience niche : intéressant pour ciblage précis.");

  if (eng >= 6) res.push("Engagement excellent : forte communauté active.");
  else if (eng >= 3) res.push("Engagement correct : performances stables.");
  else res.push("Engagement faible : tester des formats plus interactifs (stories, lives).");

  if (views > 0) {
    const ratio = followers > 0 ? (views / followers) : 0;
    if (ratio >= 2) res.push("Bonne viralité : vues bien au-dessus des followers.");
    else res.push("Vues cohérentes avec la taille de l’audience.");
  } else {
    res.push("Aucune donnée de vues : ajoute 'views' pour un suivi plus fin.");
  }

  return res;
}

function updateSummary(list) {
  document.getElementById("statCount").textContent = fmtNum(list.length);

  const totalFollowers = list.reduce((s,i)=> s + Number(i.followers ?? 0), 0);
  document.getElementById("statFollowers").textContent = fmtNum(totalFollowers);

  const avgEng = avg(list.map(i => Number(i.engagement ?? 0)));
  document.getElementById("statAvgEng").textContent = `${avgEng.toFixed(1)}%`;
}

function rowHTML(inf) {
  const u = inf.username ?? "";
  const n = inf.name ?? "";
  const p = inf.platform ?? "";
  const f = fmtNum(inf.followers ?? 0);
  const e = Number(inf.engagement ?? 0);

  return `
    <tr>
      <td><strong>${u}</strong></td>
      <td>${n || `<span class="muted">-</span>`}</td>
      <td>${p || `<span class="muted">-</span>`}</td>
      <td>${f}</td>
      <td>${Number.isFinite(e) ? e.toFixed(1) + "%" : "0.0%"}</td>
      <td>
        <div class="actions">
          <button class="small" data-action="view" data-username="${u}">Analyse</button>
          <button class="small danger" data-action="delete" data-username="${u}">Supprimer</button>
        </div>
      </td>
    </tr>
  `;
}

function renderTable(list, query="") {
  const q = query.trim().toLowerCase();
  const filtered = !q ? list : list.filter(i => {
    return String(i.username ?? "").toLowerCase().includes(q)
      || String(i.name ?? "").toLowerCase().includes(q)
      || String(i.platform ?? "").toLowerCase().includes(q);
  });

  const tbody = document.getElementById("tbody");
  tbody.innerHTML = filtered.map(rowHTML).join("");

  updateSummary(list);
}

function openModal(inf) {
  document.getElementById("mTitle").textContent =
    `Analyse • ${inf.username}${inf.name ? " (" + inf.name + ")" : ""}`;

  document.getElementById("mFollowers").textContent = fmtNum(inf.followers ?? 0);
  document.getElementById("mEngagement").textContent = `${Number(inf.engagement ?? 0).toFixed(1)}%`;
  document.getElementById("mViews").textContent = fmtNum(inf.views ?? 0);

  const ul = document.getElementById("mInsights");
  ul.innerHTML = calcInsights(inf).map(x => `<li>${x}</li>`).join("");

  document.getElementById("modal").classList.add("show");
}

function closeModal() {
  document.getElementById("modal").classList.remove("show");
}

document.addEventListener("DOMContentLoaded", async () => {
  // Init DB
  let list = readDB();
  if (!list) {
    list = await loadInfluencersFromJson();
    writeDB(list);
  }

  // Render initial
  renderTable(list);

  // Search
  const searchInput = document.getElementById("searchInput");
  searchInput.addEventListener("input", () => {
    list = readDB() || [];
    renderTable(list, searchInput.value);
  });

  // Add
  const form = document.getElementById("addForm");
  const msg = document.getElementById("formMsg");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const username = document.getElementById("fUsername").value.trim();
    const name = document.getElementById("fName").value.trim();
    const platform = document.getElementById("fPlatform").value.trim();
    const followers = Number(document.getElementById("fFollowers").value || 0);
    const engagement = Number(document.getElementById("fEngagement").value || 0);
    const views = Number(document.getElementById("fViews").value || 0);

    if (!username) {
      msg.textContent = "Username obligatoire.";
      msg.style.color = "#fecaca";
      return;
    }

    list = readDB() || [];
    if (list.some(i => String(i.username).toLowerCase() === username.toLowerCase())) {
      msg.textContent = "Username existe déjà.";
      msg.style.color = "#fecaca";
      return;
    }

    list.push({ username, name, platform, followers, engagement, views });
    writeDB(list);

    form.reset();
    msg.textContent = "Influenceur ajouté ✅";
    msg.style.color = "#bbf7d0";

    renderTable(list, document.getElementById("searchInput").value);
  });

  // Actions (view/delete)
  document.getElementById("tbody").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const action = btn.dataset.action;
    const username = btn.dataset.username;

    list = readDB() || [];
    const idx = list.findIndex(i => i.username === username);
    if (idx === -1) return;

    if (action === "view") {
      openModal(list[idx]);
    }

    if (action === "delete") {
      const ok = confirm(`Supprimer l'influenceur "${username}" ?`);
      if (!ok) return;
      list.splice(idx, 1);
      writeDB(list);
      renderTable(list, document.getElementById("searchInput").value);
    }
  });

  // Modal close
  document.getElementById("closeModal").addEventListener("click", closeModal);
  document.getElementById("modal").addEventListener("click", (e) => {
    if (e.target.id === "modal") closeModal();
  });

  // Reset DB from JSON
  document.getElementById("resetBtn").addEventListener("click", async () => {
    const ok = confirm("Réinitialiser la liste depuis influencers.json ? (perd les changements)");
    if (!ok) return;
    const fresh = await loadInfluencersFromJson();
    writeDB(fresh);
    list = fresh;
    renderTable(list, document.getElementById("searchInput").value);
  });
});
