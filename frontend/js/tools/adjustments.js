class AdjustmentsManager {
    constructor(canvasManager, apiClient) {
        this.canvasManager = canvasManager;
        this.apiClient = apiClient;
        this.debounceTimer = null;
        this.currentValues = {
            brightness: 0,
            contrast: 0,
            saturation: 0,
            exposure: 0,
            highlights: 0,
            shadows: 0,
            sharpness: 0
        };
        
        this.setupSliders();
    }

    setupSliders() {
        const sliders = [
            { id: 'brightnessSlider', key: 'brightness', operation: 'brightness' },
            { id: 'contrastSlider', key: 'contrast', operation: 'contrast' },
            { id: 'saturationSlider', key: 'saturation', operation: 'saturation' },
            { id: 'exposureSlider', key: 'exposure', operation: 'exposure' },
            { id: 'highlightsSlider', key: 'highlights', operation: 'highlights_shadows' },
            { id: 'shadowsSlider', key: 'shadows', operation: 'highlights_shadows' },
            { id: 'sharpnessSlider', key: 'sharpness', operation: 'sharpness' }
        ];

        sliders.forEach(({ id, key, operation }) => {
            const slider = document.getElementById(id);
            const valueDisplay = document.getElementById(id.replace('Slider', 'Value'));

            if (slider && valueDisplay) {
                slider.addEventListener('input', (e) => {
                    const value = parseInt(e.target.value);
                    this.currentValues[key] = value;
                    this.updateValueDisplay(valueDisplay, value, key === 'exposure');
                    this.debounceApply(operation, key, value);
                });
            }
        });
    }

    updateValueDisplay(element, value, isExposure = false) {
        if (isExposure) {
            element.textContent = (value / 100).toFixed(1);
        } else {
            element.textContent = value;
        }
    }

    debounceApply(operation, key, value) {
        clearTimeout(this.debounceTimer);
        
        this.debounceTimer = setTimeout(() => {
            this.applyAdjustment(operation, key, value);
        }, 300);
    }

    async applyAdjustment(operation, key, value) {
        const imageId = this.canvasManager.getCurrentImageId();
        if (!imageId) return;

        try {
            showLoading();
            
            let parameters = {};
            
            if (operation === 'highlights_shadows') {
                parameters = {
                    highlights: this.currentValues.highlights,
                    shadows: this.currentValues.shadows
                };
            } else if (operation === 'exposure') {
                parameters = { value: value / 100.0 };
            } else {
                parameters = { value: value };
            }

            await this.apiClient.adjustImage(imageId, operation, parameters);
            
            // Reload image to show changes
            await this.canvasManager.loadImage(imageId);
            
            hideLoading();
        } catch (error) {
            hideLoading();
            console.error('Failed to apply adjustment:', error);
            showError('Failed to apply adjustment: ' + error.message);
        }
    }

    reset() {
        Object.keys(this.currentValues).forEach(key => {
            this.currentValues[key] = 0;
        });

        const sliders = [
            'brightnessSlider', 'contrastSlider', 'saturationSlider',
            'exposureSlider', 'highlightsSlider', 'shadowsSlider', 'sharpnessSlider'
        ];

        sliders.forEach(sliderId => {
            const slider = document.getElementById(sliderId);
            const valueDisplay = document.getElementById(sliderId.replace('Slider', 'Value'));
            if (slider) {
                slider.value = 0;
                if (valueDisplay) {
                    this.updateValueDisplay(valueDisplay, 0, sliderId === 'exposureSlider');
                }
            }
        });
    }
}

