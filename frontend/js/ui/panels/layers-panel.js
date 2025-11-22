class LayersPanel {
    constructor() {
        this.selectedLayer = null;
    }

    render() {
        const panel = document.createElement('div');
        panel.className = 'panel-content-wrapper';
        
        panel.innerHTML = `
            <div class="panel-header-custom">
                <h3>Layers</h3>
                <div class="panel-header-actions">
                    <button class="btn-icon" id="addLayerBtn" title="Add Layer">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
            <div class="panel-body">
                <div class="layers-list" id="layersList">
                    ${this.renderLayers()}
                </div>
                <div class="layer-actions" style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
                    <button class="btn-secondary" id="duplicateLayerBtn">
                        <i class="fas fa-copy"></i> Duplicate
                    </button>
                    <button class="btn-secondary" id="mergeDownBtn">
                        <i class="fas fa-compress"></i> Merge Down
                    </button>
                    <button class="btn-secondary" id="groupLayersBtn">
                        <i class="fas fa-layer-group"></i> Group
                    </button>
                </div>
                ${this.selectedLayer ? this.renderLayerDetails() : ''}
            </div>
            <div class="panel-footer">
                <button class="btn-secondary" id="importLayerBtn">
                    <i class="fas fa-upload"></i> Import
                </button>
                <button class="btn-secondary" id="deleteLayerBtn" ${!this.selectedLayer ? 'disabled' : ''}>
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;

        this.setupEventListeners(panel);
        return panel;
    }

    renderLayers() {
        // Initialize layersManager if not exists
        if (!window.layersManager) {
            window.layersManager = new LayersManager();
        }

        const layers = window.layersManager.layers;
        
        // Ensure at least one layer exists
        if (layers.length === 0) {
            window.layersManager.addLayer('Background');
        }
        
        return layers.map((layer, index) => `
            <div class="layer-item ${index === window.layersManager.activeLayerIndex ? 'active' : ''}" 
                 data-layer-index="${index}" draggable="true">
                <img class="layer-thumb" src="${layer.thumbnail || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40"%3E%3Crect width="40" height="40" fill="%23333"/%3E%3C/svg%3E'}" alt="${layer.name}">
                <div class="layer-info">
                    <div class="layer-name">${layer.name}</div>
                    <div class="layer-controls">
                        <select class="blend-mode-select" style="font-size: 0.75rem; padding: 0.25rem;">
                            <option value="normal">Normal</option>
                            <option value="multiply">Multiply</option>
                            <option value="screen">Screen</option>
                            <option value="overlay">Overlay</option>
                        </select>
                    </div>
                </div>
                <div class="layer-controls-buttons">
                    <button class="layer-control-btn" data-action="visibility" data-index="${index}">
                        <i class="fas fa-${layer.visible ? 'eye' : 'eye-slash'}"></i>
                    </button>
                    <button class="layer-control-btn" data-action="lock" data-index="${index}">
                        <i class="fas fa-${layer.locked ? 'lock' : 'lock-open'}"></i>
                    </button>
                </div>
                <div class="layer-opacity">
                    <input type="range" class="opacity-slider" min="0" max="100" value="${layer.opacity * 100}" 
                           data-index="${index}" style="width: 60px;">
                </div>
            </div>
        `).join('');
    }

    renderLayerDetails() {
        if (!this.selectedLayer) return '';
        
        return `
            <div class="layer-details" style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
                <h4 style="font-size: 0.875rem; margin-bottom: 0.75rem;">Layer Details</h4>
                <div class="input-group">
                    <label>Name</label>
                    <input type="text" id="layerNameInput" value="${this.selectedLayer.name}" class="input-field">
                </div>
                <div class="input-group">
                    <label>Position</label>
                    <div style="display: flex; gap: 0.5rem;">
                        <input type="number" id="layerX" placeholder="X" class="input-field" style="flex: 1;">
                        <input type="number" id="layerY" placeholder="Y" class="input-field" style="flex: 1;">
                    </div>
                </div>
                <div class="input-group">
                    <label>Size</label>
                    <div style="display: flex; gap: 0.5rem;">
                        <input type="number" id="layerW" placeholder="Width" class="input-field" style="flex: 1;">
                        <input type="number" id="layerH" placeholder="Height" class="input-field" style="flex: 1;">
                    </div>
                </div>
            </div>
        `;
    }

    setupEventListeners(panel) {
        // Add layer
        panel.querySelector('#addLayerBtn')?.addEventListener('click', () => {
            if (window.layersManager) {
                window.layersManager.addLayer();
                this.refresh();
            }
        });

        // Layer selection
        panel.querySelectorAll('.layer-item').forEach(item => {
            item.addEventListener('click', () => {
                const index = parseInt(item.dataset.layerIndex);
                this.selectLayer(index);
            });

            // Drag and drop
            item.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', index);
            });

            item.addEventListener('dragover', (e) => {
                e.preventDefault();
            });

            item.addEventListener('drop', (e) => {
                e.preventDefault();
                const fromIndex = parseInt(e.dataTransfer.getData('text/plain'));
                const toIndex = parseInt(item.dataset.layerIndex);
                this.moveLayer(fromIndex, toIndex);
            });
        });

        // Visibility toggle
        panel.querySelectorAll('[data-action="visibility"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const index = parseInt(btn.dataset.index);
                if (window.layersManager) {
                    window.layersManager.toggleVisibility(index);
                    this.refresh();
                }
            });
        });

        // Lock toggle
        panel.querySelectorAll('[data-action="lock"]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const index = parseInt(btn.dataset.index);
                if (window.layersManager) {
                    window.layersManager.toggleLock(index);
                    this.refresh();
                }
            });
        });

        // Opacity sliders
        panel.querySelectorAll('.opacity-slider').forEach(slider => {
            slider.addEventListener('input', (e) => {
                const index = parseInt(e.target.dataset.index);
                const opacity = parseInt(e.target.value) / 100;
                if (window.layersManager && window.layersManager.layers[index]) {
                    window.layersManager.layers[index].opacity = opacity;
                }
            });
        });

        // Import/Add Image Overlay
        panel.querySelector('#importLayerBtn')?.addEventListener('click', () => {
            this.addImageOverlay();
        });

        // Delete layer
        panel.querySelector('#deleteLayerBtn')?.addEventListener('click', () => {
            if (this.selectedLayer && window.layersManager) {
                const index = window.layersManager.layers.indexOf(this.selectedLayer);
                window.layersManager.deleteLayer(index);
                this.selectedLayer = null;
                this.refresh();
            }
        });

        // Duplicate
        panel.querySelector('#duplicateLayerBtn')?.addEventListener('click', () => {
            if (this.selectedLayer && window.layersManager) {
                const index = window.layersManager.layers.indexOf(this.selectedLayer);
                window.layersManager.duplicateLayer(index);
                this.selectedLayer = window.layersManager.layers[index + 1];
                this.refresh();
            }
        });

        // Merge Down
        panel.querySelector('#mergeDownBtn')?.addEventListener('click', () => {
            if (this.selectedLayer && window.layersManager) {
                const index = window.layersManager.layers.indexOf(this.selectedLayer);
                window.layersManager.mergeDown(index);
                this.selectedLayer = window.layersManager.layers[Math.max(0, index - 1)];
                this.refresh();
            }
        });

        // Group Layers
        panel.querySelector('#groupLayersBtn')?.addEventListener('click', () => {
            if (window.layersManager) {
                // Get selected layers (for now, use active layer and next one)
                const activeIndex = window.layersManager.activeLayerIndex;
                if (activeIndex < window.layersManager.layers.length - 1) {
                    window.layersManager.groupLayers([activeIndex, activeIndex + 1]);
                    this.refresh();
                } else {
                    showError('Select multiple layers to group');
                }
            }
        });
    }

    selectLayer(index) {
        if (window.layersManager && window.layersManager.layers[index]) {
            this.selectedLayer = window.layersManager.layers[index];
            window.layersManager.setActiveLayer(index);
            this.refresh();
        }
    }

    moveLayer(fromIndex, toIndex) {
        if (window.layersManager) {
            const layers = window.layersManager.layers;
            const [moved] = layers.splice(fromIndex, 1);
            layers.splice(toIndex, 0, moved);
            window.layersManager.renderLayers();
            this.refresh();
        }
    }

    addImageOverlay() {
        // Create file input for image upload
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.style.display = 'none';
        
        input.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            try {
                showLoading();
                
                // Upload image as new layer
                const formData = new FormData();
                formData.append('file', file);
                formData.append('aspect_ratio', 'custom');
                
                const response = await window.apiClient.uploadImage(formData);
                const imageId = response.id;
                
                // Get image URL
                const imageUrl = await window.apiClient.getImage(imageId);
                
                // Add as new layer
                if (window.layersManager) {
                    const layerName = file.name || 'Image Overlay';
                    window.layersManager.addImageLayer(layerName, imageUrl, imageId);
                    this.refresh();
                }
                
                hideLoading();
            } catch (error) {
                hideLoading();
                console.error('Failed to add image overlay:', error);
                showError('Failed to add image overlay: ' + error.message);
            }
            
            // Remove input
            document.body.removeChild(input);
        });
        
        document.body.appendChild(input);
        input.click();
    }

    refresh() {
        if (window.rightPanelManager && window.rightPanelManager.currentGroup === 'layers') {
            window.rightPanelManager.renderGroup('layers');
        }
        // Update badge
        if (window.functionalGroupsManager && window.layersManager) {
            window.functionalGroupsManager.updateBadge('layers', window.layersManager.layers.length);
        }
    }
}

window.LayersPanel = LayersPanel;

