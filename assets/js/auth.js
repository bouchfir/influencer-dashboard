/**
 * auth.js - API Authentication Module
 * Handles login, registration, logout, and session management.
 */
(function (window) {
    'use strict';

    // Configuration
    const API_URL = 'http://127.0.0.1:8000/api/auth';
    const USERS_API = 'http://127.0.0.1:8000/api/users';

    /**
     * Authenticate user with username and password.
     * @param {string} username 
     * @param {string} password 
     * @returns {Promise<Object>} Result object { success, redirect?, message? }
     */
    async function login(username, password) {
        try {
            const res = await fetch(`${API_URL}/login/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await res.json();

            if (res.ok) {
                // Store tokens
                localStorage.setItem('accessToken', data.access);
                localStorage.setItem('refreshToken', data.refresh);

                // Update DataManager token if available
                if (window.DataManager) {
                    window.DataManager.token = data.access;
                }

                // Fetch User Details to determine Role and Redirect
                const userRes = await fetch(`${USERS_API}/me/`, {
                    headers: { 'Authorization': `Bearer ${data.access}` }
                });

                if (userRes.ok) {
                    const user = await userRes.json();
                    localStorage.setItem('currentUser', JSON.stringify(user));

                    const redirect = user.role === 'admin' ? 'dashboard.html' : 'profils.html';
                    return { success: true, redirect };
                }
            }
            return { success: false, message: data.detail || 'Invalid credentials' };
        } catch (e) {
            console.error('[Auth] Login error:', e);
            return { success: false, message: 'Server error' };
        }
    }

    /**
     * Register a new user.
     * @param {Object} data - User registration data
     * @returns {Promise<Object>} Result object
     */
    async function register(data) {
        try {
            const res = await fetch(`${API_URL}/register/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const result = await res.json();

            if (res.ok) {
                // Auto-login after successful registration
                return await login(data.username, data.password);
            }

            // Format error messages from backend
            let msg = 'Registration failed';
            if (result.username) msg = `Username: ${result.username[0]}`;
            if (result.email) msg = `Email: ${result.email[0]}`;

            return { success: false, message: msg };
        } catch (e) {
            console.error('[Auth] Register error:', e);
            return { success: false, message: 'Server error' };
        }
    }

    /**
     * Check authentication status and redirect if necessary.
     * @returns {Object|null} Current user object or null
     */
    function checkAuth() {
        const userStr = localStorage.getItem('currentUser');
        const token = localStorage.getItem('accessToken');

        // Allow public pages
        const path = window.location.pathname;
        const file = path.split('/').pop();
        const publicPages = ['index.html', 'register.html', ''];

        if (!userStr || !token) {
            // Check if current page is NOT public
            if (!publicPages.includes(file) && !path.endsWith('/')) {
                window.location.href = 'index.html';
            }
            return null;
        }
        return JSON.parse(userStr);
    }

    /**
     * Clear session and redirect to login.
     */
    function logout() {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = 'index.html';
    }

    // Export Authentication API
    window.Auth = {
        login,
        register,
        checkAuth,
        logout,
        getCurrentUser: checkAuth
    };

    /**
     * Bind UI events for Login and Register forms.
     */
    function initAuthPages() {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');

        if (loginForm) {
            loginForm.addEventListener('submit', async function (e) {
                e.preventDefault();
                const u = document.getElementById('username')?.value;
                const p = document.getElementById('password')?.value;
                const btn = loginForm.querySelector('button');
                const errorDiv = document.getElementById('errorMsg');

                if (btn) btn.innerText = 'Log in...';
                if (errorDiv) errorDiv.classList.add('hidden');

                const result = await login(u, p);

                if (result.success) {
                    if (window.UI) UI.showToast('Login successful!', 'success');
                    setTimeout(() => window.location.href = result.redirect, 500);
                } else {
                    if (btn) btn.innerText = 'Sign In';
                    if (window.UI) UI.showToast(result.message, 'error');
                    if (errorDiv) {
                        errorDiv.innerText = result.message;
                        errorDiv.classList.remove('hidden');
                    }
                }
            });
        }

        if (registerForm) {
            registerForm.addEventListener('submit', async function (e) {
                e.preventDefault();

                // Construct payload
                const payload = {
                    username: document.getElementById('username').value,
                    email: document.getElementById('email').value,
                    password: document.getElementById('password').value,
                    niche: document.getElementById('niche')?.value,
                    platformLink: document.getElementById('platformLink')?.value,
                    followers: 0,
                    engagement: 0,
                    role: 'influenceur'
                };

                // Handle optional number inputs safely
                const followersInput = document.getElementById('followers');
                if (followersInput && followersInput.value) {
                    payload.followers = parseInt(followersInput.value);
                }

                const engagementInput = document.getElementById('engagement');
                if (engagementInput && engagementInput.value) {
                    payload.engagement = parseFloat(engagementInput.value);
                }

                const btn = registerForm.querySelector('button');
                if (btn) btn.innerText = 'Registering...';

                const result = await register(payload);

                if (result.success) {
                    if (window.UI) UI.showToast('Account created!', 'success');
                    setTimeout(() => window.location.href = result.redirect, 500);
                } else {
                    if (btn) btn.innerText = 'Create Account';
                    if (window.UI) UI.showToast(result.message, 'error');
                }
            });
        }

        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', logout);
        }
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAuthPages);
    } else {
        initAuthPages();
    }

})(window);
