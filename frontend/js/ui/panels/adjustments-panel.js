class AdjustmentsPanel {
    constructor() {
        this.values = {
            brightness: 0,
            contrast: 0,
            saturation: 0,
            exposure: 0,
            highlights: 0,
            shadows: 0,
            temperature: 0,
            tint: 0,
            blur: 0
        };
        this.preset = 'custom';
        this.createAdjustmentLayer = false;
        
        // Initialize adjustment layers system
        if (!window.adjustmentLayers) {
            window.adjustmentLayers = new AdjustmentLayers();
            window.adjustmentLayers.loadFromStorage();
        }
        
        // Initialize panel state manager
        if (!window.panelStateManager) {
            window.panelStateManager = new PanelStateManager();
        }
        
        // Load saved state
        this.loadState();
        
        // Initialize image processor
        if (!window.imageProcessor) {
            window.imageProcessor = new ImageProcessor();
        }
        
        // Auto-apply debounce timer
        this.autoApplyTimer = null;
    }

    render() {
        const panel = document.createElement('div');
        panel.className = 'panel-content-wrapper';
        
        panel.innerHTML = `
            <div class="panel-header-custom">
                <h3>Adjustments</h3>
                <div class="panel-header-actions">
                    <select id="adjustmentsPreset" class="input-field" style="width: auto; margin-right: 0.5rem;">
                        <option value="custom">Custom</option>
                        <option value="auto">Auto</option>
                        <option value="portrait">Portrait</option>
                        <option value="landscape">Landscape</option>
                        <option value="film">Film</option>
                    </select>
                    <button class="btn-icon" id="resetAdjustments" title="Reset">
                        <i class="fas fa-undo"></i>
                    </button>
                </div>
            </div>
            <div class="panel-preview" id="adjustmentsPreview">
                <canvas id="adjustmentsPreviewCanvas" style="width: 100%; height: auto; max-height: 150px; border-radius: 8px; background: var(--bg-darker);"></canvas>
            </div>
            <div class="panel-body">
                <div class="slider-group">
                    <label>Brightness</label>
                    <div class="slider-container">
                        <input type="range" id="adjBrightness" min="-100" max="100" value="0" class="slider">
                        <span class="slider-value" id="adjBrightnessValue">0</span>
                    </div>
                </div>
                <div class="slider-group">
                    <label>Contrast</label>
                    <div class="slider-container">
                        <input type="range" id="adjContrast" min="-100" max="100" value="0" class="slider">
                        <span class="slider-value" id="adjContrastValue">0</span>
                    </div>
                </div>
                <div class="slider-group">
                    <label>Saturation</label>
                    <div class="slider-container">
                        <input type="range" id="adjSaturation" min="-100" max="100" value="0" class="slider">
                        <span class="slider-value" id="adjSaturationValue">0</span>
                    </div>
                </div>
                <div class="slider-group">
                    <label>Exposure</label>
                    <div class="slider-container">
                        <input type="range" id="adjExposure" min="-200" max="200" value="0" step="10" class="slider">
                        <span class="slider-value" id="adjExposureValue">0.0</span>
                    </div>
                </div>
                <div class="slider-group">
                    <label>Highlights</label>
                    <div class="slider-container">
                        <input type="range" id="adjHighlights" min="-100" max="100" value="0" class="slider">
                        <span class="slider-value" id="adjHighlightsValue">0</span>
                    </div>
                </div>
                <div class="slider-group">
                    <label>Shadows</label>
                    <div class="slider-container">
                        <input type="range" id="adjShadows" min="-100" max="100" value="0" class="slider">
                        <span class="slider-value" id="adjShadowsValue">0</span>
                    </div>
                </div>
                <div class="slider-group">
                    <label>Temperature</label>
                    <div class="slider-container">
                        <input type="range" id="adjTemperature" min="-100" max="100" value="0" class="slider">
                        <span class="slider-value" id="adjTemperatureValue">0</span>
                    </div>
                </div>
                <div class="slider-group">
                    <label>Tint</label>
                    <div class="slider-container">
                        <input type="range" id="adjTint" min="-100" max="100" value="0" class="slider">
                        <span class="slider-value" id="adjTintValue">0</span>
                    </div>
                </div>
                <div class="slider-group">
                    <label>Blur</label>
                    <div class="slider-container">
                        <input type="range" id="adjBlur" min="0" max="100" value="0" class="slider">
                        <span class="slider-value" id="adjBlurValue">0</span>
                    </div>
                </div>
                <div class="option-group" style="margin-top: 1rem;">
                    <label>
                        <input type="checkbox" id="createAdjustmentLayer">
                        Create adjustment layer (non-destructive)
                    </label>
                </div>
            </div>
            <div class="panel-footer">
                <button class="btn-secondary" id="revertAdjustments">Reset</button>
            </div>
        `;

        // Restore slider values from state
        this.updateSliders();
        
        this.setupEventListeners(panel);
        this.updatePreview(panel);
        return panel;
    }

    setupEventListeners(panel) {
        // Preset dropdown
        const presetSelect = panel.querySelector('#adjustmentsPreset');
        presetSelect?.addEventListener('change', (e) => {
            this.applyPreset(e.target.value);
        });

        // Sliders
        const sliders = [
            { id: 'adjBrightness', key: 'brightness' },
            { id: 'adjContrast', key: 'contrast' },
            { id: 'adjSaturation', key: 'saturation' },
            { id: 'adjExposure', key: 'exposure' },
            { id: 'adjHighlights', key: 'highlights' },
            { id: 'adjShadows', key: 'shadows' },
            { id: 'adjTemperature', key: 'temperature' },
            { id: 'adjTint', key: 'tint' },
            { id: 'adjBlur', key: 'blur' }
        ];

        // Fast preview using CSS filters for smooth real-time updates
        let previewFrame = null;
        let previewPending = false;
        let finalApplyTimer = null;
        
        const fastPreview = () => {
            // Cancel any pending final apply
            if (finalApplyTimer) {
                clearTimeout(finalApplyTimer);
            }
            
            // Cancel any pending preview frame
            if (previewFrame) {
                cancelAnimationFrame(previewFrame);
            }
            
            if (!previewPending) {
                previewPending = true;
                previewFrame = requestAnimationFrame(() => {
                    this.applyFastPreview();
                    previewPending = false;
                });
            }
            
            // Schedule final high-quality apply after user stops dragging (debounced)
            finalApplyTimer = setTimeout(() => {
                this.applyPreview();
            }, 300);
        };

        sliders.forEach(({ id, key }) => {
            const slider = panel.querySelector(`#${id}`);
            const valueDisplay = panel.querySelector(`#${id}Value`);
            
            if (slider && valueDisplay) {
                // Handle both input (desktop) and touch events (mobile)
                const handleSliderChange = (e) => {
                    const value = parseInt(e.target.value);
                    this.values[key] = key === 'exposure' ? value / 100.0 : value;
                    valueDisplay.textContent = key === 'exposure' ? (value / 100.0).toFixed(1) : value;
                    
                    // Save state
                    this.saveState();
                    
                    // Auto-apply adjustment (non-destructive)
                    this.autoApplyAdjustment(key, this.values[key]);
                    
                    // Fast real-time preview using CSS filters
                    fastPreview();
                };
                
                // Desktop: input event
                slider.addEventListener('input', handleSliderChange);
                
                // Mobile: touch events for better responsiveness
                slider.addEventListener('touchstart', (e) => {
                    e.stopPropagation();
                }, { passive: true });
                
                slider.addEventListener('touchmove', (e) => {
                    e.stopPropagation();
                    handleSliderChange(e);
                }, { passive: true });
                
                slider.addEventListener('touchend', (e) => {
                    e.stopPropagation();
                    handleSliderChange(e);
                }, { passive: true });
            }
        });

        // Reset button
        panel.querySelector('#resetAdjustments')?.addEventListener('click', () => {
            this.reset();
        });

        // Revert button (same as reset)
        panel.querySelector('#revertAdjustments')?.addEventListener('click', () => {
            this.reset();
        });
    }

    applyPreset(preset) {
        this.preset = preset;
        
        switch(preset) {
            case 'auto':
                this.values = { brightness: 10, contrast: 15, saturation: 5, exposure: 0, highlights: -10, shadows: 10, temperature: 0, tint: 0, blur: 0 };
                break;
            case 'portrait':
                this.values = { brightness: 5, contrast: 10, saturation: -5, exposure: 0, highlights: -15, shadows: 15, temperature: 10, tint: 5, blur: 0 };
                break;
            case 'landscape':
                this.values = { brightness: 5, contrast: 20, saturation: 15, exposure: 0, highlights: -5, shadows: 5, temperature: -5, tint: 0, blur: 0 };
                break;
            case 'film':
                this.values = { brightness: 0, contrast: 25, saturation: -20, exposure: 0, highlights: -20, shadows: 10, temperature: 15, tint: 5, blur: 0 };
                break;
            default:
                this.values = { brightness: 0, contrast: 0, saturation: 0, exposure: 0, highlights: 0, shadows: 0, temperature: 0, tint: 0, blur: 0 };
        }
        
        this.updateSliders();
        
        // Auto-apply all adjustments from preset
        Object.keys(this.values).forEach(key => {
            if (this.values[key] !== 0) {
                this.autoApplyAdjustment(key, this.values[key]);
            }
        });
        
        // Save state
        this.saveState();
    }

    updateSliders() {
        Object.keys(this.values).forEach(key => {
            const slider = document.getElementById(`adj${key.charAt(0).toUpperCase() + key.slice(1)}`);
            const valueDisplay = document.getElementById(`adj${key.charAt(0).toUpperCase() + key.slice(1)}Value`);
            
            if (slider) {
                const value = key === 'exposure' ? this.values[key] * 100 : this.values[key];
                slider.value = value;
                if (valueDisplay) {
                    valueDisplay.textContent = key === 'exposure' ? this.values[key].toFixed(1) : value;
                }
            }
        });
    }

    reset() {
        this.values = { brightness: 0, contrast: 0, saturation: 0, exposure: 0, highlights: 0, shadows: 0, temperature: 0, tint: 0, blur: 0 };
        this.updateSliders();
        this.apply();
    }

    /**
     * Auto-apply adjustment (non-destructive)
     */
    autoApplyAdjustment(type, value) {
        // Clear existing timer
        if (this.autoApplyTimer) {
            clearTimeout(this.autoApplyTimer);
        }
        
        // Debounce auto-apply (reduced to 100ms for faster response)
        this.autoApplyTimer = setTimeout(() => {
            if (!window.adjustmentLayers || !window.canvasManager) return;
            
            // Update adjustment layer
            if (type === 'highlights' || type === 'shadows') {
                // Highlights and shadows are applied together
                window.adjustmentLayers.addAdjustment('highlights_shadows', 0, 
                    this.values.highlights, this.values.shadows);
            } else {
                window.adjustmentLayers.addAdjustment(type, value);
            }
            
            // Re-render canvas with all adjustments
            this.renderCanvas();
            
            // Save to history
            if (window.historyManager) {
                window.historyManager.saveState();
            }
        }, 100);
    }
    
    /**
     * Render canvas with all adjustments applied
     */
    renderCanvas() {
        if (!window.canvasManager || !window.canvasManager.image || !window.imageProcessor) return;
        
        const canvas = window.canvasManager.canvas;
        const ctx = window.canvasManager.ctx;
        const container = canvas.parentElement;
        
        if (!container) return;
        
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        
        if (containerWidth === 0 || containerHeight === 0) {
            setTimeout(() => this.renderCanvas(), 100);
            return;
        }
        
        // Ensure canvas size matches container
        // CRITICAL: Use fixed canvas size, don't change it
        if (window.canvasManager._fixedCanvasWidth && window.canvasManager._fixedCanvasHeight) {
            canvas.width = window.canvasManager._fixedCanvasWidth;
            canvas.height = window.canvasManager._fixedCanvasHeight;
        } else {
            // Fallback: only set if not already set
            if (canvas.width === 0 || canvas.height === 0) {
                canvas.width = containerWidth;
                canvas.height = containerHeight;
            }
        }
        
        // Get original image data
        // Use current image (which may have been cropped) - ensure originalImageData is up to date
        if (!window.canvasManager.originalImageData) {
            // Store original image data
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = window.canvasManager.image.width;
            tempCanvas.height = window.canvasManager.image.height;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.drawImage(window.canvasManager.image, 0, 0);
            window.canvasManager.originalImageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
        } else {
            // Check if originalImageData matches current image dimensions (in case image was cropped)
            const currentImg = window.canvasManager.image;
            if (window.canvasManager.originalImageData.width !== currentImg.width ||
                window.canvasManager.originalImageData.height !== currentImg.height) {
                // Update originalImageData to match current image
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = currentImg.width;
                tempCanvas.height = currentImg.height;
                const tempCtx = tempCanvas.getContext('2d');
                tempCtx.drawImage(currentImg, 0, 0);
                window.canvasManager.originalImageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
            }
        }
        
        // Apply all adjustments
        const adjustedImageData = window.adjustmentLayers.applyToImageData(
            window.canvasManager.originalImageData
        );
        
        // Convert ImageData to Image
        const adjustedImg = window.imageProcessor.imageDataToImage(adjustedImageData);
        
        adjustedImg.onload = () => {
            // Use current zoom and pan
            const zoom = window.canvasManager.zoom || 1.0;
            const panX = window.canvasManager.panX || 0;
            const panY = window.canvasManager.panY || 0;
            
            // Center position
            const centerX = containerWidth / 2;
            const centerY = containerHeight / 2;
            
            // Clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Clip to canvas bounds
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 0, containerWidth, containerHeight);
            ctx.clip();
            
            // Move to center and apply pan
            ctx.translate(centerX + panX, centerY + panY);
            
            // Apply zoom
            ctx.scale(zoom, zoom);
            
            // Draw adjusted image
            ctx.drawImage(
                adjustedImg,
                -adjustedImg.width / 2,
                -adjustedImg.height / 2
            );
            
            ctx.restore();
            
            // Update footer
            if (window.footerManager) {
                window.footerManager.updateStatus();
            }
        };
    }
    
    /**
     * Save panel state
     */
    saveState() {
        if (window.panelStateManager) {
            window.panelStateManager.savePanelState('adjustments', {
                values: { ...this.values },
                preset: this.preset
            });
        }
    }
    
    /**
     * Load panel state
     */
    loadState() {
        if (window.panelStateManager) {
            const state = window.panelStateManager.getPanelState('adjustments');
            if (state) {
                this.values = { ...state.values };
                this.preset = state.preset || 'custom';
            }
        }
    }

    /**
     * Fast preview using CSS filters for smooth real-time updates
     */
    applyFastPreview() {
        if (!window.canvasManager || !window.canvasManager.image) return;
        
        const canvas = window.canvasManager.canvas;
        const ctx = window.canvasManager.ctx;
        const img = window.canvasManager.image;
        
        if (!img.complete) {
            img.onload = () => this.applyFastPreview();
            return;
        }
        
        const container = canvas.parentElement;
        if (!container) return;
        
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        
        if (containerWidth === 0 || containerHeight === 0) return;
        
        // Use fixed canvas size
        if (window.canvasManager._fixedCanvasWidth && window.canvasManager._fixedCanvasHeight) {
            canvas.width = window.canvasManager._fixedCanvasWidth;
            canvas.height = window.canvasManager._fixedCanvasHeight;
        } else {
            if (canvas.width === 0 || canvas.height === 0) {
                canvas.width = containerWidth;
                canvas.height = containerHeight;
            }
        }
        
        const zoom = window.canvasManager.zoom || 1.0;
        const panX = window.canvasManager.panX || 0;
        const panY = window.canvasManager.panY || 0;
        const centerX = containerWidth / 2;
        const centerY = containerHeight / 2;
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Build CSS filter string for fast preview
        let filterParts = [];
        
        // Brightness: 1.0 = no change, 2.0 = double brightness
        if (this.values.brightness !== 0) {
            const brightness = 1 + (this.values.brightness / 100);
            filterParts.push(`brightness(${brightness})`);
        }
        
        // Contrast: 1.0 = no change, 2.0 = double contrast
        if (this.values.contrast !== 0) {
            const contrast = 1 + (this.values.contrast / 100);
            filterParts.push(`contrast(${contrast})`);
        }
        
        // Saturation: 1.0 = no change, 2.0 = double saturation
        if (this.values.saturation !== 0) {
            const saturation = 1 + (this.values.saturation / 100);
            filterParts.push(`saturate(${saturation})`);
        }
        
        // Exposure: adjust brightness exponentially
        if (this.values.exposure !== 0) {
            const exposure = Math.pow(2, this.values.exposure);
            filterParts.push(`brightness(${exposure})`);
        }
        
        // Blur: apply blur effect
        if (this.values.blur !== 0) {
            const blurAmount = Math.floor(this.values.blur / 20);
            filterParts.push(`blur(${blurAmount}px)`);
        }
        
        // Draw with CSS filters (fast)
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, containerWidth, containerHeight);
        ctx.clip();
        
        if (filterParts.length > 0) {
            ctx.filter = filterParts.join(' ');
        }
        
        ctx.translate(centerX + panX, centerY + panY);
        ctx.scale(zoom, zoom);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);
        ctx.restore();
    }
    
    /**
     * High-quality preview using ImageData processing (called after user stops dragging)
     */
    applyPreview() {
        if (!window.canvasManager || !window.canvasManager.image || !window.imageProcessor) return;
        
        // Ensure originalImageData exists
        if (!window.canvasManager.originalImageData) {
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = window.canvasManager.image.width;
            tempCanvas.height = window.canvasManager.image.height;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.drawImage(window.canvasManager.image, 0, 0);
            window.canvasManager.originalImageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
        }
        
        // Use optimized preview with ImageData processing for accuracy
        const canvas = window.canvasManager.canvas;
        const ctx = window.canvasManager.ctx;
        const img = window.canvasManager.image;
        
        // Wait for image to load
        if (!img.complete) {
            img.onload = () => this.applyPreview();
            return;
        }
        
        // Get container size
        const container = canvas.parentElement;
        if (!container) return;
        
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        
        if (containerWidth === 0 || containerHeight === 0) {
            setTimeout(() => this.applyPreview(), 50);
            return;
        }
        
        // Use fixed canvas size
        if (window.canvasManager._fixedCanvasWidth && window.canvasManager._fixedCanvasHeight) {
            canvas.width = window.canvasManager._fixedCanvasWidth;
            canvas.height = window.canvasManager._fixedCanvasHeight;
        } else {
            if (canvas.width === 0 || canvas.height === 0) {
                canvas.width = containerWidth;
                canvas.height = containerHeight;
            }
        }
        
        // Get zoom and pan
        const zoom = window.canvasManager.zoom || 1.0;
        const panX = window.canvasManager.panX || 0;
        const panY = window.canvasManager.panY || 0;
        
        // Center position
        const centerX = containerWidth / 2;
        const centerY = containerHeight / 2;
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Check if we have adjustments to apply
        const hasAdjustments = this.values.brightness !== 0 || 
                              this.values.contrast !== 0 || 
                              this.values.saturation !== 0 || 
                              this.values.exposure !== 0 || 
                              this.values.blur !== 0;
        
        if (hasAdjustments && window.canvasManager.originalImageData) {
            // Use ImageData processing for accurate preview (optimized)
            // Create a smaller preview canvas for faster processing (if image is large)
            const originalData = window.canvasManager.originalImageData;
            const maxPreviewSize = 800; // Reduced for faster processing
            let previewData = originalData;
            let needsScaling = false;
            
            // Downscale for preview if image is too large (for performance)
            if (originalData.width > maxPreviewSize || originalData.height > maxPreviewSize) {
                const scale = Math.min(maxPreviewSize / originalData.width, maxPreviewSize / originalData.height);
                const previewWidth = Math.floor(originalData.width * scale);
                const previewHeight = Math.floor(originalData.height * scale);
                
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = previewWidth;
                tempCanvas.height = previewHeight;
                const tempCtx = tempCanvas.getContext('2d');
                tempCtx.drawImage(img, 0, 0, previewWidth, previewHeight);
                previewData = tempCtx.getImageData(0, 0, previewWidth, previewHeight);
                needsScaling = true;
            }
            
            // Apply adjustments in order (optimized - only apply non-zero values)
            if (this.values.brightness !== 0) {
                previewData = window.imageProcessor.applyBrightness(previewData, this.values.brightness);
            }
            if (this.values.contrast !== 0) {
                previewData = window.imageProcessor.applyContrast(previewData, this.values.contrast);
            }
            if (this.values.saturation !== 0) {
                previewData = window.imageProcessor.applySaturation(previewData, this.values.saturation);
            }
            if (this.values.exposure !== 0) {
                previewData = window.imageProcessor.applyExposure(previewData, this.values.exposure);
            }
            if (this.values.blur !== 0) {
                const blurRadius = Math.floor(this.values.blur / 20);
                previewData = window.imageProcessor.applyBlur(previewData, blurRadius);
            }
            
            // Convert to image for drawing
            const previewImg = window.imageProcessor.imageDataToImage(previewData);
            
            previewImg.onload = () => {
                ctx.save();
                
                // Clip to canvas bounds
                ctx.beginPath();
                ctx.rect(0, 0, containerWidth, containerHeight);
                ctx.clip();
                
                // Move to center and apply pan
                ctx.translate(centerX + panX, centerY + panY);
                
                // Apply zoom
                ctx.scale(zoom, zoom);
                
                // Draw processed image (scale up if we downscaled for preview)
                if (needsScaling) {
                    ctx.drawImage(
                        previewImg,
                        -(originalData.width / 2),
                        -(originalData.height / 2),
                        originalData.width,
                        originalData.height
                    );
                } else {
                    ctx.drawImage(
                        previewImg,
                        -previewImg.width / 2,
                        -previewImg.height / 2
                    );
                }
                
                ctx.restore();
            };
        } else {
            // No adjustments, just draw original image
            ctx.save();
            
            // Clip to canvas bounds
            ctx.beginPath();
            ctx.rect(0, 0, containerWidth, containerHeight);
            ctx.clip();
            
            // Move to center and apply pan
            ctx.translate(centerX + panX, centerY + panY);
            
            // Apply zoom
            ctx.scale(zoom, zoom);
            
            // Draw original image
            ctx.drawImage(
                img,
                -img.width / 2,
                -img.height / 2
            );
            
            ctx.restore();
        }
    }

    // Apply method removed - now using auto-apply with adjustment layers

    togglePreview() {
        // Toggle preview mode
        console.log('Toggle preview');
    }

    reset() {
        // Reset all adjustment values
        this.values = { brightness: 0, contrast: 0, saturation: 0, exposure: 0, highlights: 0, shadows: 0, temperature: 0, tint: 0, blur: 0 };
        this.preset = 'custom';
        
        // Clear adjustment layers
        if (window.adjustmentLayers) {
            window.adjustmentLayers.clear();
        }
        
        // Update sliders
        this.updateSliders();
        
        // Save state
        this.saveState();
        
        // Re-render canvas
        this.renderCanvas();
        
        // Save to history
        if (window.historyManager) {
            window.historyManager.saveState();
        }
    }
    
    /**
     * Update preview image in panel
     */
    updatePreview(panel) {
        if (!panel) return;
        const previewCanvas = panel.querySelector('#adjustmentsPreviewCanvas');
        if (!previewCanvas || !window.canvasManager || !window.canvasManager.image) return;
        
        const img = window.canvasManager.image;
        const maxWidth = 300;
        const maxHeight = 150;
        
        let width = img.width;
        let height = img.height;
        const aspectRatio = width / height;
        
        if (width > maxWidth) {
            width = maxWidth;
            height = width / aspectRatio;
        }
        if (height > maxHeight) {
            height = maxHeight;
            width = height * aspectRatio;
        }
        
        previewCanvas.width = width;
        previewCanvas.height = height;
        const ctx = previewCanvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        // Update preview when adjustments change (debounced)
        if (!this.previewUpdateTimeout) {
            const updatePreviewDebounced = () => {
                if (this.previewUpdateTimeout) clearTimeout(this.previewUpdateTimeout);
                this.previewUpdateTimeout = setTimeout(() => {
                    this.updatePreview(panel);
                }, 200);
            };
            
            // Listen to slider changes
            const sliders = panel.querySelectorAll('.slider');
            sliders.forEach(slider => {
                slider.addEventListener('input', updatePreviewDebounced);
            });
        }
    }
}

window.AdjustmentsPanel = AdjustmentsPanel;

