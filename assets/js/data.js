/**
 * data.js - API Client Module
 * Handles all HTTP requests to the backend API.
 */
(function (window) {
    'use strict';

    // API Base URL - Update this for production environments
    const API_URL = 'http://127.0.0.1:8000/api';

    const DataManager = {
        token: localStorage.getItem('accessToken'),

        /**
         * Computes headers for requests, including Authorization if token exists.
         * @returns {Object} Headers object
         */
        getHeaders() {
            const headers = {
                'Content-Type': 'application/json'
            };
            if (this.token) {
                headers['Authorization'] = `Bearer ${this.token}`;
            }
            return headers;
        },

        /**
         * Initialize the DataManager.
         */
        async init() {
            // Placeholder for potential token refresh logic or initial config
            this.token = localStorage.getItem('accessToken');
        },

        /**
         * Fetch all records for a given entity.
         * @param {string} entity - The resource name (e.g., 'users', 'influencers')
         * @returns {Promise<Array>} List of records
         */
        async getAll(entity) {
            try {
                const res = await fetch(`${API_URL}/${entity}/`, {
                    headers: this.getHeaders()
                });
                if (!res.ok) {
                    if (res.status === 401) {
                        return []; // Token expired or unauthorized
                    }
                    throw new Error(`Failed to fetch ${entity}`);
                }
                const data = await res.json();

                // Support for DRF pagination usually returning { results: [] }
                if (data.results && Array.isArray(data.results)) {
                    return data.results;
                }
                return data;
            } catch (e) {
                console.error(`[DataManager] Error fetching ${entity}:`, e);
                return [];
            }
        },

        /**
         * Fetch a single record by ID.
         * @param {string} entity - The resource name
         * @param {number|string} id - The record ID
         * @returns {Promise<Object|null>} The record or null if not found
         */
        async getOne(entity, id) {
            try {
                const res = await fetch(`${API_URL}/${entity}/${id}/`, {
                    headers: this.getHeaders()
                });
                if (!res.ok) throw new Error('Not found');
                return await res.json();
            } catch (e) {
                console.error(`[DataManager] Error fetching ${entity}/${id}:`, e);
                return null;
            }
        },

        /**
         * Create a new record.
         * @param {string} entity - The resource name
         * @param {Object} data - The data to create
         * @returns {Promise<Object>} The created record
         */
        async create(entity, data) {
            try {
                const res = await fetch(`${API_URL}/${entity}/`, {
                    method: 'POST',
                    headers: this.getHeaders(),
                    body: JSON.stringify(data)
                });
                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(JSON.stringify(err));
                }
                return await res.json();
            } catch (e) {
                console.error(`[DataManager] Error creating ${entity}:`, e);
                throw e;
            }
        },

        /**
         * Update an existing record.
         * @param {string} entity - The resource name
         * @param {number|string} id - The record ID
         * @param {Object} data - The data to update
         * @returns {Promise<Object>} The updated record
         */
        async update(entity, id, data) {
            try {
                const res = await fetch(`${API_URL}/${entity}/${id}/`, {
                    method: 'PATCH',
                    headers: this.getHeaders(),
                    body: JSON.stringify(data)
                });
                if (!res.ok) throw new Error('Update failed');
                return await res.json();
            } catch (e) {
                console.error(`[DataManager] Error updating ${entity}/${id}:`, e);
                throw e;
            }
        },

        /**
         * Delete a record.
         * @param {string} entity - The resource name
         * @param {number|string} id - The record ID
         * @returns {Promise<boolean>} True if successful
         */
        async delete(entity, id) {
            try {
                const res = await fetch(`${API_URL}/${entity}/${id}/`, {
                    method: 'DELETE',
                    headers: this.getHeaders()
                });
                return res.ok;
            } catch (e) {
                console.error(`[DataManager] Error deleting ${entity}/${id}:`, e);
                return false;
            }
        },

        /**
         * Fetch statistics specifically for influencers/dashboard.
         * @returns {Promise<Object|null>} Stats object
         */
        async getStats() {
            try {
                const res = await fetch(`${API_URL}/influencers/stats/`, {
                    headers: this.getHeaders()
                });
                if (res.ok) return await res.json();
            } catch (e) {
                // Silent failure for stats
            }
            return null;
        }
    };

    window.DataManager = DataManager;

})(window);
