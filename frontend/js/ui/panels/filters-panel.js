class FiltersPanel {
    constructor() {
        this.selectedFilter = null;
        this.filterIntensity = 100;
        this.favorites = new Set();
    }

    render() {
        const panel = document.createElement('div');
        panel.className = 'panel-content-wrapper';
        
        panel.innerHTML = `
            <div class="panel-header-custom">
                <h3>Filters</h3>
                <div class="panel-header-actions">
                    <input type="text" id="filterSearch" placeholder="Search filters..." class="input-field" style="width: 150px; margin-right: 0.5rem;">
                </div>
            </div>
            <div class="panel-preview" id="filtersPreview">
                <canvas id="filtersPreviewCanvas" style="width: 100%; height: auto; max-height: 150px; border-radius: 8px; background: var(--bg-darker);"></canvas>
            </div>
            <div class="panel-body">
                <div class="filter-categories" style="margin-bottom: 1rem;">
                    <button class="category-btn active" data-category="all">All</button>
                    <button class="category-btn" data-category="color">Color</button>
                    <button class="category-btn" data-category="vintage">Vintage</button>
                </div>
                <div class="filter-grid" id="filterGrid">
                    ${this.renderFilterThumbnails()}
                </div>
                ${this.selectedFilter ? this.renderFilterControls() : ''}
            </div>
            <div class="panel-footer">
                <button class="btn-secondary" id="resetFilter">Reset</button>
            </div>
        `;

        this.setupEventListeners(panel);
        this.updatePreview(panel);
        return panel;
    }

    renderFilterThumbnails() {
        const filters = [
            { id: 'black_white', name: 'Black & White', icon: 'fa-adjust', emoji: '⚫', category: 'color' },
            { id: 'sepia', name: 'Sepia', icon: 'fa-image', emoji: '📸', category: 'vintage' },
            { id: 'vintage', name: 'Vintage', icon: 'fa-camera-retro', emoji: '🎞️', category: 'vintage' }
        ];

        return filters.map(filter => `
            <div class="filter-thumbnail ${this.selectedFilter === filter.id ? 'active' : ''}" data-filter="${filter.id}">
                <div class="filter-thumb-preview" style="font-size: 2rem; display: flex; align-items: center; justify-content: center; height: 60px;">
                    ${filter.emoji}
                </div>
                <div class="filter-thumb-name">${filter.name}</div>
                <button class="filter-favorite ${this.favorites.has(filter.id) ? 'active' : ''}" data-filter="${filter.id}">
                    <i class="fas fa-star"></i>
                </button>
            </div>
        `).join('');
    }

    renderFilterControls() {
        if (!this.selectedFilter) return '';
        
        return `
            <div class="filter-controls" style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid var(--border-color);">
                <div class="slider-group">
                    <label>Intensity</label>
                    <div class="slider-container">
                        <input type="range" id="filterIntensity" min="0" max="100" value="${this.filterIntensity}" class="slider">
                        <span class="slider-value" id="filterIntensityValue">${this.filterIntensity}%</span>
                    </div>
                </div>
                <div class="filter-variants" style="margin-top: 1rem;">
                    <label>Variants</label>
                    <div class="variant-buttons">
                        <button class="variant-btn active">Standard</button>
                        <button class="variant-btn">Strong</button>
                        <button class="variant-btn">Subtle</button>
                    </div>
                </div>
            </div>
        `;
    }

    setupEventListeners(panel) {
        // Filter thumbnails
        panel.querySelectorAll('.filter-thumbnail').forEach(thumb => {
            thumb.addEventListener('click', (e) => {
                if (e.target.closest('.filter-favorite')) return;
                this.selectFilter(thumb.dataset.filter);
            });
        });

        // Favorite buttons
        panel.querySelectorAll('.filter-favorite').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const filterId = btn.dataset.filter;
                if (this.favorites.has(filterId)) {
                    this.favorites.delete(filterId);
                } else {
                    this.favorites.add(filterId);
                }
                btn.classList.toggle('active');
            });
        });

        // Intensity slider - auto-apply with debounce
        const intensitySlider = panel.querySelector('#filterIntensity');
        const intensityValue = panel.querySelector('#filterIntensityValue');
        if (intensitySlider && intensityValue) {
            let debounceTimer = null;
            
            const handleSliderChange = (e) => {
                const value = parseInt(e.target.value);
                
                // Validate value
                if (isNaN(value) || value < 0 || value > 100) {
                    console.error('Invalid intensity value:', value);
                    return;
                }
                
                this.filterIntensity = value;
                intensityValue.textContent = `${this.filterIntensity}%`;
                
                // Clear previous timer
                if (debounceTimer) {
                    clearTimeout(debounceTimer);
                }
                
                // Apply real-time preview immediately
                try {
                    this.applyPreview();
                } catch (error) {
                    console.error('Error applying preview:', error);
                    showError('Failed to apply preview: ' + error.message);
                }
                
                // Auto-apply filter after user stops adjusting (debounced)
                debounceTimer = setTimeout(() => {
                    this.applyFilter();
                }, 500);
            };
            
            // Desktop: input event
            intensitySlider.addEventListener('input', handleSliderChange);
            
            // Mobile: touch events for better responsiveness
            intensitySlider.addEventListener('touchstart', (e) => {
                e.stopPropagation();
            }, { passive: true });
            
            intensitySlider.addEventListener('touchmove', (e) => {
                e.stopPropagation();
                handleSliderChange(e);
            }, { passive: true });
            
            intensitySlider.addEventListener('touchend', (e) => {
                e.stopPropagation();
                handleSliderChange(e);
            }, { passive: true });
        }

        // Reset button
        panel.querySelector('#resetFilter')?.addEventListener('click', () => {
            this.reset();
        });

        // Search
        const searchInput = panel.querySelector('#filterSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchFilters(e.target.value);
            });
        }

        // Categories
        panel.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                panel.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.filterByCategory(btn.dataset.category);
            });
        });
    }

    selectFilter(filterId) {
        // Validate filter ID
        const validFilters = ['black_white', 'sepia', 'vintage'];
        if (!validFilters.includes(filterId)) {
            console.error('Invalid filter ID:', filterId);
            showError('Invalid filter selected');
            return;
        }
        
        try {
            this.selectedFilter = filterId;
            // Apply preview immediately when filter is selected
            this.applyPreview();
            
            // Auto-apply filter after a short delay
            setTimeout(() => {
                this.applyFilter();
            }, 300);
            
            // Re-render panel to show controls
            if (window.rightPanelManager) {
                window.rightPanelManager.renderGroup('filters');
            }
        } catch (error) {
            console.error('Error selecting filter:', error);
            showError('Failed to select filter: ' + error.message);
        }
    }

    applyPreview() {
        // Validation
        if (!this.selectedFilter) {
            return;
        }
        
        if (!window.canvasManager || !window.canvasManager.image) {
            return;
        }
        
        if (!window.imageProcessor) {
            console.error('ImageProcessor not available for preview');
            return;
        }
        
        // Validate filter ID
        const validFilters = ['black_white', 'sepia', 'vintage'];
        if (!validFilters.includes(this.selectedFilter)) {
            console.error('Invalid filter ID for preview:', this.selectedFilter);
            return;
        }
        
        try {
            // Use current image (which may have been cropped) instead of originalImage
            // Store current image as original if not already stored
            if (!window.canvasManager.originalImage) {
                const img = window.canvasManager.image;
                window.canvasManager.originalImage = new Image();
                window.canvasManager.originalImage.src = img.src;
            } else {
                // Update originalImage to match current image (in case it was cropped)
                const img = window.canvasManager.image;
                if (window.canvasManager.originalImage.src !== img.src) {
                    window.canvasManager.originalImage = new Image();
                    window.canvasManager.originalImage.src = img.src;
                }
            }
        } catch (error) {
            console.error('Error setting up preview image:', error);
            return;
        }
        
        // Get container size (same as updateCanvas logic)
        const canvas = window.canvasManager.canvas;
        const ctx = window.canvasManager.ctx;
        const img = window.canvasManager.originalImage;
        const container = canvas.parentElement;
        
        if (!container) return;
        
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        
        if (containerWidth === 0 || containerHeight === 0) {
            setTimeout(() => this.applyPreview(), 100);
            return;
        }
        
        // Wait for original image to load
        if (!img.complete) {
            img.onload = () => this.applyPreview();
            return;
        }
        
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
        
        // CRITICAL: Use current zoom, panX, panY - DO NOT recalculate
        // This ensures zoom level stays constant during preview
        const zoom = window.canvasManager.zoom || 1.0;
        const panX = window.canvasManager.panX || 0;
        const panY = window.canvasManager.panY || 0;
        
        // Center the image in the container (same as updateCanvas)
        const centerX = containerWidth / 2;
        const centerY = containerHeight / 2;
        
        // Clear the entire canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Apply filter preview using CSS filters
        let filterString = '';
        
        // Apply intensity to filters
        const intensity = this.filterIntensity / 100; // Convert 0-100 to 0-1
        
        if (this.selectedFilter === 'black_white') {
            filterString = `grayscale(${intensity * 100}%)`;
        } else if (this.selectedFilter === 'sepia') {
            filterString = `sepia(${intensity * 100}%)`;
        } else if (this.selectedFilter === 'vintage') {
            filterString = `sepia(${intensity * 50}%) contrast(${1 + intensity * 0.2}) brightness(${1 - intensity * 0.1})`;
        }
        
        // Draw image with filter using same logic as updateCanvas
        ctx.save();
        
        // Clip to canvas bounds (same as updateCanvas)
        ctx.beginPath();
        ctx.rect(0, 0, containerWidth, containerHeight);
        ctx.clip();
        
        // Apply filter string
        if (filterString) {
            ctx.filter = filterString;
        }
        
        // Move to center and apply pan (same as updateCanvas)
        ctx.translate(centerX + panX, centerY + panY);
        
        // Apply zoom (same as updateCanvas)
        ctx.scale(zoom, zoom);
        
        // Draw image centered at origin (same as updateCanvas)
        ctx.drawImage(
            img,
            -img.width / 2,
            -img.height / 2
        );
        
        ctx.restore();
        
        // Text layers removed
    }

    /**
     * Apply filter - frontend-only processing
     * Auto-called when filter is selected or intensity changes
     */
    applyFilter() {
        // Validation
        if (!this.selectedFilter) {
            console.warn('No filter selected');
            return;
        }
        
        if (!window.canvasManager || !window.canvasManager.image) {
            console.warn('No image loaded');
            showError('No image loaded');
            return;
        }
        
        if (!window.imageProcessor) {
            console.error('ImageProcessor not available');
            showError('Image processor not available');
            return;
        }
        
        // Validate filter ID
        const validFilters = ['black_white', 'sepia', 'vintage'];
        if (!validFilters.includes(this.selectedFilter)) {
            console.error('Invalid filter ID:', this.selectedFilter);
            showError('Invalid filter selected');
            return;
        }
        
        // Validate intensity
        if (isNaN(this.filterIntensity) || this.filterIntensity < 0 || this.filterIntensity > 100) {
            console.error('Invalid intensity value:', this.filterIntensity);
            showError('Invalid intensity value');
            return;
        }

        try {
            // Get original image data (preserve original)
            if (!window.canvasManager.originalImageData) {
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = window.canvasManager.image.width;
                tempCanvas.height = window.canvasManager.image.height;
                const tempCtx = tempCanvas.getContext('2d');
                tempCtx.drawImage(window.canvasManager.image, 0, 0);
                window.canvasManager.originalImageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
            }
            
            // Apply filter using frontend image processor
            let filteredImageData = window.canvasManager.originalImageData;
            
            switch (this.selectedFilter) {
                case 'black_white':
                    filteredImageData = window.imageProcessor.applyBlackWhite(filteredImageData);
                    break;
                case 'sepia':
                    filteredImageData = window.imageProcessor.applySepia(filteredImageData);
                    break;
                case 'vintage':
                    filteredImageData = window.imageProcessor.applyVintage(filteredImageData);
                    break;
                default:
                    console.error('Unknown filter:', this.selectedFilter);
                    showError('Unknown filter type');
                    return;
            }
            
            // Apply intensity (blend with original based on intensity percentage)
            if (this.filterIntensity < 100) {
                const intensity = this.filterIntensity / 100;
                const originalData = window.canvasManager.originalImageData.data;
                const filteredData = filteredImageData.data;
                const result = new Uint8ClampedArray(originalData.length);
                
                for (let i = 0; i < originalData.length; i += 4) {
                    result[i] = Math.min(255, Math.max(0, originalData[i] * (1 - intensity) + filteredData[i] * intensity));     // R
                    result[i + 1] = Math.min(255, Math.max(0, originalData[i + 1] * (1 - intensity) + filteredData[i + 1] * intensity)); // G
                    result[i + 2] = Math.min(255, Math.max(0, originalData[i + 2] * (1 - intensity) + filteredData[i + 2] * intensity)); // B
                    result[i + 3] = originalData[i + 3]; // Alpha
                }
                
                filteredImageData = new ImageData(result, filteredImageData.width, filteredImageData.height);
            }
            
            // Convert to image and update canvas
            const filteredImg = window.imageProcessor.imageDataToImage(filteredImageData);
            filteredImg.onload = () => {
                try {
                    window.canvasManager.image = filteredImg;
                    // DON'T call fitToCanvas() - it will change zoom
                    // Just update canvas with existing zoom
                    window.canvasManager.updateCanvas();
                    
                    // Update originalImageData to the filtered version for future operations
                    window.canvasManager.originalImageData = filteredImageData;
                    
                    // Also update originalImage
                    window.canvasManager.originalImage = new Image();
                    window.canvasManager.originalImage.src = filteredImg.src;
                    
                    // Save state to history
                    if (window.historyManager) {
                        window.historyManager.saveState();
                    }
                    
                    // Keep filters panel active
                    if (window.functionalGroupsManager) {
                        window.functionalGroupsManager.activeGroup = 'filters';
                        window.functionalGroupsManager.activateGroup('filters');
                    }
                } catch (error) {
                    console.error('Error updating canvas after filter:', error);
                    showError('Failed to update canvas: ' + error.message);
                }
            };
            
            filteredImg.onerror = (error) => {
                console.error('Error loading filtered image:', error);
                showError('Failed to load filtered image');
            };
            
        } catch (error) {
            console.error('Failed to apply filter:', error);
            showError('Failed to apply filter: ' + error.message);
        }
    }

    reset() {
        this.selectedFilter = null;
        this.filterIntensity = 100;
        if (window.rightPanelManager) {
            window.rightPanelManager.renderGroup('filters');
        }
    }

    searchFilters(query) {
        // Filter thumbnails by search query
        const thumbs = document.querySelectorAll('.filter-thumbnail');
        thumbs.forEach(thumb => {
            const name = thumb.querySelector('.filter-thumb-name').textContent.toLowerCase();
            if (name.includes(query.toLowerCase())) {
                thumb.style.display = '';
            } else {
                thumb.style.display = 'none';
            }
        });
    }

    filterByCategory(category) {
        // Filter by category
        console.log('Filter by category:', category);
    }
    
    /**
     * Update preview image in panel
     */
    updatePreview(panel) {
        if (!panel) return;
        const previewCanvas = panel.querySelector('#filtersPreviewCanvas');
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
        
        // Update preview when filter changes
        if (this.selectedFilter) {
            this.applyPreviewToCanvas(previewCanvas, img, width, height);
        }
    }
    
    /**
     * Apply filter preview to canvas
     */
    applyPreviewToCanvas(canvas, img, width, height) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, width, height);
        
        // Apply filter using CSS filters
        let filterString = '';
        const intensity = this.filterIntensity / 100;
        
        if (this.selectedFilter === 'black_white') {
            filterString = `grayscale(${intensity * 100}%)`;
        } else if (this.selectedFilter === 'sepia') {
            filterString = `sepia(${intensity * 100}%)`;
        } else if (this.selectedFilter === 'vintage') {
            filterString = `sepia(${intensity * 50}%) contrast(${1 + intensity * 0.2}) brightness(${1 - intensity * 0.1})`;
        }
        
        if (filterString) {
            ctx.filter = filterString;
        }
        ctx.drawImage(img, 0, 0, width, height);
    }
}

window.FiltersPanel = FiltersPanel;

