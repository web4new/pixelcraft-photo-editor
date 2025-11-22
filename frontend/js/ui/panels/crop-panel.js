/**
 * Crop Panel - Complete rewrite
 * Non-destructive cropping with state persistence
 */
class CropPanel {
    constructor() {
        // Crop parameters (stored, not applied to original image)
        this.cropParams = {
            x: 0,
            y: 0,
            width: 0,
            height: 0,
            aspectRatio: 'custom',
            lockRatio: false,
            rotation: 0,
            flipHorizontal: false,
            flipVertical: false
        };
        
        this.cropOverlay = null;
        this.isActive = false;
        this.autoApplyTimer = null;
        
        // Initialize systems
        if (!window.panelStateManager) {
            window.panelStateManager = new PanelStateManager();
        }
        
        if (!window.imageProcessor) {
            window.imageProcessor = new ImageProcessor();
        }
        
        // Load saved state
        this.loadState();
    }

    render() {
        const panel = document.createElement('div');
        panel.className = 'panel-content-wrapper';
        
        panel.innerHTML = `
            <div class="panel-header-custom">
                <h3>Crop</h3>
            </div>
            <div class="panel-preview" id="cropPreview">
                <canvas id="cropPreviewCanvas" style="width: 100%; height: auto; max-height: 150px; border-radius: 8px; background: var(--bg-darker);"></canvas>
            </div>
            <div class="panel-body">
                <div class="option-group">
                    <label>Aspect Ratio</label>
                    <div class="ratio-buttons-grid">
                        <button class="ratio-btn ${this.cropParams.aspectRatio === 'custom' ? 'active' : ''}" data-ratio="custom">Custom</button>
                        <button class="ratio-btn ${this.cropParams.aspectRatio === '1:1' ? 'active' : ''}" data-ratio="1:1">1:1</button>
                        <button class="ratio-btn ${this.cropParams.aspectRatio === '9:16' ? 'active' : ''}" data-ratio="9:16">9:16</button>
                        <button class="ratio-btn ${this.cropParams.aspectRatio === '16:9' ? 'active' : ''}" data-ratio="16:9">16:9</button>
                        <button class="ratio-btn ${this.cropParams.aspectRatio === '4:3' ? 'active' : ''}" data-ratio="4:3">4:3</button>
                        <button class="ratio-btn ${this.cropParams.aspectRatio === '3:4' ? 'active' : ''}" data-ratio="3:4">3:4</button>
                    </div>
                </div>
                <div class="option-group">
                    <label>
                        <input type="checkbox" id="lockRatio" ${this.cropParams.lockRatio ? 'checked' : ''}>
                        Lock Aspect Ratio
                    </label>
                </div>
                <div class="crop-actions" style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
                    <div class="action-buttons-grid" style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.5rem; margin-bottom: 1rem;">
                        <button class="btn-secondary" id="rotate90Btn" title="Rotate 90°">
                            <i class="fas fa-redo"></i> Rotate 90°
                        </button>
                        <button class="btn-secondary" id="rotateNeg90Btn" title="Rotate -90°">
                            <i class="fas fa-undo"></i> Rotate -90°
                        </button>
                        <button class="btn-secondary" id="flipHorizontalBtn" title="Flip Horizontal">
                            <i class="fas fa-arrows-alt-h"></i> Flip H
                        </button>
                        <button class="btn-secondary" id="flipVerticalBtn" title="Flip Vertical">
                            <i class="fas fa-arrows-alt-v"></i> Flip V
                        </button>
                    </div>
                </div>
            </div>
            <div class="panel-footer">
                <button class="btn-secondary" id="resetCropBtn">Reset</button>
                <button class="btn-primary" id="applyCropBtn">Apply</button>
            </div>
        `;

        this.setupEventListeners(panel);
        this.activateCropMode();
        this.updatePreview(panel);
        return panel;
    }

