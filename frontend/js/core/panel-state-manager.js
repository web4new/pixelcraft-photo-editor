/**
 * Panel State Manager - Persists UI state across panel switches
 */
class PanelStateManager {
    constructor() {
        this.states = {};
        this.loadFromStorage();
    }

    /**
     * Save state for a panel
     */
    savePanelState(panelName, state) {
        this.states[panelName] = state;
        this.saveToStorage();
    }

    /**
     * Get state for a panel
     */
    getPanelState(panelName) {
        return this.states[panelName] || null;
    }

    /**
     * Clear state for a panel
     */
    clearPanelState(panelName) {
        delete this.states[panelName];
        this.saveToStorage();
    }

    /**
     * Clear all states
     */
    clearAll() {
        this.states = {};
        this.saveToStorage();
    }

    /**
     * Save to localStorage
     */
    saveToStorage() {
        try {
            localStorage.setItem('panelStates', JSON.stringify(this.states));
        } catch (e) {
            console.warn('Failed to save panel states to localStorage:', e);
        }
    }

    /**
     * Load from localStorage
     */
    loadFromStorage() {
        try {
            const stored = localStorage.getItem('panelStates');
            if (stored) {
                this.states = JSON.parse(stored);
            }
        } catch (e) {
            console.warn('Failed to load panel states from localStorage:', e);
            this.states = {};
        }
    }
}

window.PanelStateManager = PanelStateManager;

