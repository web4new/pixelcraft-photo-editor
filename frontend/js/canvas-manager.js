class CanvasManager {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.image = null;
        this.currentImageId = null;
        this.zoom = 1;
        this.panX = 0;
        this.panY = 0;
        this.isDragging = false;
        this.lastMouseX = 0;
        this.lastMouseY = 0;
        this.resizeObserver = null;
        
        // Fixed canvas size flags (prevent auto-resize)
        this._canvasSizeSet = false;
        this._fixedCanvasWidth = null;
        this._fixedCanvasHeight = null;
        this._fitRetryCount = 0;
        this._updateRetryCount = 0;
        this._zoomSet = false; // Flag to prevent zoom from changing after initial set
        
        this.setupEventListeners();
        this.setupResizeObserver();
    }

    setupEventListeners() {
        // Zoom with mouse wheel - DISABLED (user requested static canvas)
        // Pan with mouse drag - DISABLED (user requested static canvas)
        // Touch events for zoom/pan - DISABLED (user requested static canvas)
    }

    setupResizeObserver() {
        // DISABLED: Prevent automatic resize to keep image fixed in frame
        // Container and canvas size should remain fixed after initial setup
        // this.resizeObserver = null; // Keep null, don't observe resize
    }

    async loadImage(imageId) {
        this.currentImageId = imageId;
        try {
            // Add timeout to prevent hanging
            const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('Image load timeout - backend may not be running')), 10000);
            });

            const imageUrlPromise = apiClient.getImage(imageId);
            const imageUrl = await Promise.race([imageUrlPromise, timeoutPromise]);
            
            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            return new Promise((resolve, reject) => {
                // Add timeout for image loading
                const loadTimeout = setTimeout(() => {
                    reject(new Error('Image failed to load - check if backend is running and image exists'));
                }, 10000);

                img.onload = () => {
                    clearTimeout(loadTimeout);
                    this.image = img;
                    this.currentFilename = `image_${imageId}`;
                    
                    // Store original image for before/after comparison (only if not already stored)
                    if (!this.originalImage) {
                        this.originalImage = new Image();
                        this.originalImage.src = img.src;
                    }
                    
                    this.fitToCanvas();
                    this.updateCanvas();
                    const placeholder = document.getElementById('canvasPlaceholder');
                    if (placeholder) placeholder.classList.add('hidden');
                    
                    // Initialize or update background layer
                    if (window.layersManager) {
                        // Ensure background layer exists
                        if (window.layersManager.layers.length === 0 || 
                            (window.layersManager.layers[0] && window.layersManager.layers[0].id !== 'background')) {
                            // Add background layer if it doesn't exist
                            window.layersManager.layers.unshift({
                                id: 'background',
                                name: 'Background',
                                visible: true,
                                locked: true,
                                opacity: 1.0,
                                thumbnail: null,
                                type: 'image'
                            });
                        }
                        // Update background layer thumbnail
                        window.layersManager.generateThumbnail(0);
                        window.layersManager.renderLayers();
                    }
                    
                    // Update footer
                    if (window.footerManager) {
                        window.footerManager.updateStatus();
                    }
                    
                    resolve();
                };
                img.onerror = (error) => {
                    clearTimeout(loadTimeout);
                    console.error('Image load error:', error);
                    reject(new Error('Failed to load image - check backend connection and image ID'));
                };
                img.src = imageUrl;
            });
        } catch (error) {
            console.error('Failed to load image:', error);
            throw error;
        }
    }

    fitToCanvas() {
        if (!this.image) return;

        const container = this.canvas.parentElement;
        if (!container) return;
        
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;

        if (containerWidth === 0 || containerHeight === 0) {
            // Container not ready, retry after a short delay (only once)
            if (!this._fitRetryCount) {
                this._fitRetryCount = 1;
                setTimeout(() => {
                    this._fitRetryCount = 0;
                    this.fitToCanvas();
                }, 100);
            }
            return;
        }

        // CRITICAL: Set canvas size ONCE and keep it fixed
        // Only set if not already set (prevent auto-resize)
        if (!this._canvasSizeSet) {
            this.canvas.width = containerWidth;
            this.canvas.height = containerHeight;
            this._canvasSizeSet = true;
            this._fixedCanvasWidth = containerWidth;
            this._fixedCanvasHeight = containerHeight;
        } else {
            // Keep canvas size fixed, don't change it
            this.canvas.width = this._fixedCanvasWidth;
            this.canvas.height = this._fixedCanvasHeight;
        }

        // Calculate zoom to fit image within container with padding
        const padding = 20; // Padding in pixels
        const availableWidth = containerWidth - (padding * 2);
        const availableHeight = containerHeight - (padding * 2);

        // Calculate scale factors for both dimensions
        let scaleX = availableWidth / this.image.width;
        let scaleY = availableHeight / this.image.height;

        // Use the smaller scale to ensure image fits completely within container
        // This ensures image never overflows
        let newZoom = Math.min(scaleX, scaleY);
        
        // Ensure zoom doesn't exceed 1.0 (prevents upscaling small images)
        newZoom = Math.min(newZoom, 1.0);
        
        // Ensure minimum zoom to prevent image from being too small
        newZoom = Math.max(newZoom, 0.1);
        
        // CRITICAL: Only set zoom ONCE when image is first loaded
        // After that, NEVER change zoom to prevent auto-resize
        if (this.zoom === 0 || this.zoom === undefined || !this._zoomSet) {
            this.zoom = newZoom;
            this._zoomSet = true; // Mark zoom as set, prevent future changes
        }
        // If zoom is already set, keep it fixed - don't recalculate
        
        // Static canvas - always reset pan to center (no panning allowed)
        this.panX = 0;
        this.panY = 0;
    }

    updateCanvas() {
        if (!this.image) return;

        const container = this.canvas.parentElement;
        if (!container) return;
        
        // CRITICAL: Use fixed canvas size, don't recalculate from container
        // This prevents auto-resize after initial setup
        const containerWidth = this._fixedCanvasWidth || container.clientWidth;
        const containerHeight = this._fixedCanvasHeight || container.clientHeight;

        // If container not ready and no fixed size, retry once
        if ((containerWidth === 0 || containerHeight === 0) && !this._fixedCanvasWidth) {
            if (!this._updateRetryCount) {
                this._updateRetryCount = 1;
                setTimeout(() => {
                    this._updateRetryCount = 0;
                    this.updateCanvas();
                }, 100);
            }
            return;
        }

        // CRITICAL: Keep canvas size fixed, never change it
        // This prevents canvas from auto-resizing to fit image
        if (this._fixedCanvasWidth && this._fixedCanvasHeight) {
            this.canvas.width = this._fixedCanvasWidth;
            this.canvas.height = this._fixedCanvasHeight;
        } else if (!this._canvasSizeSet) {
            // First time only - set fixed size
            this.canvas.width = containerWidth;
            this.canvas.height = containerHeight;
            this._canvasSizeSet = true;
            this._fixedCanvasWidth = containerWidth;
            this._fixedCanvasHeight = containerHeight;
        }

        // CRITICAL: Only recalculate zoom if necessary (to prevent overflow)
        // Do NOT change zoom if image still fits with current zoom
        // This preserves zoom level during preview and other operations
        const padding = 20;
        const availableWidth = containerWidth - (padding * 2);
        const availableHeight = containerHeight - (padding * 2);
        
        // Calculate scaled dimensions with current zoom
        const scaledWidth = this.image.width * this.zoom;
        const scaledHeight = this.image.height * this.zoom;

        // Only adjust zoom if current zoom would cause overflow
        // This ensures zoom level stays constant unless absolutely necessary
        if (scaledWidth > availableWidth || scaledHeight > availableHeight || this.zoom > 1.0) {
            // Calculate safe zoom that fits in container
            let scaleX = availableWidth / this.image.width;
            let scaleY = availableHeight / this.image.height;
            const safeZoom = Math.min(scaleX, scaleY);
            
            // Only update zoom if it would cause overflow or exceeds 1.0
            if (this.zoom > safeZoom || this.zoom > 1.0) {
                this.zoom = Math.min(safeZoom, 1.0);
                this.zoom = Math.max(this.zoom, 0.1);
            }
        }

        // Center the image in the container
        const centerX = containerWidth / 2;
        const centerY = containerHeight / 2;

        // Clear the entire canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // CRITICAL: Clip to canvas bounds to prevent any overflow
        // This is the final safety net
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.rect(0, 0, containerWidth, containerHeight);
        this.ctx.clip();
        
        // Move to center and apply pan (pan is always 0 for static canvas)
        this.ctx.translate(centerX + this.panX, centerY + this.panY);
        
        // Apply zoom
        this.ctx.scale(this.zoom, this.zoom);
        
        // Draw image centered at origin (after translate)
        this.ctx.drawImage(
            this.image,
            -this.image.width / 2,
            -this.image.height / 2
        );
        
        this.ctx.restore();

        // Update info
        this.updateInfo();
        
        // Update crop overlay if active (but not if dragging)
        if (window.cropOverlay && window.cropOverlay.isActive && !window.cropOverlay.isDragging) {
            requestAnimationFrame(() => {
                if (window.cropOverlay && !window.cropOverlay.isDragging) {
                    window.cropOverlay.updateOverlay();
                }
            });
        }
        
        // Text layers removed
        
        // Update layer thumbnails if layers manager exists
        if (window.layersManager && window.layersManager.layers && window.layersManager.layers.length > 0) {
            // Only update thumbnail for background layer (index 0) if image changed
            const backgroundLayer = window.layersManager.layers[0];
            if (backgroundLayer && backgroundLayer.id === 'background') {
                window.layersManager.generateThumbnail(0);
                window.layersManager.renderLayers();
            }
        }
    }

    updateInfo() {
        const zoomPercent = Math.round(this.zoom * 100);
        
        // Update zoom in footer
        const zoomEl = document.getElementById('footerZoom');
        if (zoomEl) {
            zoomEl.textContent = `${zoomPercent}%`;
        }
        
        // Update dimensions in footer
        if (this.image) {
            const dimsEl = document.getElementById('footerDimensions');
            if (dimsEl) {
                dimsEl.textContent = `${this.image.width} x ${this.image.height} px`;
            }
        }
        
        // Also update footer manager if available
        if (window.footerManager) {
            window.footerManager.updateStatus();
        }
    }

    zoomIn() {
        this.zoom *= 1.2;
        this.zoom = Math.min(5, this.zoom);
        this.updateCanvas();
    }

    zoomOut() {
        this.zoom *= 0.8;
        this.zoom = Math.max(0.1, this.zoom);
        this.updateCanvas();
    }

    resetZoom() {
        // Only reset zoom if it hasn't been set yet
        // Otherwise, keep current zoom to prevent auto-resize
        if (!this._zoomSet) {
            this.fitToCanvas();
        }
        this.updateCanvas();
    }

    getImageData() {
        return this.canvas.toDataURL('image/png');
    }

    drawImage(img) {
        this.image = img;
        this.updateCanvas();
    }

    getCurrentImageId() {
        return this.currentImageId;
    }
}

