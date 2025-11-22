class RightPanelManager {
    constructor() {
        this.panelWrapper = document.getElementById('panelWrapper');
        this.currentGroup = null;
        this.panelComponents = {};
        
        this.init();
    }

    init() {
        // Initialize panel components
        // Delay registration to ensure panel classes are loaded
        setTimeout(() => {
            this.registerPanels();
        }, 200);
    }

    registerPanels() {
        // Register panel classes - try multiple times if not loaded yet
        let attempts = 0;
        const maxAttempts = 10;
        
        const tryRegister = () => {
            attempts++;
            
            // Check if panel classes are available
            const hasAdjustments = typeof window.AdjustmentsPanel === 'function';
            const hasFilters = typeof window.FiltersPanel === 'function';
            const hasCrop = typeof window.CropPanel === 'function';
            
            if (hasAdjustments && hasFilters && hasCrop) {
                // All panels loaded, register them
                this.panelComponents = {
                    adjustments: window.AdjustmentsPanel,
                    filters: window.FiltersPanel,
                    crop: window.CropPanel
                };
                console.log('Panel classes registered successfully');
            } else if (attempts < maxAttempts) {
                // Not all loaded yet, try again
                setTimeout(tryRegister, 100);
            } else {
                // Max attempts reached, register what we have
                console.warn('Some panel classes not loaded after max attempts');
                this.panelComponents = {
                    adjustments: window.AdjustmentsPanel || null,
                    filters: window.FiltersPanel || null,
                    crop: window.CropPanel || null
                };
            }
        };
        
        tryRegister();
    }

    renderGroup(groupName) {
        this.currentGroup = groupName;
        
        // Ensure panelWrapper exists
        if (!this.panelWrapper) {
            this.panelWrapper = document.getElementById('panelWrapper');
            if (!this.panelWrapper) {
                console.error('panelWrapper not found in DOM');
                return;
            }
        }
        
        // Hide placeholder
        const placeholder = document.getElementById('panelPlaceholder');
        if (placeholder) {
            placeholder.style.display = 'none';
        }

        // Ensure panels are registered
        if (Object.keys(this.panelComponents).length === 0) {
            this.registerPanels();
        }

        // Get panel component class
        const PanelClass = this.panelComponents[groupName];
        
        if (PanelClass && typeof PanelClass === 'function') {
            try {
                // Instantiate panel class
                const panelInstance = new PanelClass();
                
                // Store crop panel instance globally for auto-save
                if (groupName === 'crop') {
                    window.cropPanel = panelInstance;
                }
                
                if (panelInstance && typeof panelInstance.render === 'function') {
                    // Use registered panel component
                    this.panelWrapper.innerHTML = '';
                    const panelElement = panelInstance.render();
                    
                    if (panelElement) {
                        this.panelWrapper.appendChild(panelElement);
                        
                        // Setup event listeners if panel has setupEventListeners method
                        if (typeof panelInstance.setupEventListeners === 'function') {
                            panelInstance.setupEventListeners(panelElement);
                        }
                        
                        // On mobile, ensure panel is visible after rendering
                        if (window.mobileHandler && window.mobileHandler.isMobile) {
                            setTimeout(() => {
                                const rightPanel = document.getElementById('rightPanel');
                                if (rightPanel) {
                                    rightPanel.classList.remove('closed');
                                    rightPanel.style.display = 'flex';
                                    rightPanel.style.visibility = 'visible';
                                    rightPanel.style.opacity = '1';
                                    rightPanel.style.transform = 'translateY(0)';
                                    
                                    // Ensure panel wrapper is visible
                                    const panelWrapper = document.getElementById('panelWrapper');
                                    if (panelWrapper) {
                                        panelWrapper.style.display = 'flex';
                                        panelWrapper.style.visibility = 'visible';
                                    }
                                }
                            }, 50);
                        }
                        
                        console.log(`Panel ${groupName} rendered successfully`);
                        return;
                    } else {
                        console.error(`Panel ${groupName} render() returned null or undefined`);
                    }
                } else {
                    console.error(`Panel ${groupName} instance does not have render() method`);
                }
            } catch (error) {
                console.error(`Error rendering panel ${groupName}:`, error);
                console.error('Error stack:', error.stack);
                showError(`Failed to load ${groupName} panel: ${error.message}`);
            }
        } else {
            console.warn(`Panel class for ${groupName} not found or not a function. Available:`, Object.keys(this.panelComponents));
        }
        
        // Fallback: render basic panel structure
        this.renderBasicPanel(groupName);
        
        // On mobile, ensure panel is visible after rendering
        if (window.mobileHandler && window.mobileHandler.isMobile) {
            setTimeout(() => {
                const rightPanel = document.getElementById('rightPanel');
                if (rightPanel) {
                    rightPanel.classList.remove('closed');
                    rightPanel.style.display = 'flex';
                    rightPanel.style.visibility = 'visible';
                    rightPanel.style.opacity = '1';
                    rightPanel.style.transform = 'translateY(0)';
                    
                    // Ensure panel wrapper is visible
                    const panelWrapper = document.getElementById('panelWrapper');
                    if (panelWrapper) {
                        panelWrapper.style.display = 'flex';
                        panelWrapper.style.visibility = 'visible';
                    }
                }
            }, 50);
        }
    }

    renderBasicPanel(groupName) {
        const groupInfo = window.functionalGroupsManager?.groups[groupName] || { name: groupName };
        
        const panelHTML = `
            <div class="panel-content-wrapper">
                <div class="panel-header-custom">
                    <h3>${groupInfo.name}</h3>
                    <div class="panel-header-actions">
                        <button class="btn-icon" title="Reset">
                            <i class="fas fa-undo"></i>
                        </button>
                    </div>
                </div>
                <div class="panel-body">
                    <p style="color: var(--text-secondary); text-align: center; padding: 2rem;">
                        Panel content for ${groupInfo.name} will be implemented here.
                    </p>
                </div>
                <div class="panel-footer">
                    <button class="btn-secondary">Cancel</button>
                    <button class="btn-primary">Apply</button>
                </div>
            </div>
        `;

        this.panelWrapper.innerHTML = panelHTML;
    }

    closePanel() {
        const rightPanel = document.getElementById('rightPanel');
        if (rightPanel) {
            rightPanel.classList.add('closed');
        }
        this.currentGroup = null;
    }

    openPanel() {
        const rightPanel = document.getElementById('rightPanel');
        if (rightPanel) {
            rightPanel.classList.remove('closed');
        }
    }
}

// Initialize right panel manager
let rightPanelManager;
document.addEventListener('DOMContentLoaded', () => {
    rightPanelManager = new RightPanelManager();
    window.rightPanelManager = rightPanelManager;
});

