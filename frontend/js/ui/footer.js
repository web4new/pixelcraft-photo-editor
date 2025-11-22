class FooterManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateStatus();
    }

    setupEventListeners() {
        // Undo button - use event delegation to ensure it works
        const undoBtn = document.getElementById('undoBtn');
        if (undoBtn) {
            undoBtn.addEventListener('click', async (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (window.historyManager) {
                    await window.historyManager.undo();
                    this.updateUndoRedoState();
                }
            });
        }

        // Redo button - use event delegation to ensure it works
        const redoBtn = document.getElementById('redoBtn');
        if (redoBtn) {
            redoBtn.addEventListener('click', async (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (window.historyManager) {
                    await window.historyManager.redo();
                    this.updateUndoRedoState();
                }
            });
        }

        // Before/After button
        document.getElementById('beforeAfterBtn')?.addEventListener('click', () => {
            this.toggleBeforeAfter();
        });

        // Make zoom editable
        const zoomEl = document.getElementById('footerZoom');
        if (zoomEl) {
            zoomEl.addEventListener('click', () => {
                this.editZoom();
            });
        }
    }

    updateStatus() {
        // Update zoom
        if (window.canvasManager) {
            const zoom = Math.round(window.canvasManager.zoom * 100);
            const zoomEl = document.getElementById('footerZoom');
            if (zoomEl) {
                zoomEl.textContent = `${zoom}%`;
            }
        }

        // Update dimensions
        if (window.canvasManager && window.canvasManager.image) {
            const img = window.canvasManager.image;
            const dimsEl = document.getElementById('footerDimensions');
            if (dimsEl) {
                dimsEl.textContent = `${img.width} x ${img.height} px`;
            }
        }

        // Update DPI (default 72, can be changed)
        const dpiEl = document.getElementById('footerDPI');
        if (dpiEl) {
            dpiEl.textContent = '72 DPI';
        }
    }

    editZoom() {
        const zoomEl = document.getElementById('footerZoom');
        if (!zoomEl || !window.canvasManager) return;

        const currentZoom = Math.round(window.canvasManager.zoom * 100);
        const newZoom = prompt('Enter zoom percentage:', currentZoom);
        
        if (newZoom !== null) {
            const zoomValue = parseInt(newZoom);
            if (!isNaN(zoomValue) && zoomValue > 0 && zoomValue <= 500) {
                window.canvasManager.zoom = zoomValue / 100;
                window.canvasManager.updateCanvas();
                this.updateStatus();
            }
        }
    }

    toggleBeforeAfter() {
        if (!window.canvasInteractions) return;
        
        window.canvasInteractions.toggleBeforeAfter();
    }

    updateUndoRedoState() {
        if (!window.historyManager) {
            // Disable buttons if no history manager
            const undoBtn = document.getElementById('undoBtn');
            const redoBtn = document.getElementById('redoBtn');
            if (undoBtn) undoBtn.disabled = true;
            if (redoBtn) redoBtn.disabled = true;
            return;
        }

        const undoBtn = document.getElementById('undoBtn');
        const redoBtn = document.getElementById('redoBtn');

        if (undoBtn) {
            undoBtn.disabled = !window.historyManager.history || window.historyManager.historyIndex <= 0;
        }

        if (redoBtn) {
            redoBtn.disabled = !window.historyManager.history || window.historyManager.historyIndex >= window.historyManager.history.length - 1;
        }
    }
}

// Initialize footer manager
let footerManager;
document.addEventListener('DOMContentLoaded', () => {
    footerManager = new FooterManager();
    window.footerManager = footerManager;
    
    // Update status periodically
    setInterval(() => {
        footerManager.updateStatus();
        footerManager.updateUndoRedoState();
    }, 1000);
});

