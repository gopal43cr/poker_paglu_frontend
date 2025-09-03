// Main application class that orchestrates all components

import { ApiService } from './services/api.js';
import { NotificationManager } from './components/notifications.js';
import { PlayerModal } from './components/playerModal.js';
import { LeaderboardComponent } from './components/leaderboard.js';
import { GameFormComponent } from './components/gameForm.js';
import { Helpers } from './utils/helpers.js';

class PokerLeaderboardApp {
    constructor() {
        this.players = {};
        this.games = [];
        this.isLoading = false;
        
        // Initialize services and components
        this.api = new ApiService();
        this.notifications = new NotificationManager();
        this.playerModal = new PlayerModal();
        this.leaderboard = new LeaderboardComponent();
        this.gameForm = new GameFormComponent();
        
        // Make components globally accessible for event handlers
        window.notifications = this.notifications;
        window.playerModal = this.playerModal;
        window.pokerApp = this;
    }

    // Initialize the application
    async init() {
        try {
            Helpers.init();
            await this.loadAllData();
            this.render();
            console.log('Poker Leaderboard App initialized successfully');
        } catch (error) {
            console.error('Failed to initialize app:', error);
            this.notifications.error('Failed to initialize application');
        }
    }

    // Load all data from API
    async loadAllData() {
        try {
            this.setLoadingState(true);
            const data = await this.api.loadAllData();
            this.players = data.players;
            this.games = data.games;
        } catch (error) {
            console.error('Error loading data:', error);
            this.notifications.error('Failed to load data from server');
            // Fallback to empty data
            this.players = {};
            this.games = [];
        } finally {
            this.setLoadingState(false);
        }
    }

    // Add a new game
    async addGame(gameData) {
        try {
            this.gameForm.setLoading(true);
            
            await this.api.addGame(gameData);
            
            // Reset form and view state
            this.gameForm.reset();
            this.gameForm.resetView();
            
            // Reload all data
            await this.loadAllData();
            
            // Re-render everything
            this.render();
            
            // Update player modal if currently viewing the same player
            const currentPlayer = this.playerModal.getCurrentPlayer();
            if (currentPlayer === gameData.playerName) {
                this.showPlayerProfile(gameData.playerName);
            }
            
            this.notifications.success(`Game recorded for ${gameData.playerName}!`);
            
        } catch (error) {
            console.error('Error recording game:', error);
            this.notifications.error(
                error.message || 'Failed to record game. Please try again.'
            );
        } finally {
            this.gameForm.setLoading(false);
        }
    }

    // Show player profile modal
    showPlayerProfile(playerName) {
        this.playerModal.show(playerName, this.players, this.games);
    }

    // Render all components
    render() {
        this.leaderboard.render(this.players);
        this.leaderboard.updateStats(this.players, this.games);
        this.renderRecentGames();
    }

    // Render recent games
    renderRecentGames() {
        this.gameForm.renderRecentGames(this.games);
    }

    // Refresh all data
    async refresh() {
        // Reset view state on refresh
        this.gameForm.resetView();
        
        await this.loadAllData();
        this.render();
        
        // Update player modal if currently viewing one
        const currentPlayer = this.playerModal.getCurrentPlayer();
        if (currentPlayer) {
            this.showPlayerProfile(currentPlayer);
        }
        
        this.notifications.success('Data refreshed successfully!');
    }

    // Set loading state for the entire app
    setLoadingState(loading) {
        this.isLoading = loading;
        // Additional loading UI could be added here
    }

    // Get player statistics
    getPlayerStats(playerName) {
        return this.players[playerName] || null;
    }

    // Get top performers
    getTopPerformers(limit = 5) {
        return Helpers.sortPlayersByWinnings(this.players).slice(0, limit);
    }

    // Get recent games for a specific player
    getPlayerRecentGames(playerName, limit = 6) {
        return this.games
            .filter(game => game.playerName === playerName)
            .slice(0, limit);
    }

    // Export data as JSON (future feature)
    exportData() {
        const data = {
            players: this.players,
            games: this.games,
            exportDate: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `poker-leaderboard-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        this.notifications.success('Data exported successfully!');
    }

    // Health check
    async healthCheck() {
        try {
            const isHealthy = await this.api.healthCheck();
            if (isHealthy) {
                this.notifications.success('Server connection is healthy');
            } else {
                this.notifications.error('Server connection issues detected');
            }
        } catch (error) {
            this.notifications.error('Failed to check server health');
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new PokerLeaderboardApp();
    app.init();
});