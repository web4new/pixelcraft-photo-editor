class HeaderManager {
    constructor() {
        this.currentProjectName = 'Untitled';
        this.currentFilename = '';
        this.autosaveInterval = null;
        this.lastSaveTime = null;
        this.isSaving = false;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.startAutosave();
    }

    setupEventListeners() {
        // Back button
        document.getElementById('backBtn')?.addEventListener('click', () => {
            if (confirm('Are you sure you want to leave? Unsaved changes will be lost.')) {
                window.location.href = 'index.html';
            }
        });

        // Export button
        document.getElementById('headerExportBtn')?.addEventListener('click', () => {
            if (window.exportManager) {
                window.exportManager.openExportModal();
            }
        });

        // Mobile export button
        document.getElementById('mobileExportBtn')?.addEventListener('click', () => {
            if (window.exportManager) {
                window.exportManager.openExportModal();
            }
        });

        // Share button
        document.getElementById('shareBtn')?.addEventListener('click', () => {
            this.shareProject();
        });

        // Notifications
        document.getElementById('notificationsBtn')?.addEventListener('click', () => {
            this.toggleNotifications();
        });

        // Account
        document.getElementById('accountBtn')?.addEventListener('click', () => {
            this.showAccountMenu();
        });
    }

    setProjectName(name) {
        this.currentProjectName = name;
        const projectNameEl = document.getElementById('projectName');
        if (projectNameEl) {
            projectNameEl.textContent = name;
        }
    }

    setFilename(filename) {
        this.currentFilename = filename;
        const filenameEl = document.getElementById('currentFilename');
        if (filenameEl) {
            filenameEl.textContent = filename;
        }
    }

    updateAutosaveStatus(status) {
        const statusEl = document.getElementById('autosaveStatus');
        const iconEl = document.getElementById('autosaveIcon');
        const textEl = document.getElementById('autosaveText');
        
        if (!statusEl) return;

        statusEl.classList.remove('saving', 'saved', 'error');

        switch(status) {
            case 'saving':
                this.isSaving = true;
                statusEl.classList.add('saving');
                if (iconEl) iconEl.className = 'fas fa-spinner';
                if (textEl) textEl.textContent = 'Saving...';
                break;
            case 'saved':
                this.isSaving = false;
                this.lastSaveTime = new Date();
                statusEl.classList.add('saved');
                if (iconEl) iconEl.className = 'fas fa-check-circle';
                if (textEl) textEl.textContent = 'Saved';
                this.updateFooterAutosave('saved');
                break;
            case 'error':
                statusEl.classList.add('error');
                if (iconEl) iconEl.className = 'fas fa-exclamation-circle';
                if (textEl) textEl.textContent = 'Save failed';
                break;
        }
    }

    updateFooterAutosave(status) {
        const footerEl = document.getElementById('footerAutosave');
        if (!footerEl) return;

        const icon = footerEl.querySelector('i');
        const text = footerEl.querySelector('span');

        if (status === 'saved') {
            if (icon) icon.className = 'fas fa-check-circle';
            if (text) text.textContent = 'Autosaved';
        } else if (status === 'saving') {
            if (icon) icon.className = 'fas fa-spinner';
            if (text) text.textContent = 'Saving...';
        }
    }

    startAutosave() {
        // Autosave every 30 seconds
        this.autosaveInterval = setInterval(() => {
            this.performAutosave();
        }, 30000);
    }

    async performAutosave() {
        if (this.isSaving || !window.canvasManager) return;

        const imageId = window.canvasManager.getCurrentImageId();
        if (!imageId) return;

        try {
            this.updateAutosaveStatus('saving');
            this.updateFooterAutosave('saving');

            // Get current canvas data
            const canvas = document.getElementById('mainCanvas');
            if (!canvas) return;

            canvas.toBlob(async (blob) => {
                if (!blob) return;

                const formData = new FormData();
                formData.append('file', blob, 'edited.png');

                try {
                    await fetch(`${API_BASE_URL}/api/images/${imageId}`, {
                        method: 'PUT',
                        body: formData
                    });

                    this.updateAutosaveStatus('saved');
                } catch (error) {
                    console.error('Autosave failed:', error);
                    this.updateAutosaveStatus('error');
                }
            }, 'image/png');
        } catch (error) {
            console.error('Autosave error:', error);
            this.updateAutosaveStatus('error');
        }
    }

    shareProject() {
        // Share functionality
        if (navigator.share) {
            navigator.share({
                title: 'Check out my edited image!',
                text: 'I edited this image using PixelCraft Photo Editor',
                url: window.location.href
            }).catch(err => console.log('Error sharing:', err));
        } else {
            // Fallback: copy to clipboard
            navigator.clipboard.writeText(window.location.href).then(() => {
                alert('Link copied to clipboard!');
            });
        }
    }

    toggleNotifications() {
        // Notification panel (to be implemented)
        console.log('Toggle notifications');
    }

    showAccountMenu() {
        // Account menu (to be implemented)
        console.log('Show account menu');
    }

    destroy() {
        if (this.autosaveInterval) {
            clearInterval(this.autosaveInterval);
        }
    }
}

// Initialize header manager
let headerManager;
document.addEventListener('DOMContentLoaded', () => {
    headerManager = new HeaderManager();
    window.headerManager = headerManager;
});