    setupEventListeners(panel) {
        // Initialize crop overlay
        if (window.canvasManager && !this.cropOverlay) {
            this.cropOverlay = new CropOverlay(window.canvasManager);
            // Listen for crop changes
            this.cropOverlay.onCropChange = (data) => {
                this.onCropAreaChanged(data);
            };
        }

        // Aspect ratio buttons - support both click and touch
        panel.querySelectorAll('.ratio-btn').forEach(btn => {
            const handleButtonClick = () => {
                panel.querySelectorAll('.ratio-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.cropParams.aspectRatio = btn.dataset.ratio;
                
                if (this.cropOverlay) {
                    this.cropOverlay.setAspectRatio(this.cropParams.aspectRatio);
                }
                
                this.updateCropAreaForRatio();
                this.saveState();
            };
            
            btn.addEventListener('click', handleButtonClick);
            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                e.stopPropagation();
                handleButtonClick();
            }, { passive: false });
        });

        // Lock ratio
        panel.querySelector('#lockRatio')?.addEventListener('change', (e) => {
            this.cropParams.lockRatio = e.target.checked;
            if (this.cropOverlay) {
                this.cropOverlay.setLockRatio(this.cropParams.lockRatio);
            }
            this.saveState();
        });

        // Rotate buttons - support both click and touch
        const addTouchSupport = (element, handler) => {
            if (!element) return;
            element.addEventListener('click', handler);
            element.addEventListener('touchend', (e) => {
                e.preventDefault();
                e.stopPropagation();
                handler();
            }, { passive: false });
        };
        
        addTouchSupport(panel.querySelector('#rotate90Btn'), () => {
            this.rotateImage(90);
        });

        addTouchSupport(panel.querySelector('#rotateNeg90Btn'), () => {
            this.rotateImage(-90);
        });

        // Flip buttons
        addTouchSupport(panel.querySelector('#flipHorizontalBtn'), () => {
            this.flipImage('horizontal');
        });

        addTouchSupport(panel.querySelector('#flipVerticalBtn'), () => {
            this.flipImage('vertical');
        });

        // Reset button
        addTouchSupport(panel.querySelector('#resetCropBtn'), () => {
            this.resetCrop();
        });

