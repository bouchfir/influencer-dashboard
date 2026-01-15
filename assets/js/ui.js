/**
 * ui.js - User Interface Interactions & Animations
 * Handles global UI elements like toasts, ripples, and sidebar interaction.
 */
(function (window) {
    'use strict';

    const UI = {
        /**
         * Initialize UI components.
         */
        init: () => {
            UI.initRipple();
            UI.initToastContainer();
            UI.initSidebar();
        },

        /**
         * Creates the toast container if it doesn't exist.
         */
        initToastContainer: () => {
            if (!document.getElementById('toast-container')) {
                const div = document.createElement('div');
                div.id = 'toast-container';
                div.className = 'fixed top-5 right-5 z-50 flex flex-col items-end pointer-events-none child:pointer-events-auto';
                document.body.appendChild(div);
            }
        },

        /**
         * Initialize Sidebar toggle logic.
         */
        initSidebar: () => {
            const toggleBtn = document.getElementById('sidebarToggle');
            const sidebar = document.getElementById('sidebar');

            if (toggleBtn && sidebar) {
                toggleBtn.addEventListener('click', () => {
                    // Check if sidebar is in mobile mode (fixed position)
                    const isMobile = window.getComputedStyle(sidebar).position === 'fixed';

                    if (isMobile) {
                        sidebar.classList.toggle('-translate-x-full');
                    } else {
                        // Placeholder for desktop collapse logic
                    }
                });
            }
        },

        /**
         * Initialize material-like ripple effect on clicks.
         */
        initRipple: () => {
            document.addEventListener('click', function (e) {
                const target = e.target.closest('.btn-ripple');
                if (target) {
                    const rect = target.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;

                    const circle = document.createElement('span');
                    circle.classList.add('ripple');
                    circle.style.left = `${x}px`;
                    circle.style.top = `${y}px`;
                    circle.style.width = circle.style.height = `${Math.max(rect.width, rect.height)}px`;

                    target.appendChild(circle);

                    setTimeout(() => {
                        circle.remove();
                    }, 600);
                }
            });
        },

        /**
         * Show a toast notification.
         * @param {string} message - Message to display
         * @param {string} type - 'info', 'success', or 'error'
         */
        showToast: (message, type = 'info') => {
            const container = document.getElementById('toast-container');
            if (!container) return; // Should be initialized

            const toast = document.createElement('div');
            let icon = 'fa-info-circle';
            let bg = 'bg-blue-600';

            if (type === 'success') {
                icon = 'fa-check-circle';
                bg = 'bg-green-600';
            } else if (type === 'error') {
                icon = 'fa-exclamation-circle';
                bg = 'bg-red-600';
            }

            toast.className = `transform translate-x-full transition-all duration-300 ease-out flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-white backdrop-blur-md bg-opacity-90 ${bg} mb-3 min-w-[300px] border border-white/10`;
            toast.innerHTML = `
                <i class="fas ${icon} text-lg"></i>
                <span class="font-medium text-sm flex-1">${message}</span>
                <button class="text-white/70 hover:text-white" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
            `;

            container.appendChild(toast);

            // Slide in
            requestAnimationFrame(() => {
                toast.classList.remove('translate-x-full');
            });

            // Auto remove after 3s
            setTimeout(() => {
                toast.classList.add('translate-x-full', 'opacity-0');
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        },

        /**
         * Animate numeric value counting from 0 to endValue.
         * @param {string} elementId - ID of the element to update
         * @param {number|string} endValue - Final value
         * @param {number} duration - Animation duration in ms
         */
        animateCount: (elementId, endValue, duration = 1500) => {
            const obj = document.getElementById(elementId);
            if (!obj) return;

            let startTimestamp = null;
            const startValue = 0;

            // Detect currency or non-numeric formatting
            const strVal = endValue.toString();
            const isMoney = strVal.includes('$') || strVal.includes('€');
            const numEnd = typeof endValue === 'number' ? endValue : parseFloat(strVal.replace(/[^0-9.-]+/g, ""));

            if (isNaN(numEnd)) return; // Safety check

            const step = (timestamp) => {
                if (!startTimestamp) startTimestamp = timestamp;
                const progress = Math.min((timestamp - startTimestamp) / duration, 1);

                // Ease out quart
                const ease = 1 - Math.pow(1 - progress, 4);
                const current = Math.floor(ease * (numEnd - startValue) + startValue);

                // Format output
                let display = current.toLocaleString();
                if (isMoney) display = '$' + display; // Simplified currency handling

                obj.innerText = display;

                if (progress < 1) {
                    window.requestAnimationFrame(step);
                } else {
                    obj.innerText = endValue; // Ensure exact final match
                }
            };

            window.requestAnimationFrame(step);
        }
    };

    window.UI = UI;
    document.addEventListener('DOMContentLoaded', UI.init);

})(window);
