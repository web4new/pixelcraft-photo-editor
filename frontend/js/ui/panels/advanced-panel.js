class AdvancedPanel {
    constructor() {
        this.autoEnhanceStrength = 50;
    }

    render() {
        const panel = document.createElement('div');
        panel.className = 'panel-content-wrapper';
        
        panel.innerHTML = `
            <div class="panel-header-custom">
                <h3>Advanced</h3>
                <div class="panel-header-actions">
                    <button class="btn-icon" title="Help">
                        <i class="fas fa-question-circle"></i>
                    </button>
                </div>
            </div>
            <div class="panel-body">
                <div class="advanced-section">
                    <h4 style="font-size: 0.875rem; margin-bottom: 0.75rem;">Auto Enhance</h4>
                    <div class="slider-group">
                        <label>Strength</label>
                        <div class="slider-container">
                            <input type="range" id="autoEnhanceStrength" min="0" max="100" value="${this.autoEnhanceStrength}" class="slider">
                            <span class="slider-value" id="autoEnhanceStrengthValue">${this.autoEnhanceStrength}%</span>
                        </div>
                    </div>
                    <button class="btn-primary" id="autoEnhanceBtn" style="width: 100%; margin-top: 1rem;">
                        <i class="fas fa-magic"></i> Auto Enhance
                    </button>
                </div>
                <div class="advanced-section" style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--border-color);">
                    <h4 style="font-size: 0.875rem; margin-bottom: 0.75rem;">Background Removal</h4>
                    <p style="font-size: 0.75rem; color: var(--text-secondary); margin-bottom: 1rem;">
                        Remove background using AI. This may take a few moments.
                    </p>
                    <div class="bg-removal-options" style="margin-bottom: 1rem;">
                        <label>
                            <input type="radio" name="bgRemoval" value="auto" checked>
                            Auto (Recommended)
                        </label>
                        <label>
                            <input type="radio" name="bgRemoval" value="manual">
                            Manual Selection
                        </label>
                    </div>
                    <button class="btn-primary" id="removeBackgroundBtn" style="width: 100%;">
                        <i class="fas fa-cut"></i> Remove Background
                    </button>
                </div>
                <div class="advanced-section" style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--border-color);">
                    <h4 style="font-size: 0.875rem; margin-bottom: 0.75rem;">Batch Operations</h4>
                    <p style="font-size: 0.75rem; color: var(--text-secondary); margin-bottom: 1rem;">
                        Apply operations to multiple images.
                    </p>
                    <button class="btn-secondary" id="batchProcessBtn" style="width: 100%;">
                        <i class="fas fa-layer-group"></i> Batch Process
                    </button>
                </div>
            </div>
            <div class="panel-footer">
                <button class="btn-secondary">Cancel</button>
                <button class="btn-primary">Apply</button>
            </div>
        `;

        this.setupEventListeners(panel);
        return panel;
    }

    setupEventListeners(panel) {
        // Auto enhance strength
        const strengthSlider = panel.querySelector('#autoEnhanceStrength');
        const strengthValue = panel.querySelector('#autoEnhanceStrengthValue');
        if (strengthSlider && strengthValue) {
            strengthSlider.addEventListener('input', (e) => {
                this.autoEnhanceStrength = parseInt(e.target.value);
                strengthValue.textContent = `${this.autoEnhanceStrength}%`;
            });
        }

        // Auto enhance button
        panel.querySelector('#autoEnhanceBtn')?.addEventListener('click', async () => {
            await this.performAutoEnhance();
        });

        // Remove background
        panel.querySelector('#removeBackgroundBtn')?.addEventListener('click', async () => {
            await this.removeBackground();
        });

        // Batch process
        panel.querySelector('#batchProcessBtn')?.addEventListener('click', () => {
            this.showBatchProcess();
        });
    }

    async performAutoEnhance() {
        if (!window.canvasManager) return;
        
        const imageId = window.canvasManager.getCurrentImageId();
        if (!imageId) return;

        try {
            showLoading();
            await window.apiClient.autoEnhance(imageId);
            await window.canvasManager.loadImage(imageId);
            
            // CRITICAL: Ensure canvas fits after auto-enhance
            if (window.canvasManager) {
                window.canvasManager.fitToCanvas();
                window.canvasManager.updateCanvas();
            }
            
            if (window.historyManager) {
                window.historyManager.saveState();
            }
            hideLoading();
        } catch (error) {
            hideLoading();
            console.error('Failed to auto enhance:', error);
            showError('Failed to auto enhance: ' + error.message);
        }
    }

    async removeBackground() {
        if (!window.canvasManager) return;
        
        const imageId = window.canvasManager.getCurrentImageId();
        if (!imageId) return;

        if (!confirm('Remove background? This may take a moment.')) {
            return;
        }

        try {
            showLoading();
            await window.apiClient.removeBackground(imageId);
            await window.canvasManager.loadImage(imageId);
            
            // CRITICAL: Ensure canvas fits after background removal
            if (window.canvasManager) {
                window.canvasManager.fitToCanvas();
                window.canvasManager.updateCanvas();
            }
            
            if (window.historyManager) {
                window.historyManager.saveState();
            }
            hideLoading();
        } catch (error) {
            hideLoading();
            console.error('Failed to remove background:', error);
            showError('Failed to remove background: ' + error.message);
        }
    }

    showBatchProcess() {
        // Batch process dialog (to be implemented)
        alert('Batch processing feature coming soon!');
    }
}

window.AdvancedPanel = AdvancedPanel;

