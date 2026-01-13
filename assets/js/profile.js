// profile.js - No Module IIFE
(function (window) {

    const Auth = window.Auth;
    const DataManager = window.DataManager;

    function initProfile() {
        // 1. Get Logged User
        const user = Auth.checkAuth();
        if (!user) return; // checkAuth redirects if null

        if (user.role !== 'influenceur') {
            // If admin tries to access, maybe allow or redirect? Request said redirect rules in login, but if direct access?
            // Let's assume admins can stick to dashboard.html
            // window.location.href = 'dashboard.html';
        }

        document.getElementById('welcomeUser').innerText = `Hello, ${user.username}`;
        document.getElementById('pName').innerText = user.username;
        document.getElementById('pNiche').innerText = user.niche || 'General';

        const platformLink = document.getElementById('pPlatform');
        platformLink.href = user.platformLink || '#';
        platformLink.innerHTML = `<i class="fas fa-link mr-2"></i> ${user.platformLink ? new URL(user.platformLink).hostname : 'No Link'}`;

        const avatar = document.getElementById('avatar');
        avatar.src = `https://ui-avatars.com/api/?name=${user.username}&background=6366f1&color=fff&size=128`;

        // 2. Load Extended Profile Data (Followers/Stats) from 'influencers' table if available
        // We match by userId if we linked them, or just use username matching for simplicity in this demo
        // In data.js/auth.js we created an influencer entry with same name.
        authDataSync(user);

        // 3. Render Charts (Simulated Data)
        renderCharts();
    }

    async function authDataSync(user) {
        await DataManager.init();
        const influencers = DataManager.getAll('influencers');

        // Find profile entry
        // NOTE: In auth.js register() we created an entry with userId.
        // But if we logged in as 'admin' (users.json id=1) there might not be a profile.
        // We'll search by userId or Name
        let profile = influencers.find(i => i.userId === user.id || i.name === user.username);

        if (profile) {
            document.getElementById('pFollowers').innerText = (profile.followers || 0).toLocaleString();
            document.getElementById('pEngagement').innerText = (profile.engagement || 0) + '%';
        }
    }

    function renderCharts() {
        const commonOptions = {
            responsive: true,
            plugins: { legend: { labels: { color: '#9ca3af' } } },
            scales: {
                y: { grid: { color: '#374151' }, ticks: { color: '#9ca3af' } },
                x: { grid: { color: '#374151' }, ticks: { color: '#9ca3af' } }
            }
        };

        // Line Chart: User Growth
        new Chart(document.getElementById('chartGrowth'), {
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

        // Bar Chart: Engagement
        new Chart(document.getElementById('chartEngagement'), {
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

        // Pie Chart: Platforms
        const ctxPie = document.getElementById('chartPlatforms');
        if (ctxPie) {
            new Chart(ctxPie, {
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

    // Init
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initProfile);
    } else {
        initProfile();
    }

})(window);
