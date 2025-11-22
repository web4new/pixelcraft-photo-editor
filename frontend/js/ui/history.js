class HistoryManager {
    constructor(canvasManager, apiClient) {
        this.canvasManager = canvasManager;
        this.apiClient = apiClient;
        this.history = [];
        this.historyIndex = -1;
        this.maxHistorySize = 50;
        this.setupKeyboardShortcuts();
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl+Z or Cmd+Z for undo
            if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
                e.preventDefault();
                this.undo();
            }
            // Ctrl+Y or Ctrl+Shift+Z or Cmd+Shift+Z for redo
            if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
                e.preventDefault();
                this.redo();
            }
        });
    }

    saveState() {
        const imageId = this.canvasManager.getCurrentImageId();
        if (!imageId || !this.canvasManager.canvas) return;

        // Remove any states after current index (when new action after undo)
        if (this.historyIndex < this.history.length - 1) {
            this.history = this.history.slice(0, this.historyIndex + 1);
        }

        // Save canvas state as data URL for undo/redo
        // This allows us to restore the exact state without relying on backend
        const canvasData = this.canvasManager.canvas.toDataURL('image/png');

        // Add new state
        const state = {
            imageId: imageId,
            canvasData: canvasData, // Store canvas state
            timestamp: Date.now()
        };

        this.history.push(state);
        this.historyIndex = this.history.length - 1;

        // Limit history size
        if (this.history.length > this.maxHistorySize) {
            this.history.shift();
            this.historyIndex--;
        }

        // Update footer buttons immediately and after a short delay
        if (window.footerManager) {
            window.footerManager.updateUndoRedoState();
        }
        
        setTimeout(() => {
            if (window.footerManager) {
                window.footerManager.updateUndoRedoState();
            }
        }, 100);
    }

    async undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            const state = this.history[this.historyIndex];
            await this.restoreState(state);
            
            // Update footer buttons
            if (window.footerManager) {
                window.footerManager.updateUndoRedoState();
            }
        }
    }

    async redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            const state = this.history[this.historyIndex];
            await this.restoreState(state);
            
            // Update footer buttons
            if (window.footerManager) {
                window.footerManager.updateUndoRedoState();
            }
        }
    }

    async restoreState(state) {
        try {
            showLoading();
            
            // If we have canvas data, restore from it directly (faster and more accurate)
            if (state.canvasData) {
                const img = new Image();
                img.crossOrigin = 'anonymous';
                
                await new Promise((resolve, reject) => {
                    img.onload = () => {
                        // Restore canvas state
                        const canvas = this.canvasManager.canvas;
                        const ctx = this.canvasManager.ctx;
                        const container = canvas.parentElement;
                        
                        if (container) {
                            const containerWidth = container.clientWidth;
                            const containerHeight = container.clientHeight;
                            
                            if (containerWidth > 0 && containerHeight > 0) {
                                canvas.width = containerWidth;
                                canvas.height = containerHeight;
                            }
                        }
                        
                        // Draw the restored image
                        this.canvasManager.image = img;
                        this.canvasManager.fitToCanvas();
                        this.canvasManager.updateCanvas();
                        
                        // Update footer
                        if (window.footerManager) {
                            window.footerManager.updateStatus();
                            window.footerManager.updateUndoRedoState();
                        }
                        
                        resolve();
                    };
                    img.onerror = reject;
                    img.src = state.canvasData;
                });
            } else {
                // Fallback: load from backend
                await this.canvasManager.loadImage(state.imageId);
                
                // CRITICAL: Ensure canvas fits after undo/redo
                if (this.canvasManager) {
                    this.canvasManager.fitToCanvas();
                    this.canvasManager.updateCanvas();
                }
                
                // Update footer after image loads
                if (window.footerManager) {
                    window.footerManager.updateUndoRedoState();
                }
            }
            
            hideLoading();
        } catch (error) {
            hideLoading();
            console.error('Failed to restore state:', error);
            showError('Failed to restore state: ' + error.message);
        }
    }

    async resetToOriginal() {
        const imageId = this.canvasManager.getCurrentImageId();
        if (!imageId) return;

        try {
            showLoading();
            // Reload original image
            const imageUrl = await this.apiClient.getOriginalImage(imageId);
            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            await new Promise((resolve, reject) => {
                img.onload = () => {
                    this.canvasManager.drawImage(img);
                    resolve();
                };
                img.onerror = reject;
                img.src = imageUrl;
            });

            this.saveState();
            hideLoading();
        } catch (error) {
            hideLoading();
            console.error('Failed to reset to original:', error);
            showError('Failed to reset to original: ' + error.message);
        }
    }

    clear() {
        this.history = [];
        this.historyIndex = -1;
    }
}

