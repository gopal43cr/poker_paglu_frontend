// Game form component for adding new games

import { Helpers } from '../utils/helpers.js';

export class GameFormComponent {
    constructor() {
        this.form = document.getElementById('gameForm');
        this.recentGamesContainer = document.getElementById('recentGames');
        this.showingAllGames = false;
        this.bindEvents();
    }

    // Bind form events
    bindEvents() {
        if (this.form) {
            this.form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleFormSubmit();
            });
        }
    }

    // Handle form submission
    async handleFormSubmit() {
        const formData = this.getFormData();
        const errors = Helpers.validateGameForm(formData.playerName, formData.result, formData.amount);

        if (errors.length > 0) {
            window.notifications.error(errors[0]);
            return;
        }

        try {
            await window.pokerApp.addGame(formData);
        } catch (error) {
            console.error('Error submitting form:', error);
        }
    }

    // Get form data
    getFormData() {
        return {
            playerName: document.getElementById('playerName')?.value.trim() || '',
            result: document.getElementById('gameResult')?.value || '',
            amount: parseFloat(document.getElementById('amount')?.value || 0),
            gameType: "Texas hold'em"
        };
    }

    // Reset form
    reset() {
        if (this.form) {
            this.form.reset();
        }
    }

    // Set loading state
    setLoading(loading) {
        const submitBtn = this.form?.querySelector('.btn');
        if (!submitBtn) return;

        if (loading) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = Helpers.getLoadingHTML('Recording...');
        } else {
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Record Game';
        }
    }

    // Render recent games
    renderRecentGames(games) {
        if (!this.recentGamesContainer) return;

        if (games.length === 0) {
            this.renderEmptyGames();
            return;
        }

        const gamesToShow = this.showingAllGames ? games : games.slice(0, 5);
        const hasMoreGames = games.length > 5;

        const gamesHTML = this.createGamesHTML(gamesToShow);
        const buttonHTML = this.createLoadMoreButton(hasMoreGames);

        this.recentGamesContainer.innerHTML = gamesHTML + buttonHTML;
        this.bindLoadMoreEvents();
    }

    // Render empty games state
    renderEmptyGames() {
        this.recentGamesContainer.innerHTML = '<p style="color: #64748b; text-align: center; padding: 20px;">No games yet</p>';
    }

    // Create HTML for games list
    createGamesHTML(games) {
        return games.map(game => {
            const { date, time } = Helpers.formatDateTime(game.date || game.createdAt);
            const resultIcon = Helpers.getResultIcon(game.result);
            const amountColor = Helpers.getAmountColor(game.amount || 0);
            const sign = Helpers.getAmountSign(game.amount || 0);
            const gameTypeFormatted = Helpers.formatGameType(game.gameType);

            return `
                <div class="game-entry">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <strong>${resultIcon} ${Helpers.escapeHtml(game.playerName || 'Unknown')}</strong>
                            <span style="margin-left: 10px; color: #94a3b8;">${gameTypeFormatted}</span>
                        </div>
                        <div style="color: ${amountColor}; font-weight: 600;">
                            ${sign}$${Math.abs(game.amount || 0).toFixed(2)}
                        </div>
                    </div>
                    <div class="game-date">${date} at ${time}</div>
                </div>
            `;
        }).join('');
    }

    // Create load more/less button
    createLoadMoreButton(hasMoreGames) {
        if (!hasMoreGames) return '';

        const buttonText = this.showingAllGames 
            ? 'Show Less' 
            : `Load More (${this.getTotalGames() - 5} more)`;

        const buttonId = this.showingAllGames ? 'showLessBtn' : 'loadMoreBtn';

        return `
            <div style="text-align: center; margin-top: 15px;">
                <button id="${buttonId}" style="
                    background: linear-gradient(45deg, #6366f1, #8b5cf6);
                    color: white;
                    border: none;
                    padding: 8px 16px;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 14px;
                    font-weight: 500;
                    transition: all 0.2s ease;
                " onmouseover="this.style.transform='translateY(-1px)'; this.style.boxShadow='0 4px 12px rgba(99, 102, 241, 0.3)'" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='none'">
                    ${buttonText}
                </button>
            </div>
        `;
    }

    // Bind load more button events
    bindLoadMoreEvents() {
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        const showLessBtn = document.getElementById('showLessBtn');

        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => {
                this.showingAllGames = true;
                window.pokerApp.renderRecentGames();
            });
        }

        if (showLessBtn) {
            showLessBtn.addEventListener('click', () => {
                this.showingAllGames = false;
                window.pokerApp.renderRecentGames();
                // Scroll to recent games section
                this.recentGamesContainer.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'start' 
                });
            });
        }
    }

    // Get total games count (this would be set by the main app)
    getTotalGames() {
        return window.pokerApp?.games?.length || 0;
    }

    // Reset showing all games when new game is added
    resetView() {
        this.showingAllGames = false;
    }
}