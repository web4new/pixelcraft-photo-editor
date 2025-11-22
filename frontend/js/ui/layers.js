class LayersManager {
    constructor() {
        this.layers = [];
        this.activeLayerIndex = 0;
        this.setupLayers();
    }

    setupLayers() {
        // Add layer button
        document.getElementById('addLayerBtn')?.addEventListener('click', () => {
            this.addLayer();
        });

        // Delete layer button
        document.getElementById('deleteLayerBtn')?.addEventListener('click', () => {
            this.deleteLayer();
        });
    }

    addLayer(name = 'New Layer') {
        const layer = {
            id: Date.now(),
            name: name,
            visible: true,
            locked: false,
            opacity: 1.0,
            thumbnail: null,
            type: 'image', // 'image', 'text', 'adjustment', etc.
            imageUrl: null,
            imageId: null,
            x: 0,
            y: 0,
            width: null,
            height: null,
            blendMode: 'normal'
        };

        this.layers.push(layer);
        this.activeLayerIndex = this.layers.length - 1;
        this.generateThumbnail(this.activeLayerIndex);
        this.renderLayers();
        this.updateCanvas();
    }

    addImageLayer(name, imageUrl, imageId) {
        const layer = {
            id: Date.now(),
            name: name,
            visible: true,
            locked: false,
            opacity: 1.0,
            thumbnail: null,
            type: 'image',
            imageUrl: imageUrl,
            imageId: imageId,
            x: 0,
            y: 0,
            width: null,
            height: null,
            blendMode: 'normal',
            imageElement: null // Will be loaded
        };

        // Load image
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            layer.width = img.width;
            layer.height = img.height;
            layer.imageElement = img;
            this.generateThumbnail(this.layers.indexOf(layer));
            this.renderLayers();
            this.updateCanvas();
        };
        img.src = imageUrl;

        this.layers.push(layer);
        this.activeLayerIndex = this.layers.length - 1;
        this.renderLayers();
    }

    updateCanvas() {
        if (!window.canvasManager || !window.canvasManager.canvas) return;
        
        const canvas = window.canvasManager.canvas;
        const ctx = window.canvasManager.ctx;
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw background image first
        if (window.canvasManager.image) {
            ctx.drawImage(window.canvasManager.image, 0, 0);
        }
        
        // Composite all visible layers on top
        this.layers.forEach((layer, index) => {
            if (!layer.visible || index === 0) return; // Skip background layer
            
            if (layer.type === 'image' && layer.imageElement) {
                ctx.save();
                ctx.globalAlpha = layer.opacity;
                ctx.globalCompositeOperation = layer.blendMode || 'normal';
                
                const zoom = window.canvasManager.zoom || 1.0;
                if (zoom !== 1.0) {
                    ctx.scale(zoom, zoom);
                    ctx.drawImage(
                        layer.imageElement,
                        layer.x / zoom,
                        layer.y / zoom,
                        (layer.width || layer.imageElement.width) / zoom,
                        (layer.height || layer.imageElement.height) / zoom
                    );
                } else {
                    ctx.drawImage(
                        layer.imageElement,
                        layer.x,
                        layer.y,
                        layer.width || layer.imageElement.width,
                        layer.height || layer.imageElement.height
                    );
                }
                
                ctx.restore();
            }
        });
        
        // Re-render text layers on top
        if (window.textLayersManager) {
            window.textLayersManager.render();
        }
    }

    generateThumbnail(layerIndex) {
        const layer = this.layers[layerIndex];
        if (!layer) return;

        // Create thumbnail canvas
        const thumbCanvas = document.createElement('canvas');
        thumbCanvas.width = 64;
        thumbCanvas.height = 64;
        const thumbCtx = thumbCanvas.getContext('2d');

        // Fill with background
        thumbCtx.fillStyle = '#333';
        thumbCtx.fillRect(0, 0, 64, 64);

        // If this is the background layer, use the main image
        if (layerIndex === 0 && window.canvasManager && window.canvasManager.image) {
            const img = window.canvasManager.image;
            const scale = Math.min(64 / img.width, 64 / img.height);
            const thumbWidth = img.width * scale;
            const thumbHeight = img.height * scale;
            const thumbX = (64 - thumbWidth) / 2;
            const thumbY = (64 - thumbHeight) / 2;
            
            thumbCtx.drawImage(img, thumbX, thumbY, thumbWidth, thumbHeight);
        } else if (layer.imageElement) {
            // For image layers, use the layer's image
            const img = layer.imageElement;
            const scale = Math.min(64 / img.width, 64 / img.height);
            const thumbWidth = img.width * scale;
            const thumbHeight = img.height * scale;
            const thumbX = (64 - thumbWidth) / 2;
            const thumbY = (64 - thumbHeight) / 2;
            
            thumbCtx.drawImage(img, thumbX, thumbY, thumbWidth, thumbHeight);
        }
        
        // Convert to data URL
        layer.thumbnail = thumbCanvas.toDataURL('image/png');
    }

    duplicateLayer(index) {
        if (index < 0 || index >= this.layers.length) return;
        
        const originalLayer = this.layers[index];
        const newLayer = {
            id: Date.now(),
            name: originalLayer.name + ' Copy',
            visible: originalLayer.visible,
            locked: originalLayer.locked,
            opacity: originalLayer.opacity,
            thumbnail: originalLayer.thumbnail,
            type: originalLayer.type
        };
        
        this.layers.splice(index + 1, 0, newLayer);
        this.activeLayerIndex = index + 1;
        this.generateThumbnail(this.activeLayerIndex);
        this.renderLayers();
    }

    mergeDown(index) {
        if (index <= 0 || index >= this.layers.length) {
            showError('Cannot merge this layer');
            return;
        }
        
        // Merge current layer with layer below
        const currentLayer = this.layers[index];
        const belowLayer = this.layers[index - 1];
        
        // In a real implementation, this would composite the layers
        // For now, we'll just combine their properties and remove the current layer
        belowLayer.opacity = Math.max(currentLayer.opacity, belowLayer.opacity);
        
        // Remove the merged layer
        this.layers.splice(index, 1);
        if (this.activeLayerIndex >= index) {
            this.activeLayerIndex = Math.max(0, this.activeLayerIndex - 1);
        }
        
        this.generateThumbnail(this.activeLayerIndex);
        this.renderLayers();
    }

    groupLayers(indices) {
        if (!indices || indices.length < 2) {
            showError('Select at least 2 layers to group');
            return;
        }
        
        // Create a group layer
        const groupLayer = {
            id: Date.now(),
            name: 'Group',
            visible: true,
            locked: false,
            opacity: 1.0,
            thumbnail: null,
            type: 'group',
            children: indices.map(i => this.layers[i])
        };
        
        // Remove grouped layers and insert group
        const sortedIndices = [...indices].sort((a, b) => b - a);
        sortedIndices.forEach(i => {
            this.layers.splice(i, 1);
        });
        
        const insertIndex = Math.min(...indices);
        this.layers.splice(insertIndex, 0, groupLayer);
        this.activeLayerIndex = insertIndex;
        
        this.generateThumbnail(this.activeLayerIndex);
        this.renderLayers();
    }

    deleteLayer() {
        if (this.layers.length <= 1) {
            showError('Cannot delete the last layer');
            return;
        }

        this.layers.splice(this.activeLayerIndex, 1);
        if (this.activeLayerIndex >= this.layers.length) {
            this.activeLayerIndex = this.layers.length - 1;
        }
        this.renderLayers();
    }

    toggleVisibility(index) {
        if (this.layers[index]) {
            this.layers[index].visible = !this.layers[index].visible;
            this.renderLayers();
            this.updateCanvas();
        }
    }

    toggleLock(index) {
        if (this.layers[index]) {
            this.layers[index].locked = !this.layers[index].locked;
            this.renderLayers();
        }
    }

    setActiveLayer(index) {
        this.activeLayerIndex = index;
        this.renderLayers();
    }

    renderLayers() {
        const layersList = document.getElementById('layersList');
        if (!layersList) return;

        layersList.innerHTML = '';

        // Add default background layer if no layers exist
        if (this.layers.length === 0) {
            this.layers.push({
                id: 'background',
                name: 'Background',
                visible: true,
                locked: true,
                opacity: 1.0,
                thumbnail: null
            });
        }

        this.layers.forEach((layer, index) => {
            const layerItem = document.createElement('div');
            layerItem.className = 'layer-item';
            if (index === this.activeLayerIndex) {
                layerItem.classList.add('active');
            }

            // Thumbnail
            const thumb = document.createElement('img');
            thumb.className = 'layer-thumb';
            thumb.src = layer.thumbnail || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40"%3E%3Crect width="40" height="40" fill="%23333"/%3E%3C/svg%3E';
            thumb.alt = layer.name;

            // Info
            const info = document.createElement('div');
            info.className = 'layer-info';
            const name = document.createElement('div');
            name.className = 'layer-name';
            name.textContent = layer.name;
            info.appendChild(name);

            // Controls
            const controls = document.createElement('div');
            controls.className = 'layer-controls';

            // Visibility toggle
            const visibilityBtn = document.createElement('button');
            visibilityBtn.className = 'layer-control-btn';
            visibilityBtn.innerHTML = layer.visible ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
            visibilityBtn.title = layer.visible ? 'Hide' : 'Show';
            visibilityBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleVisibility(index);
            });

            // Lock toggle
            const lockBtn = document.createElement('button');
            lockBtn.className = 'layer-control-btn';
            lockBtn.innerHTML = layer.locked ? '<i class="fas fa-lock"></i>' : '<i class="fas fa-lock-open"></i>';
            lockBtn.title = layer.locked ? 'Unlock' : 'Lock';
            lockBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleLock(index);
            });

            controls.appendChild(visibilityBtn);
            controls.appendChild(lockBtn);

            layerItem.appendChild(thumb);
            layerItem.appendChild(info);
            layerItem.appendChild(controls);

            layerItem.addEventListener('click', () => {
                this.setActiveLayer(index);
            });

            layersList.appendChild(layerItem);
        });
    }

    getActiveLayer() {
        return this.layers[this.activeLayerIndex];
    }
}

