// data.js - No Module
(function (window) {
    const ENTITIES = ['users', 'influencers', 'publications', 'sponsors', 'campaigns'];

    async function fetchSeed(entity) {
        try {
            const res = await fetch(`assets/data/${entity}.json`);
            if (!res.ok) throw new Error('Failed to load');
            return await res.json();
        } catch (e) {
            console.warn(`Could not load seed for ${entity}`, e);
            return [];
        }
    }

    const DataManager = {
        async init() {
            for (const entity of ENTITIES) {
                if (!localStorage.getItem(entity)) {
                    // Try fetch, if fails (legacy file protocol constraints), use empty array or hardcoded fallback
                    const data = await fetchSeed(entity);
                    if (data.length > 0) {
                        localStorage.setItem(entity, JSON.stringify(data));
                    } else {
                        // Fallback seeds if fetch failed due to CORS
                        this.seedFallback(entity);
                    }
                }
            }
        },

        seedFallback(entity) {
            // Minimal fallback data so the app works even if file:// blocks JSON fetch
            let data = [];
            if (entity === 'users') data = [{ "id": 1, "username": "admin", "role": "admin" }];
            if (entity === 'influencers') data = [{ "id": 1, "name": "Sarah", "platform": "Instagram", "followers": 1000 }];
            if (data.length > 0) localStorage.setItem(entity, JSON.stringify(data));
        },

        getAll(entity) {
            const data = localStorage.getItem(entity);
            return data ? JSON.parse(data) : [];
        },

        getOne(entity, id) {
            const list = this.getAll(entity);
            return list.find(item => item.id == id);
        },

        create(entity, item) {
            const list = this.getAll(entity);
            item.id = Date.now();
            list.push(item);
            localStorage.setItem(entity, JSON.stringify(list));
            return item;
        },

        update(entity, id, updates) {
            let list = this.getAll(entity);
            const idx = list.findIndex(item => item.id == id);
            if (idx !== -1) {
                list[idx] = { ...list[idx], ...updates };
                localStorage.setItem(entity, JSON.stringify(list));
                return list[idx];
            }
            return null;
        },

        delete(entity, id) {
            let list = this.getAll(entity);
            list = list.filter(item => item.id != id);
            localStorage.setItem(entity, JSON.stringify(list));
        }
    };

    window.DataManager = DataManager;

})(window);
