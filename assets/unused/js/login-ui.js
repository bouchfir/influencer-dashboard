document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".toggle");
  const password = document.getElementById("password");
  if (!toggle || !password) return;

  toggle.addEventListener("click", () => {
    const isHidden = password.type === "password";
    password.type = isHidden ? "text" : "password";
    toggle.textContent = isHidden ? "🙈" : "👁️";
  });
});
