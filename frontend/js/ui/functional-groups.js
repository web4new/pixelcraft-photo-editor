class FunctionalGroupsManager {
    constructor() {
        this.activeGroup = null;
        this.groups = {
            adjustments: { name: 'Adjustments', shortcut: 'A' },
            filters: { name: 'Filters', shortcut: 'F' },
            crop: { name: 'Crop', shortcut: 'C' }
        };
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateBadges();
    }

    setupEventListeners() {
        // Group buttons
        document.querySelectorAll('.group-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const group = btn.dataset.group;
                this.selectGroup(group);
            });
        });

        // Mobile dock buttons
        document.querySelectorAll('.dock-btn').forEach(btn => {
            if (btn.dataset.group) {
                btn.addEventListener('click', () => {
                    const group = btn.dataset.group;
                    this.selectGroup(group);
                });
            }
        });
    }

    selectGroup(groupName) {
        // If clicking the same group, toggle panel
        if (this.activeGroup === groupName) {
            this.togglePanel();
            return;
        }

        // Auto-save crop if leaving crop panel
        if (this.activeGroup === 'crop' && groupName !== 'crop') {
            if (window.cropPanel && typeof window.cropPanel.applyCrop === 'function') {
                // Check if crop has been modified (not full image)
                const originalWidth = window.canvasManager?.originalImageData?.width || window.canvasManager?.image?.width || 0;
                const originalHeight = window.canvasManager?.originalImageData?.height || window.canvasManager?.image?.height || 0;
                
                const hasCropChanges = window.cropPanel.cropParams && (
                    window.cropPanel.cropParams.x !== 0 ||
                    window.cropPanel.cropParams.y !== 0 ||
                    window.cropPanel.cropParams.width !== originalWidth ||
                    window.cropPanel.cropParams.height !== originalHeight ||
                    window.cropPanel.cropParams.rotation !== 0 ||
                    window.cropPanel.cropParams.flipHorizontal ||
                    window.cropPanel.cropParams.flipVertical
                );
                
                // Always apply crop when leaving crop panel (if crop params are valid and changed)
                if (hasCropChanges && 
                    window.cropPanel.cropParams.width > 0 && 
                    window.cropPanel.cropParams.height > 0) {
                    // Apply crop synchronously before deactivating
                    window.cropPanel.applyCrop();
                    
                    // Hide overlay immediately
                    if (window.cropPanel.cropOverlay) {
                        window.cropPanel.cropOverlay.deactivate();
                    }
                } else {
                    // Just hide overlay if no changes
                    if (window.cropPanel.cropOverlay) {
                        window.cropPanel.cropOverlay.deactivate();
                    }
                }
            }
        }

        // Deactivate previous group
        if (this.activeGroup) {
            this.deactivateGroup(this.activeGroup);
        }

        // Activate new group
        this.activeGroup = groupName;
        this.activateGroup(groupName);

        // Update right panel content
        if (window.rightPanelManager) {
            window.rightPanelManager.renderGroup(groupName);
        }

        // On mobile, ensure panel is opened
        if (window.mobileHandler && window.mobileHandler.isMobile) {
            window.mobileHandler.openMobilePanel(groupName);
        }

        // Update mobile dock
        this.updateMobileDock();
    }

    activateGroup(groupName) {
        // Update button state
        const btn = document.querySelector(`.group-btn[data-group="${groupName}"]`);
        if (btn) {
            btn.classList.add('active');
        }
        
        // Also update mobile dock button
        const dockBtn = document.querySelector(`.dock-btn[data-group="${groupName}"]`);
        if (dockBtn) {
            dockBtn.classList.add('active');
        }

        // Open right panel if closed
        const rightPanel = document.getElementById('rightPanel');
        if (rightPanel) {
            rightPanel.classList.remove('closed');
            rightPanel.style.display = 'block';
            rightPanel.style.visibility = 'visible';
            rightPanel.style.opacity = '1';
        }
    }

    deactivateGroup(groupName) {
        const btn = document.querySelector(`.group-btn[data-group="${groupName}"]`);
        if (btn) {
            btn.classList.remove('active');
        }
    }

    togglePanel() {
        const rightPanel = document.getElementById('rightPanel');
        if (rightPanel) {
            rightPanel.classList.toggle('closed');
            
            // If closing, deactivate group
            if (rightPanel.classList.contains('closed')) {
                if (this.activeGroup) {
                    this.deactivateGroup(this.activeGroup);
                }
                this.activeGroup = null;
            } else {
                // If opening, reactivate group
                if (this.activeGroup) {
                    this.activateGroup(this.activeGroup);
                }
            }
        }
    }

    updateBadges() {
        // Update badges as needed
        // This will be called when data changes
        // Layers and Text functionality removed
    }

    updateBadge(groupName, count) {
        const badge = document.getElementById(`${groupName}Badge`);
        if (badge) {
            if (count > 0) {
                badge.textContent = count;
                badge.style.display = 'block';
            } else {
                badge.style.display = 'none';
            }
        }
    }

    updateMobileDock() {
        document.querySelectorAll('.dock-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.group === this.activeGroup) {
                btn.classList.add('active');
            }
        });
    }

    getActiveGroup() {
        return this.activeGroup;
    }
}

// Initialize functional groups manager
let functionalGroupsManager;
document.addEventListener('DOMContentLoaded', () => {
    functionalGroupsManager = new FunctionalGroupsManager();
    window.functionalGroupsManager = functionalGroupsManager;
});

