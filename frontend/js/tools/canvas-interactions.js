class CanvasInteractions {
    constructor(canvasManager) {
        this.canvasManager = canvasManager;
        this.canvas = canvasManager.canvas;
        this.isPanning = false;
        this.isShowingBeforeAfter = false;
        this.beforeAfterPosition = 50; // 0-100
        this.spacePressed = false;
        this.oPressed = false;
        
        this.init();
    }

    init() {
        this.setupPan();
        this.setupZoom();
        this.setupBeforeAfter();
        this.setupTransform();
        this.setupContextMenu();
    }

    setupPan() {
        // Space + drag for pan
        this.canvas.addEventListener('mousedown', (e) => {
            if (this.spacePressed || e.button === 1) { // Middle mouse button
                this.isPanning = true;
                this.canvas.style.cursor = 'grab';
                this.canvasManager.lastMouseX = e.clientX;
                this.canvasManager.lastMouseY = e.clientY;
            }
        });

        this.canvas.addEventListener('mousemove', (e) => {
            if (this.isPanning) {
                const dx = e.clientX - this.canvasManager.lastMouseX;
                const dy = e.clientY - this.canvasManager.lastMouseY;
                this.canvasManager.panX += dx;
                this.canvasManager.panY += dy;
                this.canvasManager.lastMouseX = e.clientX;
                this.canvasManager.lastMouseY = e.clientY;
                this.canvasManager.updateCanvas();
            }
        });

        this.canvas.addEventListener('mouseup', () => {
            if (this.isPanning) {
                this.isPanning = false;
                this.canvas.style.cursor = this.spacePressed ? 'grab' : 'default';
            }
        });

        // Touch pan (two-finger drag)
        let touchStartDistance = 0;
        let touchStartPan = { x: 0, y: 0 };

        this.canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length === 2) {
                e.preventDefault();
                touchStartPan = {
                    x: this.canvasManager.panX,
                    y: this.canvasManager.panY
                };
                const touch1 = e.touches[0];
                const touch2 = e.touches[1];
                touchStartDistance = Math.hypot(
                    touch2.clientX - touch1.clientX,
                    touch2.clientY - touch1.clientY
                );
            } else if (e.touches.length === 1 && this.spacePressed) {
                this.isPanning = true;
                this.canvasManager.lastMouseX = e.touches[0].clientX;
                this.canvasManager.lastMouseY = e.touches[0].clientY;
            }
        });

        this.canvas.addEventListener('touchmove', (e) => {
            if (e.touches.length === 2) {
                e.preventDefault();
                const touch1 = e.touches[0];
                const touch2 = e.touches[1];
                const currentDistance = Math.hypot(
                    touch2.clientX - touch1.clientX,
                    touch2.clientY - touch1.clientY
                );
                
                // Pan based on midpoint movement
                const midX = (touch1.clientX + touch2.clientX) / 2;
                const midY = (touch1.clientY + touch2.clientY) / 2;
                // Implementation for two-finger pan
            } else if (e.touches.length === 1 && this.isPanning) {
                const dx = e.touches[0].clientX - this.canvasManager.lastMouseX;
                const dy = e.touches[0].clientY - this.canvasManager.lastMouseY;
                this.canvasManager.panX += dx;
                this.canvasManager.panY += dy;
                this.canvasManager.lastMouseX = e.touches[0].clientX;
                this.canvasManager.lastMouseY = e.touches[0].clientY;
                this.canvasManager.updateCanvas();
            }
        });

        this.canvas.addEventListener('touchend', () => {
            this.isPanning = false;
        });
    }

    setupZoom() {
        // Zoom with mouse wheel - DISABLED (user requested static canvas)
        // Touch pinch zoom - DISABLED (user requested static canvas)
        this.isHandlingZoom = false;
    }

    setupBeforeAfter() {
        const overlay = document.getElementById('beforeAfterOverlay');
        const slider = document.getElementById('beforeAfterSlider');
        
        if (!overlay || !slider) return;

        // Slider drag
        let isDragging = false;

        slider.addEventListener('mousedown', (e) => {
            isDragging = true;
            this.updateBeforeAfterPosition(e);
        });

        document.addEventListener('mousemove', (e) => {
            if (isDragging) {
                this.updateBeforeAfterPosition(e);
            }
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
        });

        // Touch support
        slider.addEventListener('touchstart', (e) => {
            isDragging = true;
            this.updateBeforeAfterPosition(e.touches[0]);
        });

        document.addEventListener('touchmove', (e) => {
            if (isDragging) {
                this.updateBeforeAfterPosition(e.touches[0]);
            }
        });

        document.addEventListener('touchend', () => {
            isDragging = false;
        });
    }

    updateBeforeAfterPosition(e) {
        const container = this.canvas.parentElement;
        const rect = container.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percentage = (x / rect.width) * 100;
        this.beforeAfterPosition = Math.max(0, Math.min(100, percentage));
        
        const handle = document.querySelector('.slider-handle');
        if (handle) {
            handle.style.left = `${this.beforeAfterPosition}%`;
        }

        // Update canvas to show before/after split
        this.updateBeforeAfterCanvas();
    }

    updateBeforeAfterCanvas() {
        if (!this.canvasManager || !this.canvasManager.canvas) return;
        
        const canvas = this.canvasManager.canvas;
        const ctx = this.canvasManager.ctx;
        const container = canvas.parentElement;
        
        if (!container) return;
        
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        
        if (containerWidth === 0 || containerHeight === 0) return;
        
        // CRITICAL: Use fixed canvas size, don't change it
        if (this.canvasManager._fixedCanvasWidth && this.canvasManager._fixedCanvasHeight) {
            canvas.width = this.canvasManager._fixedCanvasWidth;
            canvas.height = this.canvasManager._fixedCanvasHeight;
        } else {
            // Fallback: only set if not already set
            if (canvas.width === 0 || canvas.height === 0) {
                canvas.width = containerWidth;
                canvas.height = containerHeight;
            }
        }
        
        // Get current edited image
        const editedImg = this.canvasManager.image;
        if (!editedImg) return;
        
        // Get original image (stored when first loaded or when adjustments are made)
        const originalImg = this.canvasManager.originalImage || editedImg;
        
        if (!originalImg.complete) {
            originalImg.onload = () => this.updateBeforeAfterCanvas();
            return;
        }
        
        // Use current zoom and pan
        const zoom = this.canvasManager.zoom || 1.0;
        const panX = this.canvasManager.panX || 0;
        const panY = this.canvasManager.panY || 0;
        
        // Center position
        const centerX = containerWidth / 2;
        const centerY = containerHeight / 2;
        
        // Calculate split position
        const splitX = (this.beforeAfterPosition / 100) * containerWidth;
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Clip to canvas bounds
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, containerWidth, containerHeight);
        ctx.clip();
        
        // Draw original image on left side (before)
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, splitX, containerHeight);
        ctx.clip();
        
        ctx.translate(centerX + panX, centerY + panY);
        ctx.scale(zoom, zoom);
        ctx.drawImage(
            originalImg,
            -originalImg.width / 2,
            -originalImg.height / 2
        );
        ctx.restore();
        
        // Draw edited image on right side (after)
        ctx.save();
        ctx.beginPath();
        ctx.rect(splitX, 0, containerWidth - splitX, containerHeight);
        ctx.clip();
        
        ctx.translate(centerX + panX, centerY + panY);
        ctx.scale(zoom, zoom);
        ctx.drawImage(
            editedImg,
            -editedImg.width / 2,
            -editedImg.height / 2
        );
        ctx.restore();
        
        ctx.restore();
        
        // Re-render text layers on top
        if (window.textLayersManager) {
            window.textLayersManager.render();
        }
    }

    showBeforeAfter() {
        if (!this.canvasManager || !this.canvasManager.image) return;
        
        // Store original image if not already stored
        if (!this.canvasManager.originalImage) {
            const img = this.canvasManager.image;
            this.canvasManager.originalImage = new Image();
            this.canvasManager.originalImage.src = img.src;
        }
        
        this.isShowingBeforeAfter = true;
        const overlay = document.getElementById('beforeAfterOverlay');
        if (overlay) {
            overlay.style.display = 'flex';
        }
        this.oPressed = true;
        
        // Update canvas to show split view
        this.updateBeforeAfterCanvas();
    }

    hideBeforeAfter() {
        this.isShowingBeforeAfter = false;
        const overlay = document.getElementById('beforeAfterOverlay');
        if (overlay) {
            overlay.style.display = 'none';
        }
        this.oPressed = false;
        
        // Restore normal canvas view
        if (this.canvasManager) {
            this.canvasManager.updateCanvas();
        }
    }

    toggleBeforeAfter() {
        if (this.isShowingBeforeAfter) {
            this.hideBeforeAfter();
        } else {
            this.showBeforeAfter();
        }
    }

    enablePan() {
        this.spacePressed = true;
        this.canvas.style.cursor = 'grab';
    }

    disablePan() {
        this.spacePressed = false;
        if (!this.isPanning) {
            this.canvas.style.cursor = 'default';
        }
    }

    setupTransform() {
        // Transform handles will be implemented when layers/objects are selected
        // This is a placeholder for future implementation
    }

    setupContextMenu() {
        this.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.showContextMenu(e);
        });
    }

    showContextMenu(e) {
        // Context menu implementation
        // Would show: Copy, Paste, Duplicate, Delete, Transform
        console.log('Context menu at:', e.clientX, e.clientY);
    }
}

// Initialize canvas interactions
let canvasInteractions;
document.addEventListener('DOMContentLoaded', () => {
    if (window.canvasManager) {
        canvasInteractions = new CanvasInteractions(window.canvasManager);
        window.canvasInteractions = canvasInteractions;
    }
});

