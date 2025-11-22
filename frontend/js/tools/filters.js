class FiltersManager {
    constructor(canvasManager, apiClient) {
        this.canvasManager = canvasManager;
        this.apiClient = apiClient;
        this.setupFilters();
    }

    setupFilters() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        
        filterButtons.forEach(btn => {
            btn.addEventListener('click', async () => {
                const filter = btn.dataset.filter;
                await this.applyFilter(filter);
            });
        });
    }

    async applyFilter(filterName) {
        const imageId = this.canvasManager.getCurrentImageId();
        if (!imageId) {
            showError('Please load an image first');
            return;
        }

        try {
            showLoading();
            
            let parameters = {};
            
            // Set default parameters for specific filters
            if (filterName === 'blur') {
                parameters = { radius: 5 };
            } else if (filterName === 'motion_blur') {
                parameters = { size: 15, angle: 0 };
            } else if (filterName === 'radial_blur') {
                parameters = { strength: 10 };
            } else if (filterName === 'unsharp_mask') {
                parameters = { radius: 1, amount: 1.0 };
            }

            await this.apiClient.applyFilter(imageId, filterName, parameters);
            
            // Reload image to show changes
            await this.canvasManager.loadImage(imageId);
            
            hideLoading();
        } catch (error) {
            hideLoading();
            console.error('Failed to apply filter:', error);
            showError('Failed to apply filter: ' + error.message);
        }
    }
}

