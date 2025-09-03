// API service for handling all backend communication

export class ApiService {
    constructor() {
        this.baseUrl = 'https://poker-leaderboard-server.vercel.app/api';
    }

    // Generic fetch wrapper with error handling and debugging
    async makeRequest(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        console.log(`Making request to: ${url}`, options);
        
        try {
            const response = await fetch(url, {
                mode: 'cors',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...options.headers
                },
                ...options
            });

            console.log(`Response status: ${response.status}`, response);

            if (!response.ok) {
                let errorData;
                try {
                    errorData = await response.json();
                } catch (e) {
                    errorData = { error: `HTTP ${response.status}: ${response.statusText}` };
                }
                throw new Error(errorData.error || errorData.message || `HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            console.log(`Response data:`, data);
            return data;
        } catch (error) {
            console.error(`API Error (${endpoint}):`, error);
            
            // Check for network errors
            if (error.name === 'TypeError' && error.message.includes('fetch')) {
                throw new Error('Network error - please check your internet connection or server status');
            }
            
            throw error;
        }
    }

    // Get all players
    async getPlayers() {
        return await this.makeRequest('/players');
    }

    // Get all game sessions
    async getSessions() {
        return await this.makeRequest('/sessions');
    }

    // Add a new game
    async addGame(gameData) {
        return await this.makeRequest('/game', {
            method: 'POST',
            body: JSON.stringify(gameData)
        });
    }

    // Load all data at once
    async loadAllData() {
        try {
            const [playersArray, sessions] = await Promise.all([
                this.getPlayers(),
                this.getSessions()
            ]);

            // Convert players array to object for easier access
            const players = {};
            playersArray.forEach(player => {
                players[player.name] = player;
            });

            return { players, games: sessions };
        } catch (error) {
            console.error('Error loading all data:', error);
            throw error;
        }
    }

    // Health check
    async healthCheck() {
        try {
            await this.makeRequest('/health');
            return true;
        } catch (error) {
            console.warn('API health check failed:', error);
            return false;
        }
    }
}