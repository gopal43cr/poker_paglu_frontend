// Notification system for user feedback

export class NotificationManager {
    constructor() {
        this.createStyles();
    }

    // Create necessary CSS animations if not present
    createStyles() {
        if (!document.querySelector('#notification-animations')) {
            const style = document.createElement('style');
            style.id = 'notification-animations';
            style.textContent = `
                .notification {
                    animation: slideIn 0.3s ease-out;
                }
                
                .notification.slide-out {
                    animation: slideOut 0.3s ease-out;
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Show notification
    show(message, type = 'success', duration = 4000) {
        // Remove any existing notifications
        this.removeExisting();

        const notification = this.createNotificationElement(message, type);
        document.body.appendChild(notification);

        // Auto remove after duration
        if (duration > 0) {
            setTimeout(() => {
                this.remove(notification);
            }, duration);
        }

        // Allow manual removal by clicking
        notification.addEventListener('click', () => {
            this.remove(notification);
        });

        return notification;
    }

    // Create notification element
    createNotificationElement(message, type) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        
        const bgColor = type === 'success' 
            ? 'linear-gradient(45deg, #10b981, #059669)' 
            : 'linear-gradient(45deg, #ef4444, #dc2626)';
        const shadowColor = type === 'success' 
            ? 'rgba(16, 185, 129, 0.3)' 
            : 'rgba(239, 68, 68, 0.3)';
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${bgColor};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            z-index: 1000;
            font-weight: 600;
            box-shadow: 0 4px 12px ${shadowColor};
            max-width: 300px;
            word-wrap: break-word;
            cursor: pointer;
        `;
        
        notification.textContent = message;
        return notification;
    }

    // Remove notification with animation
    remove(notification) {
        if (notification && notification.parentNode) {
            notification.classList.add('slide-out');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }
    }

    // Remove all existing notifications
    removeExisting() {
        const existing = document.querySelector('.notification');
        if (existing) {
            this.remove(existing);
        }
    }

    // Convenience methods
    success(message, duration) {
        return this.show(message, 'success', duration);
    }

    error(message, duration) {
        return this.show(message, 'error', duration);
    }

    info(message, duration) {
        return this.show(message, 'info', duration);
    }
}