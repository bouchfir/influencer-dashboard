/**
 * profile.js - Profile Page Module
 * Handles profile display, editing, and charts.
 */
(function (window) {
    'use strict';

    // Dependencies
    const Auth = window.Auth;
    const DataManager = window.DataManager;

    /**
     * Initialize Profile Page
     */
    function initProfile() {
        // 1. Get Logged User
        const user = Auth.checkAuth();
        if (!user) return; // checkAuth redirects if null

        // 2. Render User Info
        renderUserInfo(user);

        // 3. Load Extended Profile Data
        authDataSync(user);

        // 4. Render Charts (Simulated Data)
        renderCharts();

        // 5. Setup Edit Modal
        setupEditModal(user);
    }

    /**
     * Render basic user information.
     * @param {Object} user 
     */
    function renderUserInfo(user) {
        document.getElementById('welcomeUser').innerText = `Hello, ${user.username}`;
        document.getElementById('pName').innerText = user.username;
        document.getElementById('pNiche').innerText = user.niche || 'General';

        const platformLink = document.getElementById('pPlatform');
        platformLink.href = user.platformLink || '#';
        platformLink.innerHTML = `<i class="fas fa-link mr-2"></i> ${user.platformLink ? new URL(user.platformLink).hostname : 'No Link'}`;

        const avatar = document.getElementById('avatar');
        // Check for custom avatar in user object, else fallback to ui-avatars
        if (user.avatar) {
            avatar.src = user.avatar;
        } else {
            avatar.src = `https://ui-avatars.com/api/?name=${user.username}&background=6366f1&color=fff&size=128`;
        }
    }

    /**
     * Setup the profile edit modal logic.
     * @param {Object} user 
     */
    function setupEditModal(user) {
        const modal = document.getElementById('editModal');
        const btn = document.getElementById('editProfileBtn');
        const cancel = document.getElementById('cancelEdit');
        const form = document.getElementById('editForm');
        const avatarInput = document.getElementById('avatarInput');
        const preview = document.getElementById('previewAvatar');

        if (!modal || !btn) return;

        // Open Modal
        btn.addEventListener('click', () => {
            document.getElementById('editUsername').value = user.username;
            document.getElementById('editNiche').value = user.niche || 'Fashion';
            document.getElementById('editPlatform').value = user.platformLink || '';

            // Preview current
            preview.src = user.avatar || `https://ui-avatars.com/api/?name=${user.username}&background=6366f1&color=fff&size=128`;

            modal.classList.remove('hidden');
        });

        // Close Modal
        cancel.addEventListener('click', () => modal.classList.add('hidden'));

        // Handle Avatar Preview
        avatarInput.addEventListener('change', function () {
            if (this.files && this.files[0]) {
                const reader = new FileReader();
                reader.onload = function (e) {
                    preview.src = e.target.result;
                };
                reader.readAsDataURL(this.files[0]);
            }
        });

        // Save
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Collect Data
            const updates = {
                niche: document.getElementById('editNiche').value,
                platformLink: document.getElementById('editPlatform').value
            };

            // Process Avatar
            if (avatarInput.files && avatarInput.files[0]) {
                updates.avatar = await toBase64(avatarInput.files[0]);
            }

            // Update Local Session
            const currentUser = { ...user, ...updates };
            localStorage.setItem('currentUser', JSON.stringify(currentUser));

            // Sync Update with API
            try {
                const allInfs = await DataManager.getAll('influencers');
                const profile = allInfs.find(i => i.user === user.id || i.username === user.username);

                if (profile) {
                    await DataManager.update('influencers', profile.id, {
                        niche: updates.niche,
                        platform_link: updates.platformLink
                    });
                }
            } catch (e) {
                console.error("Failed to update influencer profile", e);
            }

            // Update UI
            renderUserInfo(currentUser);
            modal.classList.add('hidden');

            // Update local reference object
            user.niche = updates.niche;
            user.platformLink = updates.platformLink;
            if (updates.avatar) user.avatar = updates.avatar;
        });
    }

    /**
     * Convert file to Base64.
     * @param {File} file 
     * @returns {Promise<string>}
     */
    function toBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    }

    /**
     * Get platform name from URL.
     * @param {string} url 
     * @returns {string} Platform name
     */
    function getPlatformName(url) {
        if (!url) return 'Other';
        if (url.includes('instagram')) return 'Instagram';
        if (url.includes('youtube')) return 'YouTube';
        if (url.includes('tiktok')) return 'TikTok';
        if (url.includes('twitter') || url.includes('x.com')) return 'X';
        return 'Other';
    }

    /**
     * Synchronize and display extended profile data.
     * @param {Object} user 
     */
    async function authDataSync(user) {
        await DataManager.init();
        let profile = null;
        try {
            const influencers = await DataManager.getAll('influencers');
            profile = influencers.find(i => i.user === user.id || i.username === user.username);
        } catch (e) {
            console.warn("Could not fetch profile stats");
        }

        if (profile) {
            if (window.UI && window.UI.animateCount) {
                UI.animateCount('pFollowers', profile.followers || 0);
                UI.animateCount('pEngagement', (profile.engagement || 0) + '%');
            } else {
                const pFollowers = document.getElementById('pFollowers');
                const pEngagement = document.getElementById('pEngagement');
                if (pFollowers) pFollowers.innerText = (profile.followers || 0).toLocaleString();
                if (pEngagement) pEngagement.innerText = (profile.engagement || 0) + '%';
            }
        }
    }

    /**
     * Render Charts (Simulated Data).
     */
    function renderCharts() {
        const commonOptions = {
            responsive: true,
            plugins: { legend: { labels: { color: '#9ca3af' } } },
            scales: {
                y: { grid: { color: '#374151' }, ticks: { color: '#9ca3af' } },
                x: { grid: { color: '#374151' }, ticks: { color: '#9ca3af' } }
            }
        };

        const chartGrowthEl = document.getElementById('chartGrowth');
        const chartEngagementEl = document.getElementById('chartEngagement');
        const chartPlatformsEl = document.getElementById('chartPlatforms');

        if (chartGrowthEl) {
            new Chart(chartGrowthEl, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Followers',
                        data: [100, 250, 400, 450, 800, 1200],
                        borderColor: '#6366f1',
                        backgroundColor: 'rgba(99, 102, 241, 0.1)',
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: commonOptions
            });
        }

        if (chartEngagementEl) {
            new Chart(chartEngagementEl, {
                type: 'bar',
                data: {
                    labels: ['Post 1', 'Post 2', 'Post 3', 'Post 4', 'Post 5'],
                    datasets: [{
                        label: 'Likes & Comments',
                        data: [45, 120, 80, 200, 150],
                        backgroundColor: '#ec4899',
                        borderRadius: 4
                    }]
                },
                options: commonOptions
            });
        }

        if (chartPlatformsEl) {
            new Chart(chartPlatformsEl, {
                type: 'doughnut',
                data: {
                    labels: ['Instagram', 'TikTok', 'YouTube'],
                    datasets: [{
                        data: [70, 20, 10],
                        backgroundColor: ['#e1306c', '#000000', '#ff0000'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { labels: { color: '#9ca3af' } } }
                }
            });
        }
    }

    // Init Logic
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initProfile);
    } else {
        initProfile();
    }

})(window);
