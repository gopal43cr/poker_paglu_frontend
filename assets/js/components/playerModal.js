// Player profile modal component

import { Helpers } from '../utils/helpers.js';

export class PlayerModal {
    constructor() {
        this.currentPlayer = null;
        this.modal = null;
        this.createStyles();
    }

    // Create necessary CSS animations
    createStyles() {
        if (!document.querySelector('#player-modal-animations')) {
            const style = document.createElement('style');
            style.id = 'player-modal-animations';
            style.textContent = `
                .player-modal {
                    animation: modalFadeIn 0.3s ease-out;
                }
                
                .player-modal.fade-out {
                    animation: modalFadeOut 0.3s ease-out;
                }
                
                .player-modal-content {
                    animation: modalSlideUp 0.3s ease-out;
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Show player profile modal
    show(playerName, playersData, gamesData) {
        const player = playersData[playerName];
        if (!player) {
            console.error('Player not found:', playerName);
            return;
        }

        this.currentPlayer = playerName;

        // Calculate player rank
        const sortedPlayers = Helpers.sortPlayersByWinnings(playersData);
        const rank = Helpers.findPlayerRank(playersData, playerName);

        // Get player's games
        const playerGames = gamesData
            .filter(game => game.playerName === playerName)
            .sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt));

        this.modal = this.createModal(player, rank, playerGames);
        document.body.appendChild(this.modal);

        // Prevent body scroll
        document.body.style.overflow = 'hidden';
    }

    // Create modal element
    createModal(player, rank, playerGames) {
        const modal = document.createElement('div');
        modal.className = 'player-modal';

        const modalContent = document.createElement('div');
        modalContent.className = 'player-modal-content';

        const winRate = Helpers.calculateWinRate(player.wins, player.gamesPlayed);
        const avgWin = Helpers.calculateAverage(player.totalWinnings, player.gamesPlayed);

        modalContent.innerHTML = this.getModalHTML(player, rank, winRate, avgWin, playerGames);
        modal.appendChild(modalContent);

        return modal;
    }

    // Generate modal HTML
    getModalHTML(player, rank, winRate, avgWin, playerGames) {
        return `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2 style="margin: 0; color: #1e293b; font-size: 28px;">
                    🎯 ${Helpers.escapeHtml(player.name)}
                </h2>
                <button onclick="window.playerModal.close()" style="
                    background: none;
                    border: none;
                    font-size: 24px;
                    cursor: pointer;
                    color: #64748b;
                    padding: 4px;
                    border-radius: 4px;
                    transition: all 0.2s ease;
                " onmouseover="this.style.background='#f1f5f9'; this.style.color='#1e293b'" onmouseout="this.style.background='none'; this.style.color='#64748b'">
                    ✕
                </button>
            </div>

            ${this.getStatsCardsHTML(player, rank, winRate, avgWin)}
            
            <div>
                <h3 style="color: #334155; margin-bottom: 16px;">🎮 Game History (${playerGames.length} games)</h3>
                <div style="max-height: 300px; overflow-y: auto; background: #f8fafc; border-radius: 12px; padding: 12px;">
                    ${this.getGameHistoryHTML(playerGames)}
                </div>
            </div>
        `;
    }

    // Generate stats cards HTML
    getStatsCardsHTML(player, rank, winRate, avgWin) {
        return `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px;">
                <div style="background: linear-gradient(45deg, #6366f1, #6366f1); color: white; padding: 16px; border-radius: 12px; text-align: center;">
                    <div style="font-size: 24px; font-weight: bold;">$${player.totalWinnings.toFixed(2)}</div>
                    <div style="opacity: 0.9;">Total Winnings</div>
                </div>

                <div style="background: linear-gradient(45deg, #6366f1, #6366f1); color: white; padding: 16px; border-radius: 12px; text-align: center;">
                    <div style="font-size: 24px; font-weight: bold;">$${(player.biggestWin || 0).toFixed(0)}</div>
                    <div style="opacity: 0.9;">Biggest Win</div>
                </div>

                <div style="background: linear-gradient(45deg, #6366f1, #6366f1); color: white; padding: 16px; border-radius: 12px; text-align: center;">
                    <div style="font-size: 24px; font-weight: bold;">$${avgWin}</div>
                    <div style="opacity: 0.9;">Average Win</div>
                </div>

                <div style="background: linear-gradient(45deg, #6366f1, #6366f1); color: white; padding: 16px; border-radius: 12px; text-align: center;">
                    <div style="font-size: 24px; font-weight: bold;">${rank}</div>
                    <div style="opacity: 0.9;">Rank</div>
                </div>

                <div style="background: linear-gradient(45deg, #6366f1, #6366f1); color: white; padding: 16px; border-radius: 12px; text-align: center;">
                    <div style="font-size: 24px; font-weight: bold;">${winRate}%</div>
                    <div style="opacity: 0.9;">Survival Rate</div>
                </div>

                <div style="background: linear-gradient(45deg, #6366f1, #8b5cf6); color: white; padding: 16px; border-radius: 12px; text-align: center;">
                    <div style="font-size: 24px; font-weight: bold;">${player.gamesPlayed}</div>
                    <div style="opacity: 0.9;">Games Played</div>
                </div>
            </div>
        `;
    }

    // Generate game history HTML
    getGameHistoryHTML(playerGames) {
        if (playerGames.length === 0) {
            return '<p style="text-align: center; color: #64748b; padding: 20px;">No games found</p>';
        }

        return playerGames.map(game => {
            const { date, time } = Helpers.formatDateTime(game.date || game.createdAt);
            const resultIcon = Helpers.getResultIcon(game.result);
            const amountColor = Helpers.getAmountColor(game.amount || 0);
            const sign = Helpers.getAmountSign(game.amount || 0);
            
            return `
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; margin-bottom: 8px; background: white; border-radius: 8px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);">
                    <div>
                        <div style="font-weight: 600; color: #334155;">
                            ${resultIcon} ${game.result === 'win' ? 'Won' : 'Lost'}
                            <span style="margin-left: 8px; font-size: 12px; color: #64748b; background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">
                                ${Helpers.formatGameType(game.gameType)}
                            </span>
                        </div>
                        <div style="font-size: 12px; color: #64748b;">${date} at ${time}</div>
                    </div>
                    <div style="color: ${amountColor}; font-weight: 700; font-size: 16px;">
                        ${sign}$${Math.abs(game.amount || 0).toFixed(2)}
                    </div>
                </div>
            `;
        }).join('');
    }

    // Close modal
    close() {
        if (this.modal) {
            this.modal.classList.add('fade-out');
            setTimeout(() => {
                if (this.modal && this.modal.parentNode) {
                    this.modal.remove();
                }
                this.modal = null;
                this.currentPlayer = null;
                document.body.style.overflow = '';
            }, 300);
        }
    }

    // Get currently viewed player
    getCurrentPlayer() {
        return this.currentPlayer;
    }
}