const USERS_KEY = "users_db_v1";

async function loadUsers() {
  // 1) essayer localStorage (DB admin)
  const local = localStorage.getItem(USERS_KEY);
  if (local) {
    try {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }

  // 2) fallback users.json
  const res = await fetch("./assets/data/users.json");
  if (!res.ok) throw new Error("users.json introuvable");
  const data = await res.json();
  return Array.isArray(data) ? data : (data.users || []);
}


function setSession(user) {
  localStorage.setItem("currentUser", JSON.stringify({
    username: user.username,
    role: user.role
  }));
}

function getCurrentUser() {
  const u = localStorage.getItem("currentUser");
  return u ? JSON.parse(u) : null;
}

function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".login-form");
  if (!form) return;

  // si déjà connecté → redirection selon rôle
  const current = getCurrentUser();
  if (current) {
    redirectByRole(current.role);
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const error = document.getElementById("error");

    try {
      const users = await loadUsers();
      const user = users.find(
        u => u.username === username && u.password === password
      );

      if (!user) {
        error.textContent = "Identifiants incorrects";
        error.style.display = "block";
        return;
      }

      setSession(user);
      redirectByRole(user.role);

    } catch (err) {
      console.error(err);
      error.textContent = "Erreur serveur";
      error.style.display = "block";
    }
  });
});

function redirectByRole(role) {
  if (role === "admin") {
    window.location.href = "dashboard.html";
  } else if (role === "influenceur") {
    window.location.href = "influencer.html";
  } else {
    alert("Rôle inconnu");
  }
}

// exposer
window.getCurrentUser = getCurrentUser;
window.logout = logout;
