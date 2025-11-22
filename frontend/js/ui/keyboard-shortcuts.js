class KeyboardShortcutsManager {
    constructor() {
        this.keysPressed = new Set();
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.handleKeyDown(e);
        });

        document.addEventListener('keyup', (e) => {
            this.handleKeyUp(e);
        });

        // Prevent default browser shortcuts when needed
        document.addEventListener('keydown', (e) => {
            // Prevent Ctrl+S default save
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                this.saveProject();
            }
        });
    }

    handleKeyDown(e) {
        // Don't trigger shortcuts when typing in inputs
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }

        const key = e.key.toLowerCase();
        const ctrl = e.ctrlKey || e.metaKey;
        const shift = e.shiftKey;

        // Panel toggles
        if (!ctrl && !shift) {
            switch(key) {
                case 'a':
                    e.preventDefault();
                    this.toggleGroup('adjustments');
                    break;
                case 'f':
                    e.preventDefault();
                    this.toggleGroup('filters');
                    break;
                case 'c':
                    e.preventDefault();
                    this.toggleGroup('crop');
                    break;
                case 'z':
                    e.preventDefault();
                    this.toggleGroup('zoom');
                    break;
                case 'escape':
                    e.preventDefault();
                    this.closePanel();
                    break;
            }
        }

        // Hold O for before/after
        if (key === 'o' && !ctrl && !shift) {
            e.preventDefault();
            this.startBeforeAfter();
        }

        // Hold Space for pan
        if (key === ' ' && !ctrl && !shift) {
            e.preventDefault();
            this.startPan();
        }

        // Undo/Redo
        if (ctrl && !shift && key === 'z') {
            e.preventDefault();
            if (window.historyManager) {
                window.historyManager.undo();
            }
        }

        if (ctrl && shift && key === 'z') {
            e.preventDefault();
            if (window.historyManager) {
                window.historyManager.redo();
            }
        }

        // Save
        if (ctrl && key === 's') {
            e.preventDefault();
            this.saveProject();
        }
    }

    handleKeyUp(e) {
        const key = e.key.toLowerCase();

        // Release O
        if (key === 'o') {
            this.stopBeforeAfter();
        }

        // Release Space
        if (key === ' ') {
            this.stopPan();
        }
    }

    toggleGroup(groupName) {
        if (window.functionalGroupsManager) {
            const currentGroup = window.functionalGroupsManager.getActiveGroup();
            if (currentGroup === groupName) {
                window.functionalGroupsManager.togglePanel();
            } else {
                window.functionalGroupsManager.selectGroup(groupName);
            }
        }
    }

    closePanel() {
        if (window.rightPanelManager) {
            window.rightPanelManager.closePanel();
        }
        if (window.functionalGroupsManager) {
            window.functionalGroupsManager.activeGroup = null;
            window.functionalGroupsManager.deactivateGroup(window.functionalGroupsManager.activeGroup);
        }
    }

    startBeforeAfter() {
        if (window.canvasInteractions) {
            window.canvasInteractions.showBeforeAfter();
        }
    }

    stopBeforeAfter() {
        if (window.canvasInteractions) {
            window.canvasInteractions.hideBeforeAfter();
        }
    }

    startPan() {
        if (window.canvasInteractions) {
            window.canvasInteractions.enablePan();
        }
    }

    stopPan() {
        if (window.canvasInteractions) {
            window.canvasInteractions.disablePan();
        }
    }

    saveProject() {
        if (window.headerManager) {
            window.headerManager.performAutosave();
        }
    }
}

// Initialize keyboard shortcuts manager
let keyboardShortcutsManager;
document.addEventListener('DOMContentLoaded', () => {
    keyboardShortcutsManager = new KeyboardShortcutsManager();
    window.keyboardShortcutsManager = keyboardShortcutsManager;
});

