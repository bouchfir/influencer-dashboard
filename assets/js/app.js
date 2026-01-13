// app.js - No Module
(function (window) {
    // Dependencies
    const Auth = window.Auth;
    const DataManager = window.DataManager;
    const Views = window.Views;
    const ChartsManager = window.ChartsManager;
    const I18n = window.I18n;

    // Schemas
    const SCHEMAS = {
        users: ['username', 'role'],
        influencers: ['name', 'platform', 'followers', 'niche'],
        publications: ['platform', 'type', 'date', 'engagement'],
        sponsors: ['name', 'sector', 'contact'],
        campaigns: ['name', 'brand', 'budget', 'status']
    };

    class App {
        constructor() {
            this.user = Auth.checkAuth();
            this.currentView = 'dashboard';
            this.init();
        }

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

            document.getElementById('logoutBtn')?.addEventListener('click', Auth.logout);

            // Initial Render
            this.navigate('dashboard');

            // Mobile Toggle
            document.getElementById('sidebarToggle')?.addEventListener('click', () => {
                document.getElementById('sidebar').classList.toggle('hidden');
            });
        }

        navigate(viewName) {
            this.currentView = viewName;

            // Update Sidebar Active State
            document.querySelectorAll('.nav-link').forEach(el => {
                if (el.dataset.view === viewName) {
                    el.classList.add('bg-gray-800', 'text-white');
                    el.classList.remove('text-gray-400');
                } else {
                    el.classList.remove('bg-gray-800', 'text-white');
                    el.classList.add('text-gray-400');
                }
            });

            // Update Title
            const titleEl = document.getElementById('pageTitle');
            if (titleEl) titleEl.innerText = I18n.t('nav.' + viewName);

            const container = document.getElementById('main-content');
            container.innerHTML = '';

            if (viewName === 'dashboard') {
                container.innerHTML = Views.dashboard();
                this.updateKPIs();
                ChartsManager.initCharts();

                // Filter Listener
                const filter = container.querySelector('select');
                if (filter) filter.addEventListener('change', ChartsManager.updateCharts);

            } else if (SCHEMAS[viewName]) {
                const data = DataManager.getAll(viewName);
                container.innerHTML = Views.listView(viewName, data, SCHEMAS[viewName]);
            }
        }

        updateKPIs() {
            document.getElementById('kpi-users').innerText = DataManager.getAll('users').length;
            document.getElementById('kpi-campaigns').innerText = DataManager.getAll('campaigns').filter(c => c.status === 'Active').length;
            document.getElementById('kpi-revenue').innerText = '$' + DataManager.getAll('campaigns').reduce((acc, c) => acc + (c.budget || 0), 0).toLocaleString();
            document.getElementById('kpi-publications').innerText = DataManager.getAll('publications').length;
        }

        // CRUD Actions
        delete(entity, id) {
            if (confirm(I18n.t('common.delete') + '?')) {
                DataManager.delete(entity, id);
                this.navigate(entity);
            }
        }

        create(entity) {
            this.showForm(entity);
        }

        edit(entity, id) {
            const item = DataManager.getOne(entity, id);
            this.showForm(entity, item);
        }

        exportCSV(entity) {
            const data = DataManager.getAll(entity);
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

        details(entity, id) {
            const item = DataManager.getOne(entity, id);
            if (!item) return;

            const html = `
                <div class="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 fade-in">
                    <div class="bg-gray-800 border border-gray-700 bg-opacity-100 rounded-xl w-full max-w-2xl shadow-2xl relative overflow-hidden" id="print-area">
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
                                        <div class="text-lg text-white font-medium break-words">${value}</div>
                                    </div>
                                `).join('')}
                            </div>

                            <div class="mt-8 pt-6 border-t border-gray-700 text-xs text-gray-500 flex justify-between">
                                <span>Generated by InfluencerDB</span>
                                <span>${new Date().toLocaleDateString()}</span>
                            </div>
                        </div>

                        <div class="bg-gray-900 px-8 py-4 flex justify-end gap-3 print:hidden">
                            <button onclick="document.querySelector('.fixed').remove()" class="px-4 py-2 text-gray-400 hover:text-white transition-colors">${I18n.t('common.cancel')}</button>
                            <button onclick="window.app.printDetails()" class="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium shadow-lg flex items-center gap-2">
                                 <i class="fas fa-file-pdf"></i> Save as PDF
                            </button>
                        </div>
                    </div>
                </div>
            `;
            document.getElementById('modal-container').innerHTML = html;
        }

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
            printWindow.print();
        }

        showForm(entity, item = null) {
            const fields = SCHEMAS[entity];
            const isEdit = !!item;

            const formHtml = `
                <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center fade-in">
                    <div class="bg-gray-800 border border-gray-700 p-8 rounded-xl w-full max-w-md shadow-2xl relative">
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
                                <button type="button" onclick="document.querySelector('.fixed').remove()" class="px-4 py-2 text-gray-400 hover:text-white transition-colors">${I18n.t('common.cancel')}</button>
                                <button type="submit" class="px-6 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-lg font-medium shadow-lg shadow-brand-600/20">${I18n.t('common.save')}</button>
                            </div>
                        </form>
                    </div>
                </div>
            `;

            const modalContainer = document.getElementById('modal-container');
            modalContainer.innerHTML = formHtml;

            document.getElementById('crudForm').addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(e.target);
                const data = Object.fromEntries(formData.entries());

                if (data.budget) data.budget = Number(data.budget);
                if (data.followers) data.followers = Number(data.followers);

                if (isEdit) {
                    DataManager.update(entity, item.id, data);
                } else {
                    DataManager.create(entity, data);
                }

                modalContainer.innerHTML = '';
                this.navigate(entity);
            });
        }
    }

    // Initialize App
    window.app = new App();

})(window);
