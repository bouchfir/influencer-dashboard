/**
 * views.js - UI Templates Module
 * Contains template functions for rendering different views.
 */
(function (window) {
    'use strict';

    // Dependency on specific I18n implementation
    const t = window.I18n ? window.I18n.t : (key) => key;

    /**
     * Helper to generate KPI Card HTML.
     * @param {string} key - Translation key suffix
     * @param {string} colorClass - Tailwind bg color class
     * @param {string} icon - FontAwesome icon class
     * @returns {string} HTML string
     */
    function kpiCard(key, colorClass, icon) {
        return `
            <div class="glass-panel p-6 rounded-xl flex items-center justify-between hover:translate-y-[-2px] transition-transform duration-300">
                <div>
                    <p class="text-sm font-medium text-gray-400 uppercase tracking-wide">${t('dashboard.' + key)}</p>
                    <p class="text-2xl font-bold text-white mt-1" id="kpi-${key}">...</p>
                </div>
                <div class="w-12 h-12 rounded-lg ${colorClass} bg-opacity-20 flex items-center justify-center text-${colorClass.split('-')[1]}-400">
                    <i class="${icon} text-xl"></i>
                </div>
            </div>
        `;
    }

    const Views = {
        /**
         * Render the Dashboard view.
         * @param {Array} influencers - List of influencers for the filter dropdown.
         * @returns {string} HTML content
         */
        dashboard: (influencers = []) => {
            const options = influencers.map(inf =>
                `<option value="${inf.id}">${inf.name || inf.username || 'Unknown'}</option>`
            ).join('');

            return `
            <div class="flex justify-between items-center mb-6 fade-in">
                <h2 class="text-2xl font-bold text-white">${t('nav.dashboard')}</h2>
                <div class="relative">
                    <select id="dashboardFilter" class="appearance-none bg-gray-800 border border-gray-700 text-white px-4 py-2 pr-8 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500">
                        <option value="all">Global Stats</option>
                        ${options}
                    </select>
                    <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                        <i class="fas fa-chevron-down text-xs"></i>
                    </div>
                </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 fade-in">
                ${kpiCard('users', 'bg-blue-600', 'fas fa-users')}
                ${kpiCard('campaigns', 'bg-purple-600', 'fas fa-bullhorn')}
                ${kpiCard('revenue', 'bg-green-600', 'fas fa-dollar-sign')}
                ${kpiCard('publications', 'bg-pink-600', 'fas fa-share-alt')}
            </div>
            
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 fade-in" style="animation-delay: 0.1s">
                <div class="glass-panel p-6 rounded-xl">
                    <h3 class="text-lg font-semibold mb-4 text-white">Follower Distribution</h3>
                    <canvas id="chartPie"></canvas>
                </div>
                <div class="glass-panel p-6 rounded-xl">
                    <h3 class="text-lg font-semibold mb-4 text-white">Monthly Engagement</h3>
                    <canvas id="chartBar"></canvas>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 fade-in" style="animation-delay: 0.2s">
                <div class="glass-panel p-6 rounded-xl lg:col-span-1">
                    <h3 class="text-lg font-semibold mb-4 text-white">Campaign Status</h3>
                    <canvas id="chartDonut"></canvas>
                </div>
                <div class="glass-panel p-6 rounded-xl lg:col-span-2">
                    <h3 class="text-lg font-semibold mb-4 text-white">Growth Trends</h3>
                    <canvas id="chartLine"></canvas>
                </div>
            </div>

            <div class="glass-panel p-6 rounded-xl fade-in mt-6" style="animation-delay: 0.3s">
                <h3 class="text-lg font-semibold mb-4 text-white">Audience Demographics</h3>
                <canvas id="chartScatter"></canvas>
            </div>
            `;
        },

        /**
         * Render a List View for a generic entity.
         * @param {string} entity - Entity name (e.g. 'users')
         * @param {Array} data - List of data objects
         * @param {Array} fields - Fields to display
         * @returns {string} HTML content
         */
        listView: (entity, data, fields) => {
            const headers = fields.map(f =>
                `<th class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">${f}</th>`
            ).join('');

            const rows = data.map(item => `
                <tr class="hover:bg-gray-800/50 transition-colors border-b border-gray-700">
                    ${fields.map(f => `<td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">${item[f] || '-'}</td>`).join('')}
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button onclick="window.app.details('${entity}', ${item.id})" class="text-green-400 hover:text-green-300 mr-3" title="Details"><i class="fas fa-eye"></i></button>
                        <button onclick="window.app.edit('${entity}', ${item.id})" class="text-blue-400 hover:text-blue-300 mr-3" title="Edit"><i class="fas fa-edit"></i></button>
                        <button onclick="window.app.delete('${entity}', ${item.id})" class="text-red-400 hover:text-red-300" title="Delete"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>
            `).join('');

            return `
                <div class="glass-panel rounded-xl overflow-hidden fade-in">
                    <div class="p-6 flex justify-between items-center border-b border-gray-700">
                        <h2 class="text-xl font-bold text-white capitalize">${t('nav.' + entity)}</h2>
                        <div class="flex gap-3">
                             <button onclick="window.app.exportCSV('${entity}')" class="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm">
                                <i class="fas fa-file-csv mr-2"></i> CSV
                            </button>
                            <button onclick="window.app.create('${entity}')" class="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-lg transition-colors text-sm font-medium shadow-lg shadow-brand-600/20">
                                <i class="fas fa-plus mr-2"></i> ${t('common.add')}
                            </button>
                        </div>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="min-w-full divide-y divide-gray-700">
                            <thead class="bg-gray-800">
                                <tr>
                                    ${headers}
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">${t('common.actions')}</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-gray-700">
                                ${rows}
                            </tbody>
                        </table>
                    </div>
                    ${data.length === 0 ? '<div class="p-8 text-center text-gray-500">No data found</div>' : ''}
                </div>
            `;
        }
    };

    window.Views = Views;
})(window);
