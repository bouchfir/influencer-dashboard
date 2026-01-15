/**
 * i18n.js - Internationalization Module
 * Handles translations and language switching (EN, FR, AR).
 */
(function (window) {
    'use strict';

    const translations = {
        en: {
            nav: {
                dashboard: "Dashboard",
                users: "Users",
                influencers: "Influencers",
                publications: "Publications",
                sponsors: "Sponsors",
                campaigns: "Campaigns",
                logout: "Logout"
            },
            dashboard: {
                users: "Total Users",
                campaigns: "Active Campaigns",
                revenue: "Revenue",
                publications: "Publications",
                totalUsers: "Total Users",
                activeCampaigns: "Active Campaigns",
                sponsors: "Active Sponsors"
            },
            common: {
                actions: "Actions",
                edit: "Edit",
                delete: "Delete",
                save: "Save",
                cancel: "Cancel",
                add: "Add New",
                search: "Search..."
            }
        },
        fr: {
            nav: {
                dashboard: "Tableau de Bord",
                users: "Utilisateurs",
                influencers: "Influenceurs",
                publications: "Publications",
                sponsors: "Sponsors",
                campaigns: "Campagnes",
                logout: "Déconnexion"
            },
            dashboard: {
                users: "Utilisateurs",
                campaigns: "Campagnes",
                revenue: "Revenus",
                publications: "Publications",
                totalUsers: "Utilisateurs Total",
                activeCampaigns: "Campagnes Actives",
                sponsors: "Sponsors Actifs"
            },
            common: {
                actions: "Actions",
                edit: "Éditer",
                delete: "Supprimer",
                save: "Enregistrer",
                cancel: "Annuler",
                add: "Ajouter",
                search: "Rechercher..."
            }
        },
        ar: {
            nav: {
                dashboard: "لوحة القيادة",
                users: "المستخدمين",
                influencers: "المؤثرين",
                publications: "المنشورات",
                sponsors: "الرعاة",
                campaigns: "الحملات",
                logout: "تسجيل الخروج"
            },
            dashboard: {
                users: "المستخدمين",
                campaigns: "الحملات",
                revenue: "إيرادات",
                publications: "المنشورات",
                totalUsers: "إجمالي المستخدمين",
                activeCampaigns: "حملات نشطة",
                sponsors: "الرعاة النشطين"
            },
            common: {
                actions: "إجراءات",
                edit: "تعديل",
                delete: "حذف",
                save: "حفظ",
                cancel: "إلغاء",
                add: "إضافة جديد",
                search: "بحث..."
            }
        }
    };

    /**
     * Get current language from local storage.
     * @returns {string} Language code (default: 'en')
     */
    function getLang() {
        return localStorage.getItem('lang') || 'en';
    }

    /**
     * Set language and reload the page.
     * @param {string} lang - Language code
     */
    function setLang(lang) {
        localStorage.setItem('lang', lang);
        location.reload();
    }

    /**
     * Translate a key.
     * @param {string} key - Dot-notation key (e.g. 'nav.dashboard')
     * @returns {string} Translated string or original key if not found
     */
    function t(key) {
        const lang = getLang();
        const keys = key.split('.');
        let val = translations[lang];
        for (const k of keys) {
            val = val ? val[k] : key;
        }
        return val;
    }

    /**
     * Update DOM elements with data-i18n attribute.
     */
    function updateDOM() {
        const lang = getLang();
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            el.innerText = t(key);
        });

        const currentLangEl = document.getElementById('currentLang');
        if (currentLangEl) currentLangEl.innerText = lang.toUpperCase();
    }

    window.I18n = {
        getLang,
        setLang,
        t,
        updateDOM
    };

    // Global helper for simple access
    window.setLanguage = setLang;

})(window);
