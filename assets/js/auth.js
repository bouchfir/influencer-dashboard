// auth.js - Compatible with file:// protocol (No Modules)

(function (window) {

    // Dependencies
    // DataManager is expected to be loaded before this file from data.js

    function checkAuth() {
        try {
            const userStr = localStorage.getItem('currentUser');
            if (!userStr) {
                const path = window.location.pathname;
                const file = path.split('/').pop();
                // If not on login or register page, redirect
                if (!path.includes('index.html') && !path.includes('register.html') && file !== '' && file !== 'register.html') {
                    console.log('No user found, redirecting to login');
                    window.location.href = 'index.html';
                }
                return null;
            }
            return JSON.parse(userStr);
        } catch (e) {
            console.error('Auth Check Error:', e);
            return null;
        }
    }

    function login(username, password) {
        if (!username || !password) return { success: false, message: 'Missing fields' };

        const u = username.trim();
        const p = password.trim();

        // Admin hardcoded check
        if (u === 'admin' && p === 'admin') {
            const user = { username: 'admin', role: 'admin', name: 'Administrator' };
            localStorage.setItem('currentUser', JSON.stringify(user));
            return { success: true, redirect: 'dashboard.html' };
        }

        // Check against DataManager users
        if (window.DataManager) {
            const users = window.DataManager.getAll('users');
            const user = users.find(user => user.username === u && user.password === p);
            if (user) {
                // Remove password before session storage
                const sessionUser = { ...user };
                delete sessionUser.password;
                localStorage.setItem('currentUser', JSON.stringify(sessionUser));

                // Redirect based on role
                const redirect = user.role === 'admin' ? 'dashboard.html' : 'profils.html';
                return { success: true, redirect: redirect };
            }
        }

        return { success: false, message: 'Identifiants incorrects' };
    }

    function register(data) {
        if (!window.DataManager) {
            return { success: false, message: 'System Error: DataManager not loaded' };
        }

        const users = window.DataManager.getAll('users');
        if (users.some(u => u.username === data.username)) {
            return { success: false, message: 'Username already taken' };
        }

        // Create User Entry
        const newUser = {
            id: Date.now(),
            username: data.username,
            email: data.email,
            password: data.password, // In a real app, hash this!
            role: 'influenceur',
            platformLink: data.platformLink,
            niche: data.niche
        };

        window.DataManager.create('users', newUser);

        // Also create an Influencer Profile entry for stats
        const newProfile = {
            id: Date.now() + 1,
            userId: newUser.id,
            name: data.username,
            platform: data.platformLink.includes('instagram') ? 'Instagram' : 'Other',
            followers: 0,
            engagement: 0,
            niche: data.niche
        };
        window.DataManager.create('influencers', newProfile);

        // Auto login
        delete newUser.password;
        localStorage.setItem('currentUser', JSON.stringify(newUser));

        return { success: true, redirect: 'profils.html' };
    }

    function logout() {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }

    // Expose to window
    window.Auth = {
        checkAuth,
        login,
        register,
        logout
    };

    // Auto-init for Login & Register Pages
    function initAuthPages() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');

        if (loginForm) {
            loginForm.addEventListener('submit', function (e) {
                e.preventDefault();
                const uInput = document.getElementById('username');
                const pInput = document.getElementById('password');
                const errorDiv = document.getElementById('errorMsg');

                if (errorDiv) errorDiv.classList.add('hidden');

                const result = login(uInput.value, pInput.value);

                if (result.success) {
                    const btn = loginForm.querySelector('button');
                    if (btn) btn.innerText = 'Connexion...';
                    setTimeout(function () { window.location.href = result.redirect; }, 500);
                } else {
                    if (errorDiv) {
                        errorDiv.innerText = result.message;
                        errorDiv.classList.remove('hidden');
                    } else { alert(result.message); }
                }
            });
        }

        if (registerForm) {
            registerForm.addEventListener('submit', function (e) {
                e.preventDefault();
                const data = {
                    username: document.getElementById('username').value,
                    email: document.getElementById('email').value,
                    platformLink: document.getElementById('platformLink').value,
                    niche: document.getElementById('niche').value,
                    password: document.getElementById('password').value
                };

                const errorDiv = document.getElementById('errorMsg');
                if (errorDiv) errorDiv.classList.add('hidden');

                const result = register(data);

                if (result.success) {
                    const btn = registerForm.querySelector('button');
                    if (btn) btn.innerText = 'Creating Account...';
                    setTimeout(function () { window.location.href = result.redirect; }, 800);
                } else {
                    if (errorDiv) {
                        errorDiv.innerText = result.message;
                        errorDiv.classList.remove('hidden');
                    } else { alert(result.message); }
                }
            });
        }

        // Logout buttons
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function (e) {
                e.preventDefault();
                logout();
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAuthPages);
    } else {
        initAuthPages();
    }

})(window);
