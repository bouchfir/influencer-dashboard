/**
 * app.js - Main Application Logic
 * Orchestrates the application flow, routing, and CRUD operations.
 */
(function (window) {
    'use strict';


    const Auth = window.Auth;
    const DataManager = window.DataManager;
    const Views = window.Views;
    const ChartsManager = window.ChartsManager;
    const I18n = window.I18n;


    const SCHEMAS = {
        users: ['username', 'role'],
        influencers: ['name', 'platform_link', 'followers', 'niche'],
        publications: ['platform', 'type', 'date', 'engagement'],
        sponsors: ['name', 'sector', 'contact'],
        campaigns: ['name', 'brand', 'budget', 'status']
    };

    class App {
        /**
         * constructor() - Démarre l'application et vérifie si l'utilisateur est connecté
         */
        constructor() {
            this.user = Auth.checkAuth();
            this.currentView = 'dashboard';
            this.init();
        }

        /**
         * init() - Initialise les événements (clics, traduction, navigation)
         */
        async init() {
            I18n.updateDOM();
            await DataManager.init();

            // Setup Navigation
            document.querySelectorAll('[data-view]').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    const view = e.currentTarget.dataset.view;
                    this.navigate(view);
                });
            });

            // Setup Logout
            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', Auth.logout);
            }

            // Initial Render
            this.navigate('dashboard');
        }

        /**
         * Navigate to a specific view. mn lakher navigate() - Change de page (dashboard, utilisateurs, etc.)
         * @param {string} viewName - The name of the view to navigate to
         */
        async navigate(viewName) {
            this.currentView = viewName;

            // Update Sidebar Active State
            document.querySelectorAll('.nav-link').forEach(el => {
                const isActive = el.dataset.view === viewName;
                el.classList.toggle('bg-gray-800', isActive);
                el.classList.toggle('text-white', isActive);
                el.classList.toggle('text-gray-400', !isActive);
            });

            // Update Page Title
            const titleEl = document.getElementById('pageTitle');
            if (titleEl) {
                titleEl.innerText = I18n.t('nav.' + viewName);
            }

            const container = document.getElementById('main-content');
            container.innerHTML = '';

            if (viewName === 'dashboard') {
                await this.loadDashboard(container);
            } else if (SCHEMAS[viewName]) {
                await this.loadListView(viewName, container);
            }
        }

        /**
         * loadDashboard() - Affiche le tableau de bord avec graphiques
         * @param {HTMLElement} container 
         */
        async loadDashboard(container) {
            try {
                // Fetch influencers for dropdown
                const influencers = await DataManager.getAll('influencers');

                container.innerHTML = Views.dashboard(influencers);

                await this.updateKPIs();
                if (ChartsManager) ChartsManager.initCharts();

                // Filter Listener
                const filter = container.querySelector('select');
                if (filter && ChartsManager) {
                    filter.addEventListener('change', ChartsManager.updateCharts);
                }
            } catch (e) {
                console.error("[App] Dashboard Load Error", e);
            }
        }

        /**
         * loadListView() - Affiche une liste (ex: liste d'influenceurs)
         * @param {string} viewName 
         * @param {HTMLElement} container 
         */
        async loadListView(viewName, container) {
            try {
                const data = await DataManager.getAll(viewName);
                container.innerHTML = Views.listView(viewName, data, SCHEMAS[viewName]);
            } catch (e) {
                console.error(`[App] Failed to load ${viewName}`, e);
                container.innerHTML = `<div class="p-8 text-center text-red-500">Failed to load content</div>`;
            }
        }

        /**
         * updateKPIs() - Met à jour les chiffres en haut du dashboard
         */
        async updateKPIs() {
            try {
                // Try fetching stats from simplified endpoint
                const stats = await DataManager.getStats();
                let users = 0, campaigns = 0, revenue = 0, publications = 0;

                if (stats && stats.total_influencers) {
                    users = stats.total_influencers;
                } else {
                    const userList = await DataManager.getAll('users');
                    users = userList.length;
                }

                // Fallback to manual calculation
                const campaignList = await DataManager.getAll('campaigns');
                const publicationList = await DataManager.getAll('publications');

                campaigns = campaignList.filter(c => c.status === 'Active').length;
                revenue = campaignList.reduce((acc, c) => acc + (c.budget ? parseFloat(c.budget) : 0), 0);
                publications = publicationList.length;

                // Animate numbers
                if (window.UI && window.UI.animateCount) {
                    UI.animateCount('kpi-users', users);
                    UI.animateCount('kpi-campaigns', campaigns);
                    UI.animateCount('kpi-revenue', '$' + revenue.toLocaleString());
                    UI.animateCount('kpi-publications', publications);
                } else {
                    document.getElementById('kpi-users').innerText = users;
                    document.getElementById('kpi-campaigns').innerText = campaigns;
                    document.getElementById('kpi-revenue').innerText = '$' + revenue.toLocaleString();
                    document.getElementById('kpi-publications').innerText = publications;
                }
            } catch (e) {
                console.error("[App] Error updating KPIs", e);
            }
        }

        /**
         * delete() - Supprime un élément
         * @param {string} entity 
         * @param {number|string} id 
         */
        async delete(entity, id) {
            if (confirm(I18n.t('common.delete') + '?')) {
                const success = await DataManager.delete(entity, id);
                if (success) {
                    if (window.UI) UI.showToast(`${entity} deleted successfully`, 'success');
                    this.navigate(entity);
                } else {
                    if (window.UI) UI.showToast(`Failed to delete ${entity}`, 'error');
                }
            }
        }

        /**
         * create() - Ouvre un formulaire pour ajouter un élément
         * @param {string} entity 
         */
        create(entity) {
            this.showForm(entity);
        }

        /**
         * CRUD: Edit entity.
         * @param {string} entity 
         * @param {number|string} id 
         */
        async edit(entity, id) {
            try {
                const item = await DataManager.getOne(entity, id);
                if (item) this.showForm(entity, item);
            } catch (e) {
                console.error("[App] Edit Error", e);
            }
        }

        /**
         * Export entity data to CSV.
         * @param {string} entity 
         */
        async exportCSV(entity) {
            const data = await DataManager.getAll(entity);
            if (data.length === 0) return alert('No data to export');

            const headers = Object.keys(data[0]).join(',');
            const rows = data.map(obj => Object.values(obj).join(','));
            const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");

            const link = document.createElement("a");
            link.setAttribute("href", encodeURI(csvContent));
            link.setAttribute("download", `${entity}_export.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }

        /**
         * Show details modal.
         * @param {string} entity 
         * @param {number|string} id 
         */
        async details(entity, id) {
            try {
                const item = await DataManager.getOne(entity, id);
                if (!item) return;

                const html = `
                    <div class="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 fade-in">
                        <div class="glass-panel text-white p-0 rounded-xl w-full max-w-2xl shadow-2xl relative overflow-hidden anim-scale-up" id="print-area">
                            <div class="p-8">
                                <div class="flex justify-between items-start mb-6 border-b border-gray-700 pb-4">
                                    <div>
                                        <h1 class="text-3xl font-bold text-white mb-2">${I18n.t('nav.' + entity)} Details</h1>
                                        <p class="text-gray-400">ID: #${item.id}</p>
                                    </div>
                                    <div class="bg-brand-600 text-white px-3 py-1 rounded text-sm font-mono">CONFIDENTIAL</div>
                                </div>
                                
                                <div class="grid grid-cols-2 gap-6">
                                    ${Object.entries(item).map(([key, value]) => `
                                        <div>
                                            <label class="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">${key}</label>
                                            <div class="text-lg text-white font-medium break-words">${value || '-'}</div>
                                        </div>
                                    `).join('')}
                                </div>

                                <div class="mt-8 pt-6 border-t border-gray-700 text-xs text-gray-500 flex justify-between">
                                    <span>Generated by InfluencerDB</span>
                                    <span>${new Date().toLocaleDateString()}</span>
                                </div>
                            </div>

                            <div class="bg-gray-900 px-8 py-4 flex justify-end gap-3 print:hidden">
                                <button onclick="window.app.closeModal()" class="px-4 py-2 text-gray-400 hover:text-white transition-colors">${I18n.t('common.cancel')}</button>
                                <button onclick="window.app.printDetails()" class="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium shadow-lg flex items-center gap-2">
                                     <i class="fas fa-file-pdf"></i> Save as PDF
                                </button>
                            </div>
                        </div>
                    </div>
                `;
                document.getElementById('modal-container').innerHTML = html;
            } catch (e) {
                console.error("[App] Details Error", e);
            }
        }

        /**
         * Print details modal content
         */
        printDetails() {
            const content = document.getElementById('print-area').innerHTML;
            const printWindow = window.open('', '', 'height=600,width=800');
            printWindow.document.write('<html><head><title>Details</title>');
            printWindow.document.write('<script src="https://cdn.tailwindcss.com"></script>');
            printWindow.document.write('</head><body class="p-10 bg-white text-black">');
            printWindow.document.write(content);
            printWindow.document.write('<style>.print\\:hidden { display: none !important; } * { color: black !important; background: white !important; border-color: #ddd !important; } </style>');
            printWindow.document.write('</body></html>');
            printWindow.document.close();
            // Allow time for styles to load
            setTimeout(() => {
                printWindow.print();
            }, 500);
        }

        /**
         * Close any open modal
         */
        closeModal() {
            document.getElementById('modal-container').innerHTML = '';
        }

        /**
         * Show Add/Edit Form Modal.
         * @param {string} entity 
         * @param {Object|null} item - Item to edit, or null for create
         */
        showForm(entity, item = null) {
            const fields = SCHEMAS[entity];
            if (!fields) return;

            const isEdit = !!item;

            const formHtml = `
                <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center fade-in">
                    <div class="glass-panel p-8 rounded-xl w-full max-w-md shadow-2xl relative anim-scale-up">
                        <h2 class="text-2xl font-bold text-white mb-6">${isEdit ? I18n.t('common.edit') : I18n.t('common.add')} ${I18n.t('nav.' + entity)}</h2>
                        <form id="crudForm" class="space-y-4">
                            ${fields.map(field => `
                                <div>
                                    <label class="block text-sm font-medium text-gray-400 mb-1 capitalize">${field}</label>
                                    <input name="${field}" value="${item ? item[field] || '' : ''}" 
                                           class="w-full px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-brand-500 focus:outline-none">
                                </div>
                            `).join('')}
                            <div class="flex justify-end gap-3 mt-8">
                                <button type="button" onclick="window.app.closeModal()" class="px-4 py-2 text-gray-400 hover:text-white transition-colors">${I18n.t('common.cancel')}</button>
                                <button type="submit" class="px-6 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-lg font-medium shadow-lg shadow-brand-600/20">${I18n.t('common.save')}</button>
                            </div>
                        </form>
                    </div>
                </div>
            `;

            const modalContainer = document.getElementById('modal-container');
            modalContainer.innerHTML = formHtml;

            document.getElementById('crudForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                const data = Object.fromEntries(formData.entries());

                // Type conversions
                if (data.budget) data.budget = Number(data.budget);
                if (data.followers) data.followers = Number(data.followers);

                try {
                    if (isEdit) {
                        await DataManager.update(entity, item.id, data);
                        if (window.UI) UI.showToast(`${entity} updated successfully`, 'success');
                    } else {
                        await DataManager.create(entity, data);
                        if (window.UI) UI.showToast(`${entity} created successfully`, 'success');
                    }
                    modalContainer.innerHTML = '';
                    this.navigate(entity);
                } catch (err) {
                    if (window.UI) UI.showToast('Operation Failed', 'error');
                }
            });
        }
    }

    // Initialize App
    window.app = new App();

})(window);
