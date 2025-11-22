/**
 * Crop Overlay - Complete rewrite
 * Interactive crop overlay on canvas with proper coordinate handling
 */
class CropOverlay {
    constructor(canvasManager) {
        this.canvasManager = canvasManager;
        this.canvas = canvasManager.canvas;
        this.isActive = false;
        
        // Crop area in image coordinates
        this.cropX = 0;
        this.cropY = 0;
        this.cropWidth = 0;
        this.cropHeight = 0;
        
        this.aspectRatio = 'custom';
        this.lockRatio = false;
        
        // Drag state
        this.isDragging = false;
        this.dragHandle = null;
        this.dragStartX = 0;
        this.dragStartY = 0;
        this.dragStartCrop = { x: 0, y: 0, width: 0, height: 0 };
        
        // Callback for crop changes
        this.onCropChange = null;
        
        this.overlay = null;
        this.cropRect = null;
        this.handles = [];
        
        this.init();
    }

    init() {
        this.createOverlay();
        this.setupEventListeners();
        this.setupCanvasUpdateListener();
    }
    
    setupCanvasUpdateListener() {
        // Update overlay when canvas is updated (e.g., after image changes)
        // But don't update if we're currently dragging
        if (this.canvasManager) {
            const originalUpdateCanvas = this.canvasManager.updateCanvas;
            const self = this;
            this.canvasManager.updateCanvas = function() {
                originalUpdateCanvas.call(this);
                if (self.isActive && !self.isDragging) {
                    // Small delay to ensure canvas is fully rendered
                    requestAnimationFrame(() => {
                        if (!self.isDragging) {
                            self.updateOverlay();
                        }
                    });
                }
            };
        }
    }

    createOverlay() {
        const container = this.canvas.parentElement;
        if (!container) return;

        // Create overlay div
        this.overlay = document.createElement('div');
        this.overlay.className = 'crop-overlay';
        this.overlay.style.display = 'none';
        this.overlay.style.position = 'absolute';
        this.overlay.style.pointerEvents = 'all';
        this.overlay.style.zIndex = '1000';
        this.overlay.style.left = '0';
        this.overlay.style.top = '0';
        this.overlay.style.width = '100%';
        this.overlay.style.height = '100%';
        
        // Create darkening overlay
        this.darkOverlay = document.createElement('div');
        this.darkOverlay.style.position = 'absolute';
        this.darkOverlay.style.top = '0';
        this.darkOverlay.style.left = '0';
        this.darkOverlay.style.width = '100%';
        this.darkOverlay.style.height = '100%';
        this.darkOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
        this.darkOverlay.style.pointerEvents = 'none';
        
        // Create crop rectangle
        this.cropRect = document.createElement('div');
        this.cropRect.className = 'crop-rectangle';
        this.cropRect.style.position = 'absolute';
        this.cropRect.style.border = '2px solid #4A90E2';
        this.cropRect.style.boxShadow = '0 0 0 9999px rgba(0, 0, 0, 0.5)';
        this.cropRect.style.cursor = 'move';
        this.cropRect.style.backgroundColor = 'transparent';
        
        // Create handles (8 handles: 4 corners + 4 edges)
        this.handles = [];
        const handlePositions = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
        
        handlePositions.forEach(pos => {
            const handle = document.createElement('div');
            handle.className = `crop-handle crop-handle-${pos}`;
            handle.style.position = 'absolute';
            handle.style.width = '12px';
            handle.style.height = '12px';
            handle.style.background = '#4A90E2';
            handle.style.border = '2px solid white';
            handle.style.borderRadius = '2px';
            handle.style.cursor = this.getCursorForHandle(pos);
            handle.style.pointerEvents = 'all';
            handle.dataset.handle = pos;
            this.cropRect.appendChild(handle);
            this.handles.push(handle);
        });
        
        this.overlay.appendChild(this.darkOverlay);
        this.overlay.appendChild(this.cropRect);
        container.appendChild(this.overlay);
    }

    getCursorForHandle(pos) {
        const cursors = {
            'nw': 'nw-resize', 'n': 'n-resize', 'ne': 'ne-resize',
            'e': 'e-resize', 'se': 'se-resize', 's': 's-resize',
            'sw': 'sw-resize', 'w': 'w-resize'
        };
        return cursors[pos] || 'default';
    }

