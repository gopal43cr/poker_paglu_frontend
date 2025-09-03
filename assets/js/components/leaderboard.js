// Leaderboard component for displaying player rankings

import { Helpers } from '../utils/helpers.js';

export class LeaderboardComponent {
    constructor() {
        this.leaderboardElement = document.getElementById('leaderboard');
    }

    // Render the leaderboard
    render(players) {
        if (!this.leaderboardElement) return;

        const sortedPlayers = Helpers.sortPlayersByWinnings(players);

        if (sortedPlayers.length === 0) {
            this.renderEmptyState();
            return;
        }

        this.renderPlayerRows(sortedPlayers);
    }

    // Render empty state
    renderEmptyState() {
        this.leaderboardElement.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">🎲</div>
                <p>No games recorded yet. Add your first game to get started!</p>
            </div>
        `;
    }

    // Render player rows
    renderPlayerRows(sortedPlayers) {
        const playersHTML = sortedPlayers.map((player, index) => {
            return this.createPlayerRowHTML(player, index + 1);
        }).join('');

        this.leaderboardElement.innerHTML = playersHTML;
        this.addHoverEffects();
    }

    // Create HTML for a single player row
    createPlayerRowHTML(player, rank) {
        const rankClass = this.getRankClass(rank);
        const winRate = Helpers.calculateWinRate(player.wins, player.gamesPlayed);
        const avgWin = Helpers.calculateAverage(player.totalWinnings, player.gamesPlayed);
        const biggestWin = player.biggestWin || 0;
        const scoreColor = Helpers.getAmountColor(player.totalWinnings);
        const scoreSign = Helpers.getAmountSign(player.totalWinnings);

        return `
            <div class="player-row clickable-player" onclick="window.pokerApp.showPlayerProfile('${Helpers.escapeHtml(player.name)}')" style="cursor: pointer; transition: all 0.2s ease;">
                <div class="rank ${rankClass}">#${rank}</div>
                <div class="player-info">
                    <div class="player-name">${Helpers.escapeHtml(player.name)} </div>
                    <div class="player-stats">
                        ${player.gamesPlayed} games • ${winRate}% survival rate • Avg win: $${avgWin} • Best win: $${biggestWin.toFixed(0)}
                    </div>
                </div>
                <div class="player-score" style="color: ${scoreColor}">
                    ${scoreSign}$${Math.abs(player.totalWinnings || 0).toFixed(2)}
                </div>
            </div>
        `;
    }

    // Get rank class for styling
    getRankClass(rank) {
        if (rank === 1) return 'first';
        if (rank === 2) return 'second';
        if (rank === 3) return 'third';
        return '';
    }

    // Add hover effects to player rows
    addHoverEffects() {
        const playerRows = this.leaderboardElement.querySelectorAll('.clickable-player');
        
        playerRows.forEach(row => {
            row.addEventListener('mouseenter', () => {
                row.style.background = 'linear-gradient(45deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1))';
                row.style.transform = 'translateY(-2px)';
                row.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
            });
            
            row.addEventListener('mouseleave', () => {
                row.style.background = '';
                row.style.transform = 'translateY(0)';
                row.style.boxShadow = '';
            });
        });
    }

    // Update stats display
    updateStats(players, games) {
        this.updateElement('totalGames', Math.floor(games.length / 3));
        this.updateElement('totalPlayers', Object.keys(players).length);
        
        const biggestWin = Math.max(0, ...Object.values(players).map(p => p.biggestWin || 0));
        this.updateElement('biggestWin', `$${biggestWin.toFixed(0)}`);
        
        const totalMoneyInPlay = games.reduce((sum, game) => sum + Math.abs(game.amount || 0), 0);
        this.updateElement('avgPot', `$${totalMoneyInPlay.toFixed(0)}`);
    }

    // Helper method to update element content
    updateElement(elementId, content) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = content;
        }
    }
}