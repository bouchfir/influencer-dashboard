/**
 * charts.js - Chart.js Wrapper Module
 * Handles all chart rendering and updates for the dashboard.
 */
(function (window) {
    'use strict';

    const charts = {};

    /**
     * Initialize all charts on the dashboard.
     */
    function initCharts() {
        const commonOptions = {
            responsive: true,
            plugins: {
                legend: { labels: { color: '#9ca3af' } }
            },
            scales: {
                y: { grid: { color: '#374151' }, ticks: { color: '#9ca3af' } },
                x: { grid: { color: '#374151' }, ticks: { color: '#9ca3af' } }
            }
        };

        // Pie Chart
        const ctxPie = document.getElementById('chartPie');
        if (ctxPie) {
            charts.pie = new Chart(ctxPie, {
                type: 'pie',
                data: {
                    labels: ['Instagram', 'TikTok', 'YouTube', 'Twitter'],
                    datasets: [{
                        data: [40, 30, 20, 10],
                        backgroundColor: ['#6366f1', '#ec4899', '#f43f5e', '#3b82f6'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { labels: { color: '#9ca3af' } } }
                }
            });
        }

        // Bar Chart
        const ctxBar = document.getElementById('chartBar');
        if (ctxBar) {
            charts.bar = new Chart(ctxBar, {
                type: 'bar',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Engagement',
                        data: [12, 19, 3, 5, 2, 3],
                        backgroundColor: '#8b5cf6',
                        borderRadius: 4
                    }]
                },
                options: commonOptions
            });
        }

        // Donut
        const ctxDonut = document.getElementById('chartDonut');
        if (ctxDonut) {
            charts.donut = new Chart(ctxDonut, {
                type: 'doughnut',
                data: {
                    labels: ['Active', 'Planned', 'Completed'],
                    datasets: [{
                        data: [5, 2, 8],
                        backgroundColor: ['#10b981', '#f59e0b', '#6b7280'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    cutout: '70%',
                    plugins: { legend: { labels: { color: '#9ca3af' } } }
                }
            });
        }

        // Line
        const ctxLine = document.getElementById('chartLine');
        if (ctxLine) {
            charts.line = new Chart(ctxLine, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'New Influencers',
                        data: [10, 25, 15, 40, 28, 60],
                        borderColor: '#06b6d4',
                        tension: 0.4,
                        fill: true,
                        backgroundColor: 'rgba(6, 182, 212, 0.1)'
                    }]
                },
                options: commonOptions
            });
        }

        // Scatter
        const ctxScatter = document.getElementById('chartScatter');
        if (ctxScatter) {
            charts.scatter = new Chart(ctxScatter, {
                type: 'scatter',
                data: {
                    datasets: [{
                        label: 'Audience Age vs Engagement',
                        data: [
                            { x: 18, y: 15 }, { x: 25, y: 10 }, { x: 30, y: 50 }, { x: 35, y: 40 },
                            { x: 20, y: 25 }, { x: 40, y: 60 }, { x: 22, y: 30 }, { x: 28, y: 45 }
                        ],
                        backgroundColor: '#ec4899'
                    }]
                },
                options: commonOptions
            });
        }
    }

    /**
     * Update charts with new random data (Simulation).
     */
    function updateCharts() {
        if (charts.pie) {
            charts.pie.data.datasets[0].data = Array.from({ length: 4 }, () => Math.floor(Math.random() * 100));
            charts.pie.update();
        }
        if (charts.bar) {
            charts.bar.data.datasets[0].data = Array.from({ length: 6 }, () => Math.floor(Math.random() * 20));
            charts.bar.update();
        }
        if (charts.line) {
            charts.line.data.datasets[0].data = Array.from({ length: 6 }, () => Math.floor(Math.random() * 80));
            charts.line.update();
        }
    }

    window.ChartsManager = {
        initCharts,
        updateCharts,
        charts
    };

})(window);
