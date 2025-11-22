class MobileHandler {
    constructor() {
        this.isMobile = window.innerWidth < 768;
        this.isTablet = window.innerWidth >= 768 && window.innerWidth <= 1024;
        this.init();
    }

    init() {
        this.setupResponsive();
        this.setupTouchGestures();
        this.setupMobileDock();
        this.handleResize();
    }

    setupResponsive() {
        window.addEventListener('resize', () => {
            this.handleResize();
        });
    }

    handleResize() {
        const wasMobile = this.isMobile;
        this.isMobile = window.innerWidth < 768;
        this.isTablet = window.innerWidth >= 768 && window.innerWidth <= 1024;

        if (wasMobile !== this.isMobile) {
            this.updateLayout();
        }
    }

    updateLayout() {
        const leftSidebar = document.getElementById('leftSidebar');
        const rightPanel = document.getElementById('rightPanel');
        const mobileDock = document.getElementById('mobileDock');
        const header = document.getElementById('editorHeader');

        if (this.isMobile) {
            // Mobile layout
            if (leftSidebar) leftSidebar.style.display = 'none';
            if (mobileDock) mobileDock.style.display = 'flex';
            
            // Header adjustments
            if (header) {
                const center = header.querySelector('.header-center');
                if (center) center.style.display = 'none';
            }
        } else {
            // Desktop layout
            if (leftSidebar) leftSidebar.style.display = 'flex';
            if (mobileDock) mobileDock.style.display = 'none';
            
            if (header) {
                const center = header.querySelector('.header-center');
                if (center) center.style.display = 'block';
            }
        }
    }

    setupTouchGestures() {
        // Enhanced touch support for mobile
        const canvas = document.getElementById('mainCanvas');
        if (!canvas) return;

        // Long press for before/after (300ms)
        let longPressTimer = null;
        let longPressTarget = null;

        canvas.addEventListener('touchstart', (e) => {
            longPressTarget = e.touches[0];
            longPressTimer = setTimeout(() => {
                if (window.canvasInteractions) {
                    window.canvasInteractions.showBeforeAfter();
                }
            }, 300);
        });

        canvas.addEventListener('touchmove', () => {
            if (longPressTimer) {
                clearTimeout(longPressTimer);
                longPressTimer = null;
            }
        });

        canvas.addEventListener('touchend', () => {
            if (longPressTimer) {
                clearTimeout(longPressTimer);
                longPressTimer = null;
            }
            if (window.canvasInteractions && window.canvasInteractions.isShowingBeforeAfter) {
                window.canvasInteractions.hideBeforeAfter();
            }
        });
    }

    setupMobileDock() {
        const dock = document.getElementById('mobileDock');
        if (!dock) return;

        // Handle both click and touch events for better mobile support
        const handleDockButton = (btn) => {
            if (btn.id === 'mobileExportBtn') {
                if (window.exportManager) {
                    window.exportManager.openExportModal();
                }
            } else if (btn.dataset.group) {
                // Toggle right panel
                const rightPanel = document.getElementById('rightPanel');
                if (rightPanel) {
                    const isOpen = !rightPanel.classList.contains('closed');
                    const isSameGroup = window.functionalGroupsManager?.activeGroup === btn.dataset.group;
                    
                    if (isOpen && isSameGroup) {
                        // Close panel
                        this.closeMobilePanel();
                        dock.querySelectorAll('.dock-btn').forEach(b => b.classList.remove('active'));
                    } else {
                        // Open panel with group
                        this.openMobilePanel(btn.dataset.group);
                        if (window.functionalGroupsManager) {
                            window.functionalGroupsManager.selectGroup(btn.dataset.group);
                        }
                        // Mark button as active
                        dock.querySelectorAll('.dock-btn').forEach(b => b.classList.remove('active'));
                        btn.classList.add('active');
                    }
                }
            }
        };

        // Dock button clicks (desktop and mobile)
        dock.querySelectorAll('.dock-btn').forEach(btn => {
            // Click event
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                handleDockButton(btn);
            });
            
            // Touch event for better mobile support
            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                e.stopPropagation();
                handleDockButton(btn);
            }, { passive: false });
        });
    }

    openMobilePanel(groupName) {
        const rightPanel = document.getElementById('rightPanel');
        if (rightPanel) {
            // Remove closed class
            rightPanel.classList.remove('closed');
            
            // Force display and visibility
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
            
            // Force reflow to ensure styles are applied
            void rightPanel.offsetHeight;
        }
    }

    closeMobilePanel() {
        const rightPanel = document.getElementById('rightPanel');
        if (rightPanel) {
            rightPanel.classList.add('closed');
            rightPanel.style.transform = 'translateY(100%)';
        }
    }
}

// Initialize mobile handler
let mobileHandler;
document.addEventListener('DOMContentLoaded', () => {
    mobileHandler = new MobileHandler();
    window.mobileHandler = mobileHandler;
});

