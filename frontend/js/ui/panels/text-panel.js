class TextPanel {
    constructor() {
        this.textBoxes = [];
        this.selectedTextBox = null;
        window.textPanel = this;
    }

    render() {
        const panel = document.createElement('div');
        panel.className = 'panel-content-wrapper';
        
        panel.innerHTML = `
            <div class="panel-header-custom">
                <h3>Text</h3>
                <div class="panel-header-actions">
                    <button class="btn-icon" id="addTextBoxBtn" title="Add Text">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
            </div>
            <div class="panel-body">
                <div class="text-boxes-list" id="textBoxesList">
                    ${this.renderTextBoxes()}
                </div>
                ${this.selectedTextBox ? this.renderTextControls() : this.renderQuickPresets()}
            </div>
            <div class="panel-footer">
                <button class="btn-secondary" id="deleteTextBoxBtn" ${!this.selectedTextBox ? 'disabled' : ''}>
                    <i class="fas fa-trash"></i> Delete
                </button>
                <button class="btn-primary" id="applyTextBtn">Apply</button>
            </div>
        `;

        this.setupEventListeners(panel);
        return panel;
    }

    renderTextBoxes() {
        if (this.textBoxes.length === 0) {
            return '<p style="color: var(--text-secondary); text-align: center; padding: 2rem;">No text boxes. Click + to add.</p>';
        }

        return this.textBoxes.map((box, index) => `
            <div class="text-box-item ${this.selectedTextBox === box ? 'active' : ''}" data-index="${index}">
                <div class="text-box-preview">${box.text || 'Text'}</div>
                <div class="text-box-name">Text ${index + 1}</div>
            </div>
        `).join('');
    }

    renderQuickPresets() {
        return `
            <div class="text-presets" style="margin-top: 1rem;">
                <label style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem; display: block;">Quick Presets</label>
                <div class="preset-buttons">
                    <button class="preset-btn" data-preset="heading">
                        <i class="fas fa-heading"></i>
                        <span>Heading</span>
                    </button>
                    <button class="preset-btn" data-preset="subheading">
                        <i class="fas fa-text-height"></i>
                        <span>Subheading</span>
                    </button>
                    <button class="preset-btn" data-preset="caption">
                        <i class="fas fa-quote-left"></i>
                        <span>Caption</span>
                    </button>
                </div>
            </div>
        `;
    }

    renderTextControls() {
        if (!this.selectedTextBox) return '';
        
        const box = this.selectedTextBox;
        
        return `
            <div class="text-controls" style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
                <div class="input-group">
                    <label>Text</label>
                    <textarea id="textContent" class="input-field" rows="3" style="resize: vertical;">${box.text || ''}</textarea>
                </div>
                <div class="input-group">
                    <label>Font Family</label>
                    <select id="textFontFamily" class="input-field">
                        <option value="Arial">Arial</option>
                        <option value="Helvetica">Helvetica</option>
                        <option value="Times New Roman">Times New Roman</option>
                        <option value="Courier New">Courier New</option>
                        <option value="Georgia">Georgia</option>
                    </select>
                </div>
                <div class="input-group">
                    <label>Font Weight</label>
                    <select id="textFontWeight" class="input-field">
                        <option value="300">Light</option>
                        <option value="400" selected>Regular</option>
                        <option value="600">Semi Bold</option>
                        <option value="700">Bold</option>
                    </select>
                </div>
                <div class="input-group">
                    <label>Size</label>
                    <input type="number" id="textSize" value="${box.size || 20}" min="10" max="200" class="input-field">
                </div>
                <div class="input-group">
                    <label>Color</label>
                    <input type="color" id="textColor" value="${box.color || '#000000'}" class="input-field">
                </div>
                <div class="input-group">
                    <label>Alignment</label>
                    <div class="alignment-buttons">
                        <button class="align-btn" data-align="left"><i class="fas fa-align-left"></i></button>
                        <button class="align-btn" data-align="center"><i class="fas fa-align-center"></i></button>
                        <button class="align-btn" data-align="right"><i class="fas fa-align-right"></i></button>
                    </div>
                </div>
                <div class="input-group">
                    <label>Letter Spacing</label>
                    <input type="range" id="textLetterSpacing" min="-5" max="20" value="${box.letterSpacing || 0}" class="slider">
                    <span class="slider-value">${box.letterSpacing || 0}px</span>
                </div>
                <div class="input-group">
                    <label>Line Height</label>
                    <input type="range" id="textLineHeight" min="0.5" max="3" step="0.1" value="${box.lineHeight || 1.2}" class="slider">
                    <span class="slider-value">${box.lineHeight || 1.2}</span>
                </div>
                <div class="input-group">
                    <label>Effects</label>
                    <div class="effect-options">
                        <label><input type="checkbox" id="textShadow"> Shadow</label>
                        <label><input type="checkbox" id="textStroke"> Stroke</label>
                    </div>
                </div>
            </div>
        `;
    }

    setupEventListeners(panel) {
        // Add text box
        panel.querySelector('#addTextBoxBtn')?.addEventListener('click', () => {
            this.addTextBox();
        });

        // Text box selection
        panel.querySelectorAll('.text-box-item').forEach(item => {
            item.addEventListener('click', () => {
                const index = parseInt(item.dataset.index);
                this.selectTextBox(index);
            });
        });

        // Preset buttons
        panel.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.applyPreset(btn.dataset.preset);
            });
        });

        // Text controls
        if (this.selectedTextBox) {
            panel.querySelector('#textContent')?.addEventListener('input', (e) => {
                this.selectedTextBox.text = e.target.value;
            });

            panel.querySelector('#textSize')?.addEventListener('input', (e) => {
                this.selectedTextBox.size = parseInt(e.target.value);
            });

            panel.querySelector('#textColor')?.addEventListener('change', (e) => {
                this.selectedTextBox.color = e.target.value;
            });
        }

        // Apply button
        panel.querySelector('#applyTextBtn')?.addEventListener('click', () => {
            this.applyText();
        });

        // Delete button
        panel.querySelector('#deleteTextBoxBtn')?.addEventListener('click', () => {
            this.deleteTextBox();
        });
    }

    addTextBox() {
        const newBox = {
            text: 'New Text',
            size: 20,
            color: '#000000',
            x: 100,
            y: 100,
            fontFamily: 'Arial',
            fontWeight: 400,
            alignment: 'left',
            letterSpacing: 0,
            lineHeight: 1.2
        };
        this.textBoxes.push(newBox);
        this.selectedTextBox = newBox;
        this.refresh();
    }

    selectTextBox(index) {
        if (this.textBoxes[index]) {
            this.selectedTextBox = this.textBoxes[index];
            this.refresh();
        }
    }

    applyPreset(preset) {
        const presets = {
            heading: { size: 48, fontWeight: 700, lineHeight: 1.2 },
            subheading: { size: 32, fontWeight: 600, lineHeight: 1.3 },
            caption: { size: 14, fontWeight: 400, lineHeight: 1.5 }
        };

        if (presets[preset]) {
            this.addTextBox();
            Object.assign(this.selectedTextBox, presets[preset]);
            this.refresh();
        }
    }

    async applyText() {
        if (!window.canvasManager) return;
        
        const imageId = window.canvasManager.getCurrentImageId();
        if (!imageId) return;

        // Apply all text boxes to the image
        if (!window.textLayersManager || window.textLayersManager.getTextBoxes().length === 0) {
            showError('No text boxes to apply');
            return;
        }

        try {
            showLoading();
            
            const textBoxes = window.textLayersManager.getTextBoxes();
            
            // Apply each text box to the image via backend
            for (const box of textBoxes) {
                if (!box.visible || !box.text || box.text.trim() === '') continue;
                
                const rgb = this.hexToRgb(box.color);
                await window.apiClient.addText(
                    imageId,
                    box.text,
                    Math.round(box.x),
                    Math.round(box.y),
                    rgb,
                    box.fontSize
                );
            }
            
            await window.canvasManager.loadImage(imageId);
            
            // CRITICAL: Ensure canvas fits after text operation
            if (window.canvasManager) {
                window.canvasManager.fitToCanvas();
                window.canvasManager.updateCanvas();
            }
            
            // Re-render text boxes on top of the new image
            if (window.textLayersManager) {
                window.textLayersManager.render();
            }
            
            // Save state to history AFTER image is loaded
            if (window.historyManager) {
                window.historyManager.saveState();
            }
            
            // Keep text panel active
            if (window.functionalGroupsManager) {
                window.functionalGroupsManager.activeGroup = 'text';
                window.functionalGroupsManager.activateGroup('text');
            }
            
            hideLoading();
        } catch (error) {
            hideLoading();
            console.error('Failed to apply text:', error);
            showError('Failed to apply text: ' + error.message);
        }
    }

    deleteTextBox() {
        if (this.selectedTextBox) {
            const index = this.textBoxes.indexOf(this.selectedTextBox);
            if (index > -1) {
                this.textBoxes.splice(index, 1);
                this.selectedTextBox = null;
                this.refresh();
            }
        }
    }

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? [
            parseInt(result[1], 16),
            parseInt(result[2], 16),
            parseInt(result[3], 16)
        ] : [0, 0, 0];
    }

    refresh() {
        if (window.rightPanelManager && window.rightPanelManager.currentGroup === 'text') {
            window.rightPanelManager.renderGroup('text');
        }
        // Update badge
        if (window.functionalGroupsManager) {
            window.functionalGroupsManager.updateBadge('text', this.textBoxes.length);
        }
    }
}

window.TextPanel = TextPanel;

