class ZoomPanel {
    constructor() {
        this.snapToPixel = false;
    }

    render() {
        const panel = document.createElement('div');
        panel.className = 'panel-content-wrapper';
        
        panel.innerHTML = `
            <div class="panel-header-custom">
                <h3>Zoom & Navigation</h3>
                <div class="panel-header-actions">
                    <button class="btn-icon" id="fitToScreenBtn" title="Fit to Screen">
                        <i class="fas fa-expand"></i>
                    </button>
                </div>
            </div>
            <div class="panel-body">
                <div class="zoom-controls">
                    <div class="slider-group">
                        <label>Zoom Level</label>
                        <div class="slider-container">
                            <input type="range" id="zoomSlider" min="10" max="500" value="100" class="slider">
                            <span class="slider-value" id="zoomSliderValue">100%</span>
                        </div>
                    </div>
                    <div class="zoom-presets" style="margin-top: 1rem;">
                        <label style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem; display: block;">Presets</label>
                        <div class="preset-buttons">
                            <button class="preset-btn" data-zoom="25">25%</button>
                            <button class="preset-btn" data-zoom="50">50%</button>
                            <button class="preset-btn" data-zoom="75">75%</button>
                            <button class="preset-btn active" data-zoom="100">100%</button>
                            <button class="preset-btn" data-zoom="200">200%</button>
                        </div>
                    </div>
                    <div class="zoom-actions" style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                        <button class="btn-secondary" id="actualSizeBtn">
                            <i class="fas fa-expand-arrows-alt"></i> Actual Size
                        </button>
                        <button class="btn-secondary" id="fitToScreenBtn2">
                            <i class="fas fa-compress"></i> Fit to Screen
                        </button>
                    </div>
                </div>
                <div class="navigator-section" style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--border-color);">
                    <label style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem; display: block;">Navigator</label>
                    <div class="navigator-minimap" id="navigatorMinimap">
                        <canvas id="navigatorCanvas" width="200" height="150" style="width: 100%; height: auto; border: 1px solid var(--border-color); border-radius: 4px; cursor: move;"></canvas>
                        <div class="navigator-viewport" id="navigatorViewport"></div>
                    </div>
                </div>
                <div class="option-group" style="margin-top: 1rem;">
                    <label>
                        <input type="checkbox" id="snapToPixel" ${this.snapToPixel ? 'checked' : ''}>
                        Snap to Pixel
                    </label>
                </div>
            </div>
            <div class="panel-footer">
                <button class="btn-secondary" id="smoothZoomToggle">
                    <i class="fas fa-smooth"></i> Smooth Zoom
                </button>
            </div>
        `;

        this.setupEventListeners(panel);
        this.initNavigator();
        return panel;
    }

    setupEventListeners(panel) {
        // Zoom slider
        const zoomSlider = panel.querySelector('#zoomSlider');
        const zoomValue = panel.querySelector('#zoomSliderValue');
        if (zoomSlider && zoomValue) {
            zoomSlider.addEventListener('input', (e) => {
                const zoom = parseInt(e.target.value);
                zoomValue.textContent = `${zoom}%`;
                if (window.canvasManager) {
                    window.canvasManager.zoom = zoom / 100;
                    window.canvasManager.updateCanvas();
                    this.updateNavigator();
                }
            });
        }

        // Zoom presets
        panel.querySelectorAll('.preset-btn[data-zoom]').forEach(btn => {
            btn.addEventListener('click', () => {
                panel.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const zoom = parseInt(btn.dataset.zoom);
                if (window.canvasManager) {
                    window.canvasManager.zoom = zoom / 100;
                    window.canvasManager.updateCanvas();
                    if (zoomSlider) zoomSlider.value = zoom;
                    if (zoomValue) zoomValue.textContent = `${zoom}%`;
                    this.updateNavigator();
                }
            });
        });

        // Fit to screen
        panel.querySelector('#fitToScreenBtn')?.addEventListener('click', () => {
            this.fitToScreen();
        });

        panel.querySelector('#fitToScreenBtn2')?.addEventListener('click', () => {
            this.fitToScreen();
        });

        // Actual size
        panel.querySelector('#actualSizeBtn')?.addEventListener('click', () => {
            this.actualSize();
        });

        // Snap to pixel
        panel.querySelector('#snapToPixel')?.addEventListener('change', (e) => {
            this.snapToPixel = e.target.checked;
        });
    }

    initNavigator() {
        // Initialize navigator minimap
        this.updateNavigator();
    }

    updateNavigator() {
        const navigatorCanvas = document.getElementById('navigatorCanvas');
        const viewport = document.getElementById('navigatorViewport');
        
        if (!navigatorCanvas || !window.canvasManager || !window.canvasManager.image) return;

        const ctx = navigatorCanvas.getContext('2d');
        const img = window.canvasManager.image;
        const canvasRect = navigatorCanvas.getBoundingClientRect();
        
        // Calculate scale to fit image in navigator
        const scale = Math.min(canvasRect.width / img.width, canvasRect.height / img.height);
        const navWidth = img.width * scale;
        const navHeight = img.height * scale;
        const navX = (canvasRect.width - navWidth) / 2;
        const navY = (canvasRect.height - navHeight) / 2;

        // Clear and draw image thumbnail
        ctx.clearRect(0, 0, navigatorCanvas.width, navigatorCanvas.height);
        ctx.drawImage(img, navX, navY, navWidth, navHeight);

        // Draw viewport rectangle
        if (viewport) {
            const zoom = window.canvasManager.zoom;
            const viewportWidth = (canvasRect.width / zoom) * scale;
            const viewportHeight = (canvasRect.height / zoom) * scale;
            const viewportX = navX - (window.canvasManager.panX * scale / zoom);
            const viewportY = navY - (window.canvasManager.panY * scale / zoom);

            viewport.style.width = `${viewportWidth}px`;
            viewport.style.height = `${viewportHeight}px`;
            viewport.style.left = `${viewportX}px`;
            viewport.style.top = `${viewportY}px`;
        }
    }

    fitToScreen() {
        if (window.canvasManager) {
            window.canvasManager.fitToCanvas();
            this.updateNavigator();
            const zoomSlider = document.getElementById('zoomSlider');
            const zoomValue = document.getElementById('zoomSliderValue');
            if (zoomSlider && zoomValue) {
                const zoom = Math.round(window.canvasManager.zoom * 100);
                zoomSlider.value = zoom;
                zoomValue.textContent = `${zoom}%`;
            }
        }
    }

    actualSize() {
        if (window.canvasManager) {
            window.canvasManager.zoom = 1;
            window.canvasManager.panX = 0;
            window.canvasManager.panY = 0;
            window.canvasManager.updateCanvas();
            this.updateNavigator();
            const zoomSlider = document.getElementById('zoomSlider');
            const zoomValue = document.getElementById('zoomSliderValue');
            if (zoomSlider && zoomValue) {
                zoomSlider.value = 100;
                zoomValue.textContent = '100%';
            }
        }
    }
}

window.ZoomPanel = ZoomPanel;