        // Apply button
        addTouchSupport(panel.querySelector('#applyCropBtn'), () => {
            this.applyCrop();
        });
    }

    activateCropMode() {
        this.isActive = true;
        
        // Store original image data when entering crop mode (if not already stored)
        if (window.canvasManager && window.canvasManager.image && !window.canvasManager.originalImageData) {
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = window.canvasManager.image.width;
            tempCanvas.height = window.canvasManager.image.height;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.drawImage(window.canvasManager.image, 0, 0);
            window.canvasManager.originalImageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
        }
        
        if (this.cropOverlay) {
            this.cropOverlay.activate();
            // Initialize crop area to full image
            this.initializeCropArea();
        }
        
        // Keep panel active
        if (window.functionalGroupsManager) {
            window.functionalGroupsManager.activeGroup = 'crop';
            window.functionalGroupsManager.activateGroup('crop');
        }
    }

    initializeCropArea() {
        if (!window.canvasManager || !window.canvasManager.image) return;
        
        const img = window.canvasManager.image;
        
        // Store original image data when entering crop mode (if not already stored)
        // This preserves the image before any crop operations
        if (!window.canvasManager.originalImageData) {
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = img.width;
            tempCanvas.height = img.height;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.drawImage(img, 0, 0);
            window.canvasManager.originalImageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
        }
        
        // IMPORTANT: Use CURRENT image dimensions (which may have been cropped)
        // This ensures crop area fits the currently displayed image, not the original
        this.cropParams.x = 0;
        this.cropParams.y = 0;
        this.cropParams.width = img.width;
        this.cropParams.height = img.height;
        
        // Update overlay
        if (this.cropOverlay) {
            this.cropOverlay.setCropRect(
                this.cropParams.x,
                this.cropParams.y,
                this.cropParams.width,
                this.cropParams.height
            );
        }
        
        this.saveState();
    }

    updateCropAreaForRatio() {
        if (this.cropParams.aspectRatio === 'custom' || !window.canvasManager || !window.canvasManager.image) {
            return;
        }
        
        const img = window.canvasManager.image;
        const ratios = {
            '1:1': 1,
            '9:16': 9/16,
            '16:9': 16/9,
            '4:3': 4/3,
            '3:4': 3/4
        };
        
        const ratio = ratios[this.cropParams.aspectRatio];
        if (!ratio) return;
        
        // Calculate crop area to fit aspect ratio while preserving image bounds
        let newWidth, newHeight;
        
        if (img.width / img.height > ratio) {
            // Image is wider than ratio, fit height
            newHeight = img.height;
            newWidth = img.height * ratio;
        } else {
            // Image is taller than ratio, fit width
            newWidth = img.width;
            newHeight = img.width / ratio;
        }
        
        // Center the crop area
        this.cropParams.x = (img.width - newWidth) / 2;
        this.cropParams.y = (img.height - newHeight) / 2;
        this.cropParams.width = newWidth;
        this.cropParams.height = newHeight;
        
        // Update overlay
        if (this.cropOverlay) {
            this.cropOverlay.setCropRect(
                this.cropParams.x,
                this.cropParams.y,
                this.cropParams.width,
                this.cropParams.height
            );
        }
        
        // Auto-apply preview
        this.applyCropPreview();
    }

    /**
     * Called when crop area changes from overlay
     * Only called when drag ends, not during drag
     */
    onCropAreaChanged(data) {
        // Prevent applying preview if overlay is still dragging
        if (this.cropOverlay && this.cropOverlay.isDragging) {
            return;
        }
        
        this.cropParams.x = data.x;
        this.cropParams.y = data.y;
        this.cropParams.width = data.width;
        this.cropParams.height = data.height;
        
        // Save state
        this.saveState();
        
        // Don't auto-apply preview - only show overlay visual, apply when user clicks Apply button
    }

    /**
     * Apply crop preview (non-destructive - shows preview on canvas)
     * Only shows crop preview, rotation/flip are applied separately via buttons
     */
    applyCropPreview() {
        // Prevent applying if overlay is dragging
        if (this.cropOverlay && this.cropOverlay.isDragging) {
            return;
        }
        
        if (!window.canvasManager || !window.imageProcessor) return;
        
        if (this.cropParams.width <= 0 || this.cropParams.height <= 0) {
            return;
        }
        
        // Get original image data (preserve original)
        // Use the original image, not the current displayed image
        if (!window.canvasManager.originalImageData) {
            // Store original when first entering crop mode
            if (!window.canvasManager.image) return;
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = window.canvasManager.image.width;
            tempCanvas.height = window.canvasManager.image.height;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.drawImage(window.canvasManager.image, 0, 0);
            window.canvasManager.originalImageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
        }
        
        // Store current zoom and pan before applying crop
        const currentZoom = window.canvasManager.zoom || 1.0;
        const currentPanX = window.canvasManager.panX || 0;
        const currentPanY = window.canvasManager.panY || 0;
        
        // Apply ONLY crop (no rotation/flip during drag - those are separate operations)
        const croppedImageData = window.imageProcessor.cropImage(
            window.canvasManager.originalImageData,
            Math.round(this.cropParams.x),
            Math.round(this.cropParams.y),
            Math.round(this.cropParams.width),
            Math.round(this.cropParams.height)
        );
        
        // Convert to image and update canvas
        const previewImg = window.imageProcessor.imageDataToImage(croppedImageData);
        previewImg.onload = () => {
            // Update canvas with preview (original image data is preserved)
            window.canvasManager.image = previewImg;
            
            // DON'T call fitToCanvas() - it will change zoom and canvas size
            // Keep existing zoom and just update canvas
            window.canvasManager.panX = currentPanX;
            window.canvasManager.panY = currentPanY;
            
            window.canvasManager.updateCanvas();
            
            // Update overlay position after canvas update (overlay uses original dimensions)
            if (this.cropOverlay && !this.cropOverlay.isDragging) {
                // Small delay to ensure canvas is rendered
                requestAnimationFrame(() => {
                    this.cropOverlay.updateOverlay();
                });
            }
        };
    }
    
    /**
     * Apply all transforms (crop + rotation + flip) - called when user clicks rotate/flip buttons
     * @param {Function} onComplete - Optional callback called after image is loaded and displayed
     */
    applyAllTransforms(onComplete) {
        if (!window.canvasManager || !window.canvasManager.image || !window.imageProcessor) return;
        
        if (!window.canvasManager.originalImageData) {
            // If no original, use current image
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = window.canvasManager.image.width;
            tempCanvas.height = window.canvasManager.image.height;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.drawImage(window.canvasManager.image, 0, 0);
            window.canvasManager.originalImageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
        }
        
        // Apply crop first
        let imageData = window.canvasManager.originalImageData;
        if (this.cropParams.width > 0 && this.cropParams.height > 0) {
            imageData = window.imageProcessor.cropImage(
                imageData,
                Math.round(this.cropParams.x),
                Math.round(this.cropParams.y),
                Math.round(this.cropParams.width),
                Math.round(this.cropParams.height)
            );
        }
        
        // Then apply rotation
        if (this.cropParams.rotation !== 0) {
            imageData = window.imageProcessor.rotateImage(imageData, this.cropParams.rotation);
        }
        
        // Then apply flips
        if (this.cropParams.flipHorizontal) {
            imageData = window.imageProcessor.flipImage(imageData, 'horizontal');
        }
        if (this.cropParams.flipVertical) {
            imageData = window.imageProcessor.flipImage(imageData, 'vertical');
        }
        
        // Convert to image and update canvas
        const finalImg = window.imageProcessor.imageDataToImage(imageData);
        finalImg.onload = () => {
            // Update canvas with cropped image (new aspect ratio)
            window.canvasManager.image = finalImg;
            
            // DON'T call fitToCanvas() - keep existing zoom and canvas size
            // Just update canvas to show the new image
            window.canvasManager.updateCanvas();
            
            // Update overlay after transform (if still in crop mode)
            if (this.cropOverlay && this.isActive) {
                requestAnimationFrame(() => {
                    this.cropOverlay.updateOverlay();
                });
            }
            
            // Call completion callback if provided (before saving history)
            if (onComplete && typeof onComplete === 'function') {
                onComplete(finalImg);
            }
            
            // Save to history AFTER callback completes and image is fully displayed
            // This ensures history is saved with the final cropped image
            setTimeout(() => {
                if (window.historyManager) {
                    window.historyManager.saveState();
                }
            }, 150);
        };
    }

    rotateImage(angle) {
        if (!window.canvasManager || !window.canvasManager.image) return;
        
        this.cropParams.rotation += angle;
        this.saveState();
        
        // Apply all transforms (crop + rotation + flip)
        this.applyAllTransforms();
    }

    flipImage(axis) {
        if (!window.canvasManager || !window.canvasManager.image) return;
        
        if (axis === 'horizontal') {
            this.cropParams.flipHorizontal = !this.cropParams.flipHorizontal;
        } else {
            this.cropParams.flipVertical = !this.cropParams.flipVertical;
        }
        
        this.saveState();
        
        // Apply all transforms (crop + rotation + flip)
        this.applyAllTransforms();
    }

    /**
     * Apply crop - called when user clicks Apply button or switches functions
     * This permanently crops the image to the crop area, creating a new aspect ratio
     */
    applyCrop() {
        if (!window.canvasManager || !window.imageProcessor) return;
        
        if (this.cropParams.width <= 0 || this.cropParams.height <= 0) {
            return;
        }
        
        // Get original image data (preserve original)
        if (!window.canvasManager.originalImageData) {
            if (!window.canvasManager.image) return;
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = window.canvasManager.image.width;
            tempCanvas.height = window.canvasManager.image.height;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.drawImage(window.canvasManager.image, 0, 0);
            window.canvasManager.originalImageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
        }
        
        // Apply all transforms with callback to update originalImageData after crop
        const self = this;
        this.applyAllTransforms((croppedImg) => {
            // After image is loaded and displayed, update originalImageData to the cropped version
            // This ensures future operations work on the cropped image
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = croppedImg.width;
            tempCanvas.height = croppedImg.height;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.drawImage(croppedImg, 0, 0);
            window.canvasManager.originalImageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
            
            // Also update originalImage to the cropped version (for filters panel)
            window.canvasManager.originalImage = new Image();
            window.canvasManager.originalImage.src = croppedImg.src;
            
            // Reset crop params to full image for next crop operation
            self.cropParams.x = 0;
            self.cropParams.y = 0;
            self.cropParams.width = croppedImg.width;
            self.cropParams.height = croppedImg.height;
            self.cropParams.rotation = 0;
            self.cropParams.flipHorizontal = false;
            self.cropParams.flipVertical = false;
            
            // Hide crop overlay after applying crop
            if (self.cropOverlay) {
                self.cropOverlay.deactivate();
            }
            
            // Save state to panel
            self.saveState();
            
            // CRITICAL: Save to history AFTER crop is applied
            // This ensures undo/redo works for crop operations
            if (window.historyManager) {
                // Small delay to ensure image is fully loaded and displayed
                setTimeout(() => {
                    window.historyManager.saveState();
                }, 100);
            }
        });
    }

    resetCrop() {
        if (!window.canvasManager || !window.canvasManager.image) return;
        
        // Use CURRENT image dimensions (which may have been cropped)
        // This ensures reset works with the current image, not the original
        let imgWidth, imgHeight;
        if (window.canvasManager.image) {
            imgWidth = window.canvasManager.image.width;
            imgHeight = window.canvasManager.image.height;
        } else {
            return;
        }
        
        // Reset to full image
        this.cropParams.x = 0;
        this.cropParams.y = 0;
        this.cropParams.width = imgWidth;
        this.cropParams.height = imgHeight;
        this.cropParams.rotation = 0;
        this.cropParams.flipHorizontal = false;
        this.cropParams.flipVertical = false;
        
        // Restore original image
        if (window.canvasManager.originalImageData) {
            const originalImg = window.imageProcessor.imageDataToImage(window.canvasManager.originalImageData);
            originalImg.onload = () => {
                window.canvasManager.image = originalImg;
                // DON'T call fitToCanvas() - keep existing zoom and canvas size
                window.canvasManager.updateCanvas();
                
                // Update overlay
                if (this.cropOverlay) {
                    this.cropOverlay.setCropRect(
                        this.cropParams.x,
                        this.cropParams.y,
                        this.cropParams.width,
                        this.cropParams.height
                    );
                }
            };
        }
        
        this.saveState();
        
        // Save to history
        if (window.historyManager) {
            window.historyManager.saveState();
        }
    }

    /**
     * Save panel state
     */
    saveState() {
        if (window.panelStateManager) {
            window.panelStateManager.savePanelState('crop', {
                cropParams: { ...this.cropParams }
            });
        }
    }

    /**
     * Load panel state
     */
    loadState() {
        if (window.panelStateManager) {
            const state = window.panelStateManager.getPanelState('crop');
            if (state && state.cropParams) {
                this.cropParams = { ...state.cropParams };
            }
        }
    }
    
    /**
     * Update preview image in panel
     */
    updatePreview(panel) {
        const previewCanvas = panel?.querySelector('#cropPreviewCanvas');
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
    }
}

window.CropPanel = CropPanel;
