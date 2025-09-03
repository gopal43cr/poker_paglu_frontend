// Utility functions for the poker leaderboard

export class Helpers {
    // Escape HTML to prevent XSS
    static escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, function(m) { return map[m]; });
    }

    // Format currency
    static formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2
        }).format(amount);
    }

    // Format date
    static formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Format simple date and time
    static formatDateTime(dateString) {
        const date = new Date(dateString);
        const formattedDate = date.toLocaleDateString();
        const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        return { date: formattedDate, time: formattedTime };
    }

    // Calculate win rate percentage
    static calculateWinRate(wins, totalGames) {
        return totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0;
    }

    // Calculate average win
    static calculateAverage(total, count) {
        return count > 0 ? (total / count).toFixed(0) : 0;
    }

    // Get color for amount (green for positive, red for negative)
    static getAmountColor(amount) {
        return amount >= 0 ? '#10b981' : '#ef4444';
    }

    // Get sign for amount (+ for positive, - for negative)
    static getAmountSign(amount) {
        return amount >= 0 ? '+' : '-';
    }

    // Format game type display
    static formatGameType(gameType) {
        if (!gameType) return 'Unknown';
        return gameType
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    // Get result icon
    static getResultIcon(result) {
        return result === 'win' ? '🏆' : '💸';
    }

    // Debounce function for search/input
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Validate form inputs
    static validateGameForm(playerName, result, amount) {
        const errors = [];

        if (!playerName || !playerName.trim()) {
            errors.push('Player name is required');
        }

        if (!result) {
            errors.push('Result is required');
        }

        if (!amount && amount !== 0) {
            errors.push('Amount is required');
        }

        if (amount < 0) {
            errors.push('Amount must be greater than or equal to 0');
        }

        return errors;
    }

    // Sort players by total winnings
    static sortPlayersByWinnings(players) {
        return Object.values(players)
            .sort((a, b) => b.totalWinnings - a.totalWinnings);
    }

    // Find player rank
    static findPlayerRank(players, playerName) {
        const sorted = this.sortPlayersByWinnings(players);
        return sorted.findIndex(p => p.name === playerName) + 1;
    }

    // Generate loading HTML
    static getLoadingHTML(text = 'Loading...') {
        return `<div class="loading"></div> ${text}`;
    }

    // Add keyboard shortcuts
    static addKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl+R for refresh (prevent default browser refresh)
            if (e.ctrlKey && e.key === 'r') {
                e.preventDefault();
                if (window.pokerApp && window.pokerApp.refresh) {
                    window.pokerApp.refresh();
                }
            }
            
            // ESC key to close modals
            if (e.key === 'Escape') {
                if (window.playerModal && window.playerModal.close) {
                    window.playerModal.close();
                }
            }
        });
    }

    // Handle click outside modal
    static handleModalClickOutside() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('player-modal')) {
                if (window.playerModal && window.playerModal.close) {
                    window.playerModal.close();
                }
            }
        });
    }

    // Local storage helpers (for future use)
    static setLocalStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.warn('LocalStorage not available:', e);
        }
    }

    static getLocalStorage(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.warn('LocalStorage not available:', e);
            return defaultValue;
        }
    }

    // Performance helpers
    static throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // Initialize common functionality
    static init() {
        this.addKeyboardShortcuts();
        this.handleModalClickOutside();
    }
}