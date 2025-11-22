// Global variables
let canvasManager;
let adjustmentsManager;
let filtersManager;
let transformManager;
let drawingManager;
// Layers manager removed
let historyManager;
let exportManager;
let currentTool = 'move';

// Initialize editor
document.addEventListener('DOMContentLoaded', async () => {
    await initializeEditor();
    await loadImageFromURL();
    setupEventListeners();
});

async function initializeEditor() {
    // Initialize canvas manager first
    canvasManager = new CanvasManager('mainCanvas');
    window.canvasManager = canvasManager;
    
    // Store original image reference for before/after
    canvasManager.storeOriginal = function() {
        if (this.image) {
            this.originalImage = new Image();
            this.originalImage.src = this.image.src;
        }
    };
    
    // Initialize managers
    adjustmentsManager = new AdjustmentsManager(canvasManager, apiClient);
    window.adjustmentsManager = adjustmentsManager;
    
    filtersManager = new FiltersManager(canvasManager, apiClient);
    window.filtersManager = filtersManager;
    
    transformManager = new TransformManager(canvasManager, apiClient);
    window.transformManager = transformManager;
    
    drawingManager = new DrawingManager(canvasManager);
    window.drawingManager = drawingManager;
    
    // Text and Layers removed - no longer needed
    
    historyManager = new HistoryManager(canvasManager, apiClient);
    window.historyManager = historyManager;
    
    exportManager = new ExportManager(canvasManager, apiClient);
    window.exportManager = exportManager;
    
    // Initialize canvas interactions after canvas manager is ready
    setTimeout(() => {
        if (canvasManager.canvas) {
            canvasInteractions = new CanvasInteractions(canvasManager);
            window.canvasInteractions = canvasInteractions;
        }
    }, 100);
    
    // Update badges periodically
    setInterval(() => {
        if (window.functionalGroupsManager) {
            window.functionalGroupsManager.updateBadges();
        }
    }, 2000);
}

async function loadImageFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const imageId = urlParams.get('imageId') || sessionStorage.getItem('currentImageId');
    
    if (imageId) {
        try {
            showLoading();
            
            // Check if backend is accessible first
            try {
                await fetch(`${apiClient.baseURL}/api/images/recent?limit=1`).catch(() => {
                    throw new Error('Cannot connect to backend. Please make sure the backend server is running on http://localhost:8000');
                });
            } catch (backendError) {
                hideLoading();
                showError(backendError.message || 'Backend server is not running. Please start it with: python start_backend.bat');
                return;
            }
            
            await canvasManager.loadImage(parseInt(imageId));
            
            // Store original for before/after
            canvasManager.storeOriginal();
            
            // Update header with filename
            if (window.headerManager) {
                try {
                    const imageData = await apiClient.getRecentImages(1);
                    if (imageData && imageData.length > 0) {
                        const img = imageData.find(i => i.id === parseInt(imageId));
                        if (img) {
                            window.headerManager.setFilename(img.filename);
                            window.headerManager.setProjectName(img.filename);
                        }
                    }
                } catch (err) {
                    console.warn('Could not load image metadata:', err);
                }
            }
            
            // Update footer
            if (window.footerManager) {
                window.footerManager.updateStatus();
            }
            
            historyManager.saveState();
            hideLoading();
        } catch (error) {
            hideLoading();
            const errorMessage = error.message || 'Unknown error occurred';
            console.error('Image load error:', error);
            showError('Failed to load image: ' + errorMessage + '. Please check: 1) Backend is running, 2) Image ID exists, 3) Network connection');
        }
    } else {
        // No image ID, hide placeholder if showing
        const placeholder = document.getElementById('canvasPlaceholder');
        if (placeholder) placeholder.classList.remove('hidden');
    }
}

function setupEventListeners() {
    // Most event listeners are now handled by individual managers
    // (header, functional groups, right panel, footer, keyboard shortcuts)
    
    // Additional setup if needed
    setupAdvancedFeatures();
}

// Tool selection is now handled by functional groups
// These functions are kept for backward compatibility if needed

function setupAdvancedFeatures() {
    // Advanced features are now handled by AdvancedPanel
    // This function is kept for any additional setup if needed
}

// Global helper functions
function showLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.style.display = 'flex';
}

function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.style.display = 'none';
}

function showError(message) {
    // Create or update error message
    let errorDiv = document.querySelector('.error-message');
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        document.body.appendChild(errorDiv);
    }
    errorDiv.textContent = message;
    errorDiv.classList.add('show');
    
    setTimeout(() => {
        errorDiv.classList.remove('show');
    }, 5000);
}

