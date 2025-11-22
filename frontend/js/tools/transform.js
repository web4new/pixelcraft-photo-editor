class TransformManager {
    constructor(canvasManager, apiClient) {
        this.canvasManager = canvasManager;
        this.apiClient = apiClient;
        this.isCropping = false;
        this.cropStartX = 0;
        this.cropStartY = 0;
        this.cropEndX = 0;
        this.cropEndY = 0;
    }

    async rotate(angle) {
        const imageId = this.canvasManager.getCurrentImageId();
        if (!imageId) return;

        try {
            showLoading();
            await this.apiClient.transformImage(imageId, 'rotate', { angle });
            await this.canvasManager.loadImage(imageId);
            hideLoading();
        } catch (error) {
            hideLoading();
            console.error('Failed to rotate:', error);
            showError('Failed to rotate image: ' + error.message);
        }
    }

    async flip(direction) {
        const imageId = this.canvasManager.getCurrentImageId();
        if (!imageId) return;

        try {
            showLoading();
            await this.apiClient.transformImage(imageId, 'flip', { direction });
            await this.canvasManager.loadImage(imageId);
            hideLoading();
        } catch (error) {
            hideLoading();
            console.error('Failed to flip:', error);
            showError('Failed to flip image: ' + error.message);
        }
    }

    async crop(x, y, width, height) {
        const imageId = this.canvasManager.getCurrentImageId();
        if (!imageId) return;

        try {
            showLoading();
            await this.apiClient.transformImage(imageId, 'crop', { x, y, width, height });
            await this.canvasManager.loadImage(imageId);
            hideLoading();
        } catch (error) {
            hideLoading();
            console.error('Failed to crop:', error);
            showError('Failed to crop image: ' + error.message);
        }
    }

    startCrop() {
        this.isCropping = true;
        this.canvasManager.canvas.style.cursor = 'crosshair';
    }

    stopCrop() {
        this.isCropping = false;
        this.canvasManager.canvas.style.cursor = 'default';
    }
}

