class TextLayersManager {
    constructor(canvasManager) {
        this.canvasManager = canvasManager;
        this.canvas = canvasManager.canvas;
        this.ctx = canvasManager.ctx;
        this.textBoxes = [];
        this.selectedTextBox = null;
        this.isDragging = false;
        this.dragOffset = { x: 0, y: 0 };
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Canvas click to select/deselect text boxes
        this.canvas.addEventListener('click', (e) => {
            this.handleCanvasClick(e);
        });

        // Canvas mousedown for dragging
        this.canvas.addEventListener('mousedown', (e) => {
            this.handleMouseDown(e);
        });

        // Global mouse move and up for dragging
        document.addEventListener('mousemove', (e) => {
            if (this.isDragging && this.selectedTextBox) {
                this.handleMouseMove(e);
            }
        });

        document.addEventListener('mouseup', () => {
            if (this.isDragging) {
                this.isDragging = false;
            }
        });

        // Touch support
        this.canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length > 0) {
                this.handleMouseDown(e.touches[0]);
            }
        });

        document.addEventListener('touchmove', (e) => {
            if (this.isDragging && e.touches.length > 0) {
                e.preventDefault();
                this.handleMouseMove(e.touches[0]);
            }
        });

        document.addEventListener('touchend', () => {
            if (this.isDragging) {
                this.isDragging = false;
            }
        });
    }

    getCanvasCoordinates(e) {
        const rect = this.canvas.getBoundingClientRect();
        // Account for zoom
        const zoom = this.canvasManager.zoom || 1.0;
        const scaleX = (this.canvas.width / zoom) / rect.width;
        const scaleY = (this.canvas.height / zoom) / rect.height;
        
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    }

    handleCanvasClick(e) {
        const coords = this.getCanvasCoordinates(e);
        const clickedBox = this.textBoxes.find(box => this.isPointInTextBox(coords, box));
        
        if (clickedBox) {
            this.selectTextBox(clickedBox);
        } else {
            this.deselectTextBox();
        }
    }

    handleMouseDown(e) {
        const coords = this.getCanvasCoordinates(e);
        const clickedBox = this.textBoxes.find(box => this.isPointInTextBox(coords, box));
        
        if (clickedBox) {
            this.selectTextBox(clickedBox);
            this.isDragging = true;
            this.dragOffset = {
                x: coords.x - clickedBox.x,
                y: coords.y - clickedBox.y
            };
            e.preventDefault();
        }
    }

    handleMouseMove(e) {
        if (!this.selectedTextBox) return;
        
        const coords = this.getCanvasCoordinates(e);
        this.selectedTextBox.x = coords.x - this.dragOffset.x;
        this.selectedTextBox.y = coords.y - this.dragOffset.y;
        
        // Constrain to canvas bounds
        this.selectedTextBox.x = Math.max(0, Math.min(this.selectedTextBox.x, this.canvas.width - 10));
        this.selectedTextBox.y = Math.max(0, Math.min(this.selectedTextBox.y, this.canvas.height - 10));
        
        this.render();
        this.updateTextPanel();
    }

    isPointInTextBox(point, box) {
        // Simple bounding box check (can be improved with text metrics)
        const padding = 10;
        return point.x >= box.x - padding &&
               point.x <= box.x + (box.width || 200) + padding &&
               point.y >= box.y - padding &&
               point.y <= box.y + (box.height || 30) + padding;
    }

    addTextBox(x = null, y = null) {
        const defaultX = x !== null ? x : (this.canvas.width / 2 - 100);
        const defaultY = y !== null ? y : (this.canvas.height / 2);
        
        const textBox = {
            id: Date.now(),
            text: 'Double click to edit',
            x: defaultX,
            y: defaultY,
            width: 200,
            height: 30,
            fontSize: 24,
            fontFamily: 'Arial',
            fontWeight: '400',
            color: '#000000',
            align: 'left',
            opacity: 1.0,
            visible: true
        };
        
        this.textBoxes.push(textBox);
        this.selectTextBox(textBox);
        this.render();
        this.updateTextPanel();
        
        return textBox;
    }

    deleteTextBox(textBox) {
        const index = this.textBoxes.indexOf(textBox);
        if (index > -1) {
            this.textBoxes.splice(index, 1);
            if (this.selectedTextBox === textBox) {
                this.selectedTextBox = null;
            }
            this.render();
            this.updateTextPanel();
        }
    }

    selectTextBox(textBox) {
        this.selectedTextBox = textBox;
        this.render();
        this.updateTextPanel();
    }

    deselectTextBox() {
        this.selectedTextBox = null;
        this.render();
        this.updateTextPanel();
    }

    updateTextBox(textBox, properties) {
        Object.assign(textBox, properties);
        this.render();
        this.updateTextPanel();
    }

    render() {
        if (!this.canvas || !this.ctx) return;
        
        // Render all text boxes on top of the image
        this.textBoxes.forEach(box => {
            if (!box.visible) return;
            
            this.ctx.save();
            
            // Account for zoom
            const zoom = this.canvasManager.zoom || 1.0;
            if (zoom !== 1.0) {
                this.ctx.scale(zoom, zoom);
            }
            
            this.ctx.globalAlpha = box.opacity;
            this.ctx.font = `${box.fontWeight} ${box.fontSize}px ${box.fontFamily}`;
            this.ctx.fillStyle = box.color;
            this.ctx.textAlign = box.align || 'left';
            this.ctx.textBaseline = 'top';
            
            // Draw text
            const lines = box.text.split('\n');
            const lineHeight = box.fontSize * 1.2;
            lines.forEach((line, index) => {
                if (line.trim()) {
                    this.ctx.fillText(
                        line,
                        box.x / zoom,
                        (box.y / zoom) + (index * lineHeight)
                    );
                }
            });
            
            // Draw selection border if selected
            if (this.selectedTextBox === box) {
                this.ctx.strokeStyle = '#3A7BC8';
                this.ctx.lineWidth = 2 / zoom;
                this.ctx.setLineDash([5 / zoom, 5 / zoom]);
                
                // Calculate text bounds
                const textMetrics = this.ctx.measureText(box.text || 'Text');
                const textWidth = Math.max(textMetrics.width, 50);
                const textHeight = Math.max(lines.length * lineHeight, box.fontSize);
                
                this.ctx.strokeRect(
                    (box.x / zoom) - 5,
                    (box.y / zoom) - 5,
                    textWidth + 10,
                    textHeight + 10
                );
                this.ctx.setLineDash([]);
            }
            
            this.ctx.restore();
        });
    }

    updateTextPanel() {
        // Update text panel if it exists
        if (window.textPanel) {
            window.textPanel.textBoxes = this.textBoxes;
            window.textPanel.selectedTextBox = this.selectedTextBox;
            
            // Trigger panel re-render if right panel is active
            if (window.rightPanelManager && window.functionalGroupsManager) {
                if (window.functionalGroupsManager.activeGroup === 'text') {
                    window.rightPanelManager.renderPanel('text');
                }
            }
        }
    }

    getTextBoxes() {
        return this.textBoxes;
    }

    clear() {
        this.textBoxes = [];
        this.selectedTextBox = null;
        this.render();
        this.updateTextPanel();
    }
}

window.TextLayersManager = TextLayersManager;