    setupEventListeners() {
        // Handle drag on crop rectangle (move)
        this.cropRect.addEventListener('mousedown', (e) => {
            if (e.target === this.cropRect || e.target.classList.contains('crop-rectangle')) {
                this.startDrag('move', e);
            }
        });

        // Handle drag on handles (resize)
        this.handles.forEach(handle => {
            handle.addEventListener('mousedown', (e) => {
                e.stopPropagation();
                this.startDrag(handle.dataset.handle, e);
            });
        });

        // Global mouse move and up
        document.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                this.onDrag(e);
            }
        });

        document.addEventListener('mouseup', () => {
            if (this.isDragging) {
                this.endDrag();
            }
        });

        // Touch support - use { passive: false } to allow preventDefault()
        this.cropRect.addEventListener('touchstart', (e) => {
            if (e.target === this.cropRect) {
                this.startDrag('move', e.touches[0]);
            }
        }, { passive: true }); // touchstart doesn't need preventDefault

        this.handles.forEach(handle => {
            handle.addEventListener('touchstart', (e) => {
                e.stopPropagation();
                this.startDrag(handle.dataset.handle, e.touches[0]);
            }, { passive: true }); // touchstart doesn't need preventDefault
        });

        // touchmove needs { passive: false } to allow preventDefault()
        document.addEventListener('touchmove', (e) => {
            if (this.isDragging && e.touches.length > 0) {
                e.preventDefault(); // Prevent scrolling while dragging
                this.onDrag(e.touches[0]);
            }
        }, { passive: false }); // CRITICAL: Must be false to allow preventDefault()

        document.addEventListener('touchend', () => {
            if (this.isDragging) {
                this.endDrag();
            }
        }, { passive: true }); // touchend doesn't need preventDefault
    }

    startDrag(handle, e) {
        this.isDragging = true;
        this.dragHandle = handle;
        this.dragStartX = e.clientX;
        this.dragStartY = e.clientY;
        this.dragStartCrop = {
            x: this.cropX,
            y: this.cropY,
            width: this.cropWidth,
            height: this.cropHeight
        };
    }

    onDrag(e) {
        if (!this.isActive || !this.canvasManager || !this.isDragging) return;

        // Get CURRENT image dimensions (which may have been cropped)
        // This ensures drag constraints match the current image, not the original
        let imgWidth, imgHeight;
        if (this.canvasManager.image) {
            imgWidth = this.canvasManager.image.width;
            imgHeight = this.canvasManager.image.height;
        } else {
            return;
        }

        // Get canvas container for coordinate conversion
        const container = this.canvas.parentElement;
        if (!container) return;
        
        const canvasRect = this.canvas.getBoundingClientRect();
        const zoom = this.canvasManager.zoom || 1.0;
        
        // Calculate mouse position relative to canvas
        const mouseX = e.clientX - canvasRect.left;
        const mouseY = e.clientY - canvasRect.top;
        
        // Get start position relative to canvas
        const startMouseX = this.dragStartX - canvasRect.left;
        const startMouseY = this.dragStartY - canvasRect.top;
        
        // Convert canvas coordinates to image coordinates
        // Image is drawn centered on canvas
        const centerX = canvasRect.width / 2;
        const centerY = canvasRect.height / 2;
        
        // Calculate delta in image coordinates
        const deltaX = (mouseX - startMouseX) / zoom;
        const deltaY = (mouseY - startMouseY) / zoom;

        if (this.dragHandle === 'move') {
            // Move crop area - use delta directly in image coordinates
            this.cropX = Math.max(0, Math.min(imgWidth - this.cropWidth, this.dragStartCrop.x + deltaX));
            this.cropY = Math.max(0, Math.min(imgHeight - this.cropHeight, this.dragStartCrop.y + deltaY));
        } else {
            // Resize crop area - use delta in image coordinates
            this.resizeCrop(this.dragHandle, deltaX, deltaY, imgWidth, imgHeight);
        }

        // Update overlay visual position only (no preview update during drag)
        // Use requestAnimationFrame for smooth updates
        requestAnimationFrame(() => {
            if (this.isDragging) {
                this.updateOverlay();
            }
        });
        
        // DO NOT notify during drag - wait until drag ends (in endDrag)
    }

    resizeCrop(handle, deltaX, deltaY, imgWidth, imgHeight) {
        const start = this.dragStartCrop;
        let newX = start.x;
        let newY = start.y;
        let newWidth = start.width;
        let newHeight = start.height;

        // Handle corner and edge resizing
        if (handle.includes('n')) {
            newHeight = Math.max(10, start.height - deltaY);
            newY = start.y + start.height - newHeight;
        }
        if (handle.includes('s')) {
            newHeight = Math.max(10, start.height + deltaY);
        }
        if (handle.includes('w')) {
            newWidth = Math.max(10, start.width - deltaX);
            newX = start.x + start.width - newWidth;
        }
        if (handle.includes('e')) {
            newWidth = Math.max(10, start.width + deltaX);
        }

        // Apply aspect ratio if locked or not custom
        if ((this.lockRatio || this.aspectRatio !== 'custom') && this.aspectRatio !== 'custom') {
            const ratios = {
                '1:1': 1, '9:16': 9/16, '16:9': 16/9,
                '4:3': 4/3, '3:4': 3/4
            };
            const ratio = ratios[this.aspectRatio];
            if (ratio) {
                // Maintain aspect ratio
                if (newWidth / newHeight > ratio) {
                    newHeight = newWidth / ratio;
                    if (handle.includes('n')) {
                        newY = start.y + start.height - newHeight;
                    }
                } else {
                    newWidth = newHeight * ratio;
                    if (handle.includes('w')) {
                        newX = start.x + start.width - newWidth;
                    }
                }
            }
        }

        // Constrain to image bounds
        if (newX < 0) {
            newWidth += newX;
            newX = 0;
        }
        if (newY < 0) {
            newHeight += newY;
            newY = 0;
        }
        if (newX + newWidth > imgWidth) {
            newWidth = imgWidth - newX;
        }
        if (newY + newHeight > imgHeight) {
            newHeight = imgHeight - newY;
        }

        this.cropX = Math.max(0, newX);
        this.cropY = Math.max(0, newY);
        this.cropWidth = Math.max(10, Math.min(imgWidth - this.cropX, newWidth));
        this.cropHeight = Math.max(10, Math.min(imgHeight - this.cropY, newHeight));
    }

    endDrag() {
        if (!this.isDragging) return;
        
        this.isDragging = false;
        const dragHandle = this.dragHandle;
        this.dragHandle = null;
        
        // Small delay to ensure drag is fully ended
        requestAnimationFrame(() => {
            // Notify crop change after drag ends (for preview update)
            if (this.onCropChange && !this.isDragging) {
                this.onCropChange(this.getCropData());
            }
        });
    }

    activate() {
        this.isActive = true;
        if (this.overlay) {
            this.overlay.style.display = 'block';
        }
        this.initializeCropArea();
        this.updateOverlay();
    }

    deactivate() {
        this.isActive = false;
        if (this.overlay) {
            this.overlay.style.display = 'none';
        }
    }

    initializeCropArea() {
        if (!this.canvasManager) return;
        
        // IMPORTANT: Always use CURRENT image dimensions (which may have been cropped)
        // This ensures crop area fits the currently displayed image, not the original
        // originalImageData is only used for processing, not for crop area bounds
        let imgWidth, imgHeight;
        if (this.canvasManager.image) {
            imgWidth = this.canvasManager.image.width;
            imgHeight = this.canvasManager.image.height;
        } else {
            return;
        }
        
        // Set crop area to full image (0, 0, width, height)
        // This ensures crop area fits exactly to the current image bounds
        this.cropX = 0;
        this.cropY = 0;
        this.cropWidth = imgWidth;
        this.cropHeight = imgHeight;
    }

    updateOverlay() {
        if (!this.isActive || !this.overlay || !this.canvasManager) return;

        const container = this.canvas.parentElement;
        if (!container) return;
        
        const containerRect = container.getBoundingClientRect();
        const canvasRect = this.canvas.getBoundingClientRect();
        
        // Get image dimensions - use CURRENT image for overlay positioning
        // originalImageData is used for processing, but overlay should match current displayed image
        let imgWidth, imgHeight;
        if (this.canvasManager.image) {
            imgWidth = this.canvasManager.image.width;
            imgHeight = this.canvasManager.image.height;
        } else {
            return;
        }
        
        const zoom = this.canvasManager.zoom || 1.0;
        const panX = this.canvasManager.panX || 0;
        const panY = this.canvasManager.panY || 0;
        
        // Position overlay to match canvas container (overlay is positioned relative to container)
        this.overlay.style.left = (canvasRect.left - containerRect.left) + 'px';
        this.overlay.style.top = (canvasRect.top - containerRect.top) + 'px';
        this.overlay.style.width = canvasRect.width + 'px';
        this.overlay.style.height = canvasRect.height + 'px';
        
        // Calculate crop rectangle position on canvas
        // Canvas draws image centered: translate(centerX + panX, centerY + panY) then drawImage(img, -img.width/2, -img.height/2)
        // So image top-left corner in canvas coordinates is:
        //   x = centerX + panX - (img.width * zoom) / 2
        //   y = centerY + panY - (img.height * zoom) / 2
        const centerX = canvasRect.width / 2;
        const centerY = canvasRect.height / 2;
        
        // Image top-left corner in canvas coordinates
        const imgTopLeftX = centerX + panX - (imgWidth * zoom) / 2;
        const imgTopLeftY = centerY + panY - (imgHeight * zoom) / 2;
        
        // Crop rectangle position in canvas coordinates (relative to image top-left)
        const cropLeft = imgTopLeftX + (this.cropX * zoom);
        const cropTop = imgTopLeftY + (this.cropY * zoom);
        const cropWidth = this.cropWidth * zoom;
        const cropHeight = this.cropHeight * zoom;

        // Position crop rectangle relative to overlay (overlay is positioned at canvas, so subtract overlay offset)
        const overlayLeft = canvasRect.left - containerRect.left;
        const overlayTop = canvasRect.top - containerRect.top;
        
        this.cropRect.style.left = (cropLeft - overlayLeft) + 'px';
        this.cropRect.style.top = (cropTop - overlayTop) + 'px';
        this.cropRect.style.width = cropWidth + 'px';
        this.cropRect.style.height = cropHeight + 'px';

        // Update handle positions
        this.updateHandlePositions();
    }

    updateHandlePositions() {
        const width = this.cropRect.offsetWidth;
        const height = this.cropRect.offsetHeight;
        const half = 6; // Half handle size

        this.handles.forEach(handle => {
            const pos = handle.dataset.handle;
            let left = 0, top = 0;

            if (pos.includes('w')) left = -half;
            else if (pos.includes('e')) left = width - half;
            else left = width / 2 - half;

            if (pos.includes('n')) top = -half;
            else if (pos.includes('s')) top = height - half;
            else top = height / 2 - half;

            handle.style.left = left + 'px';
            handle.style.top = top + 'px';
        });
    }

    setAspectRatio(ratio) {
        this.aspectRatio = ratio;
        if (this.isActive && this.canvasManager) {
            // Use CURRENT image dimensions (which may have been cropped)
            // This ensures aspect ratio calculations match the current image, not the original
            let imgWidth, imgHeight;
            if (this.canvasManager.image) {
                imgWidth = this.canvasManager.image.width;
                imgHeight = this.canvasManager.image.height;
            } else {
                return;
            }
            
            if (ratio !== 'custom') {
                const ratios = {
                    '1:1': 1, '9:16': 9/16, '16:9': 16/9,
                    '4:3': 4/3, '3:4': 3/4
                };
                const r = ratios[ratio];
                if (r) {
                    if (imgWidth / imgHeight > r) {
                        this.cropHeight = imgHeight;
                        this.cropWidth = imgHeight * r;
                    } else {
                        this.cropWidth = imgWidth;
                        this.cropHeight = imgWidth / r;
                    }
                    this.cropX = (imgWidth - this.cropWidth) / 2;
                    this.cropY = (imgHeight - this.cropHeight) / 2;
                    this.updateOverlay();
                    
                    // Notify crop change
                    if (this.onCropChange) {
                        this.onCropChange(this.getCropData());
                    }
                }
            }
        }
    }

    setLockRatio(lock) {
        this.lockRatio = lock;
    }

    setCropRect(x, y, width, height) {
        this.cropX = x;
        this.cropY = y;
        this.cropWidth = width;
        this.cropHeight = height;
        if (this.isActive) {
            this.updateOverlay();
        }
    }

    getCropData() {
        return {
            x: Math.round(this.cropX),
            y: Math.round(this.cropY),
            width: Math.round(this.cropWidth),
            height: Math.round(this.cropHeight)
        };
    }
}

window.CropOverlay = CropOverlay;
