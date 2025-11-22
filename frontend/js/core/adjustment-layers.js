/**
 * Adjustment Layers System - Non-destructive editing
 * Stores adjustments as parameters, not overwriting original image
 */
class AdjustmentLayers {
    constructor() {
        this.adjustments = [];
        this.imageProcessor = new ImageProcessor();
    }

    /**
     * Add or update an adjustment
     */
    addAdjustment(type, value, highlights = null, shadows = null) {
        // Remove existing adjustment of same type
        this.adjustments = this.adjustments.filter(adj => adj.type !== type);
        
        // Add new adjustment
        const adjustment = { type, value };
        if (highlights !== null) adjustment.highlights = highlights;
        if (shadows !== null) adjustment.shadows = shadows;
        
        this.adjustments.push(adjustment);
        
        // Save to localStorage
        this.saveToStorage();
    }

    /**
     * Remove an adjustment
     */
    removeAdjustment(type) {
        this.adjustments = this.adjustments.filter(adj => adj.type !== type);
        this.saveToStorage();
    }

    /**
     * Get all adjustments
     */
    getAdjustments() {
        return [...this.adjustments];
    }

    /**
     * Get adjustment value by type
     */
    getAdjustmentValue(type) {
        const adj = this.adjustments.find(a => a.type === type);
        return adj ? (adj.value || 0) : 0;
    }

    /**
     * Clear all adjustments
     */
    clear() {
        this.adjustments = [];
        this.saveToStorage();
    }

    /**
     * Apply all adjustments to image data
     */
    applyToImageData(imageData) {
        if (this.adjustments.length === 0) {
            return imageData;
        }
        
        return this.imageProcessor.applyAdjustments(imageData, this.adjustments);
    }

    /**
     * Save adjustments to localStorage
     */
    saveToStorage() {
        try {
            localStorage.setItem('adjustmentLayers', JSON.stringify(this.adjustments));
        } catch (e) {
            console.warn('Failed to save adjustments to localStorage:', e);
        }
    }

    /**
     * Load adjustments from localStorage
     */
    loadFromStorage() {
        try {
            const stored = localStorage.getItem('adjustmentLayers');
            if (stored) {
                this.adjustments = JSON.parse(stored);
            }
        } catch (e) {
            console.warn('Failed to load adjustments from localStorage:', e);
            this.adjustments = [];
        }
    }

    /**
     * Export adjustments as JSON
     */
    export() {
        return JSON.stringify(this.adjustments);
    }

    /**
     * Import adjustments from JSON
     */
    import(jsonString) {
        try {
            this.adjustments = JSON.parse(jsonString);
            this.saveToStorage();
        } catch (e) {
            console.error('Failed to import adjustments:', e);
        }
    }
}

window.AdjustmentLayers = AdjustmentLayers;

