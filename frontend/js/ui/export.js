class ExportManager {
    constructor(canvasManager, apiClient) {
        this.canvasManager = canvasManager;
        this.apiClient = apiClient;
        this.currentFormat = 'jpg';
        this.currentQuality = 80;
        this.keepMetadata = true;
        this.background = 'transparent';
        this.bgColor = '#FFFFFF';
        this.sizeOption = 'original';
        this.customWidth = null;
        this.customHeight = null;
        this.scaleFactor = 100;
        this.cropToCanvas = false;
        
        this.setupExportModal();
    }

    setupExportModal() {
        const exportModal = document.getElementById('exportModal');
        const closeBtn = document.getElementById('closeExportModal');
        const saveBtn = document.getElementById('saveToDeviceBtn');
        const quickExportBtn = document.getElementById('quickExportBtn');
        const qualitySlider = document.getElementById('qualitySlider');
        const qualityValue = document.getElementById('qualityValue');
        const formatButtons = document.querySelectorAll('.format-btn');
        const bgOptions = document.querySelectorAll('.bg-option');
        const sizeSelect = document.getElementById('sizeSelect');
        const keepMetadataCheckbox = document.getElementById('keepMetadata');
        const cropToCanvasCheckbox = document.getElementById('cropToCanvas');
        const bgColorPicker = document.getElementById('bgColorPicker');

        // Format buttons
        formatButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                formatButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentFormat = btn.dataset.format;
                this.updatePreview();
                this.updateEstimatedSize();
            });
        });

        // Background options
        bgOptions.forEach(btn => {
            btn.addEventListener('click', () => {
                bgOptions.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.background = btn.dataset.bg;
                if (this.background === 'color') {
                    if (bgColorPicker) bgColorPicker.style.display = 'block';
                } else {
                    if (bgColorPicker) bgColorPicker.style.display = 'none';
                }
                this.updatePreview();
            });
        });

        // Background color picker
        if (bgColorPicker) {
            bgColorPicker.addEventListener('change', (e) => {
                this.bgColor = e.target.value;
                this.updatePreview();
            });
        }

        // Size select
        if (sizeSelect) {
            sizeSelect.addEventListener('change', (e) => {
                this.sizeOption = e.target.value;
                const customInputs = document.getElementById('sizeCustomInputs');
                const scaleInput = document.getElementById('scaleFactor');
                
                if (this.sizeOption === 'custom') {
                    if (customInputs) customInputs.style.display = 'flex';
                    if (scaleInput) scaleInput.style.display = 'none';
                } else if (this.sizeOption === 'scale') {
                    if (customInputs) customInputs.style.display = 'none';
                    if (scaleInput) scaleInput.style.display = 'block';
                } else {
                    // Original, 360, 760, 1024
                    if (customInputs) customInputs.style.display = 'none';
                    if (scaleInput) scaleInput.style.display = 'none';
                }
                this.updateEstimatedSize();
            });
        }

        // Custom size inputs
        const customWidth = document.getElementById('customWidth');
        const customHeight = document.getElementById('customHeight');
        const scaleFactor = document.getElementById('scaleFactor');
        
        if (customWidth) {
            customWidth.addEventListener('input', (e) => {
                this.customWidth = parseInt(e.target.value);
                this.updateEstimatedSize();
            });
        }
        
        if (customHeight) {
            customHeight.addEventListener('input', (e) => {
                this.customHeight = parseInt(e.target.value);
                this.updateEstimatedSize();
            });
        }
        
        if (scaleFactor) {
            scaleFactor.addEventListener('input', (e) => {
                this.scaleFactor = parseInt(e.target.value);
                this.updateEstimatedSize();
            });
        }

        // Quality slider
        if (qualitySlider && qualityValue) {
            qualitySlider.addEventListener('input', (e) => {
                this.currentQuality = parseInt(e.target.value);
                qualityValue.textContent = `${this.currentQuality}%`;
                this.updateEstimatedSize();
            });
        }

        // Keep metadata checkbox
        if (keepMetadataCheckbox) {
            keepMetadataCheckbox.addEventListener('change', (e) => {
                this.keepMetadata = e.target.checked;
            });
        }

        // Crop to canvas checkbox
        if (cropToCanvasCheckbox) {
            cropToCanvasCheckbox.addEventListener('change', (e) => {
                this.cropToCanvas = e.target.checked;
            });
        }

        // Close modal
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closeExportModal();
            });
        }

        // Save to device
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                this.saveToDevice();
            });
        }

        // Quick export
        if (quickExportBtn) {
            quickExportBtn.addEventListener('click', () => {
                this.quickExport();
            });
        }

        // Close on outside click
        exportModal.addEventListener('click', (e) => {
            if (e.target === exportModal) {
                this.closeExportModal();
            }
        });

        // Escape key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && exportModal.style.display !== 'none') {
                this.closeExportModal();
            }
        });
    }

    async openExportModal() {
        const exportModal = document.getElementById('exportModal');
        exportModal.style.display = 'flex';
        await this.updatePreview();
        this.updateEstimatedSize();
    }

    updateEstimatedSize() {
        const estimatedSizeEl = document.getElementById('estimatedSize');
        if (!estimatedSizeEl || !this.canvasManager || !this.canvasManager.image) return;

        // Rough estimation based on format and quality
        const img = this.canvasManager.image;
        let estimatedBytes = img.width * img.height * 3; // RGB
        
        if (this.currentFormat === 'jpg' || this.currentFormat === 'jpeg') {
            estimatedBytes = estimatedBytes * (this.currentQuality / 100) * 0.1; // JPG compression
        } else if (this.currentFormat === 'webp') {
            estimatedBytes = estimatedBytes * (this.currentQuality / 100) * 0.08;
        } else if (this.currentFormat === 'png') {
            estimatedBytes = estimatedBytes * 1.2; // PNG is larger
        }

        // Apply size factor if applicable
        if (this.sizeOption === '360' || this.sizeOption === '760' || this.sizeOption === '1024') {
            const targetSize = parseInt(this.sizeOption);
            const scaleFactor = targetSize / Math.max(img.width, img.height);
            estimatedBytes = estimatedBytes * scaleFactor * scaleFactor;
        } else if (this.sizeOption === 'scale') {
            estimatedBytes = estimatedBytes * (this.scaleFactor / 100) * (this.scaleFactor / 100);
        } else if (this.sizeOption === 'custom' && this.customWidth && this.customHeight) {
            const scaleX = this.customWidth / img.width;
            const scaleY = this.customHeight / img.height;
            estimatedBytes = estimatedBytes * scaleX * scaleY;
        }

        const sizeMB = (estimatedBytes / (1024 * 1024)).toFixed(2);
        estimatedSizeEl.textContent = `${sizeMB} MB`;
    }

    async updatePreview() {
        const previewImg = document.getElementById('exportPreview');
        if (!previewImg) return;

        if (!this.canvasManager || !this.canvasManager.image) {
            previewImg.src = '';
            return;
        }

        try {
            // Get the FINAL edited image (with all adjustments, filters, crop applied)
            let sourceImg = this.canvasManager.image;
            
            // If adjustments are applied, apply them for preview
            if (window.adjustmentLayers && window.adjustmentLayers.adjustments.length > 0) {
                // Get original image data
                if (!this.canvasManager.originalImageData) {
                    const tempCanvas = document.createElement('canvas');
                    tempCanvas.width = sourceImg.width;
                    tempCanvas.height = sourceImg.height;
                    const tempCtx = tempCanvas.getContext('2d');
                    tempCtx.drawImage(sourceImg, 0, 0);
                    this.canvasManager.originalImageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
                }
                
                // Apply all adjustments
                const adjustedImageData = window.adjustmentLayers.applyToImageData(this.canvasManager.originalImageData);
                
                // Convert to image
                const adjustedImg = window.imageProcessor.imageDataToImage(adjustedImageData);
                sourceImg = adjustedImg;
                
                // Wait for image to load
                await new Promise((resolve) => {
                    if (adjustedImg.complete) {
                        resolve();
                    } else {
                        adjustedImg.onload = resolve;
                        adjustedImg.onerror = resolve;
                    }
                });
            }
            
            // Create preview canvas with final image
            const previewCanvas = document.createElement('canvas');
            previewCanvas.width = sourceImg.width;
            previewCanvas.height = sourceImg.height;
            const previewCtx = previewCanvas.getContext('2d');
            
            // Handle background for preview
            if (this.background === 'white') {
                previewCtx.fillStyle = '#FFFFFF';
                previewCtx.fillRect(0, 0, previewCanvas.width, previewCanvas.height);
            } else if (this.background === 'color') {
                previewCtx.fillStyle = this.bgColor;
                previewCtx.fillRect(0, 0, previewCanvas.width, previewCanvas.height);
            }
            
            // Draw final image
            previewCtx.drawImage(sourceImg, 0, 0);
            
            // Get preview data URL
            previewImg.src = previewCanvas.toDataURL(
                `image/${this.currentFormat === 'jpg' ? 'jpeg' : this.currentFormat}`, 
                this.currentQuality / 100
            );
        } catch (error) {
            console.error('Failed to load preview:', error);
            // Fallback: use canvasManager image
            if (this.canvasManager && this.canvasManager.image) {
                previewImg.src = this.canvasManager.image.src;
            }
        }
    }

    async saveToDevice() {
        if (!this.canvasManager || !this.canvasManager.image) {
            showError('No image to export');
            return;
        }

        try {
            this.showProgress(0);
            showLoading();

            // Get canvas or create export canvas
            const sourceCanvas = document.getElementById('mainCanvas');
            if (!sourceCanvas) {
                throw new Error('Canvas not found');
            }

            // Get the FINAL edited image (with all adjustments, filters, crop applied)
            // First, get the current image (which may have been cropped/filtered)
            let sourceImg = this.canvasManager.image;
            
            // If adjustments are applied, we need to apply them to get the final image
            if (window.adjustmentLayers && window.adjustmentLayers.adjustments.length > 0) {
                // Get original image data
                if (!this.canvasManager.originalImageData) {
                    // Create image data from current image
                    const tempCanvas = document.createElement('canvas');
                    tempCanvas.width = sourceImg.width;
                    tempCanvas.height = sourceImg.height;
                    const tempCtx = tempCanvas.getContext('2d');
                    tempCtx.drawImage(sourceImg, 0, 0);
                    this.canvasManager.originalImageData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
                }
                
                // Apply all adjustments
                const adjustedImageData = window.adjustmentLayers.applyToImageData(this.canvasManager.originalImageData);
                
                // Convert to image
                const adjustedImg = window.imageProcessor.imageDataToImage(adjustedImageData);
                sourceImg = adjustedImg;
                
                // Wait for image to load
                await new Promise((resolve) => {
                    if (adjustedImg.complete) {
                        resolve();
                    } else {
                        adjustedImg.onload = resolve;
                        adjustedImg.onerror = resolve; // Continue even if error
                    }
                });
            }
            
            // Get source image dimensions
            let exportWidth = sourceImg.width;
            let exportHeight = sourceImg.height;

            // Calculate export dimensions based on size option
            if (this.sizeOption === '360' || this.sizeOption === '760' || this.sizeOption === '1024') {
                const targetSize = parseInt(this.sizeOption);
                const aspectRatio = sourceImg.width / sourceImg.height;
                
                if (sourceImg.width > sourceImg.height) {
                    exportWidth = targetSize;
                    exportHeight = Math.round(targetSize / aspectRatio);
                } else {
                    exportHeight = targetSize;
                    exportWidth = Math.round(targetSize * aspectRatio);
                }
            } else if (this.sizeOption === 'custom' && this.customWidth && this.customHeight) {
                exportWidth = this.customWidth;
                exportHeight = this.customHeight;
            } else if (this.sizeOption === 'scale' && this.scaleFactor !== 100) {
                exportWidth = Math.round(sourceImg.width * (this.scaleFactor / 100));
                exportHeight = Math.round(sourceImg.height * (this.scaleFactor / 100));
            }

            this.showProgress(30);

            // Create export canvas
            const exportCanvas = document.createElement('canvas');
            exportCanvas.width = exportWidth;
            exportCanvas.height = exportHeight;
            const exportCtx = exportCanvas.getContext('2d');

            // Handle background
            if (this.background === 'white') {
                exportCtx.fillStyle = '#FFFFFF';
                exportCtx.fillRect(0, 0, exportWidth, exportHeight);
            } else if (this.background === 'color') {
                exportCtx.fillStyle = this.bgColor;
                exportCtx.fillRect(0, 0, exportWidth, exportHeight);
            }
            // transparent: no fill

            this.showProgress(50);

            // Draw the FINAL edited image to export canvas
            exportCtx.drawImage(sourceImg, 0, 0, exportWidth, exportHeight);

            this.showProgress(70);

            // Convert to blob based on format
            let mimeType = 'image/jpeg';
            let fileExtension = 'jpg';
            
            if (this.currentFormat === 'png') {
                mimeType = 'image/png';
                fileExtension = 'png';
            } else if (this.currentFormat === 'webp') {
                mimeType = 'image/webp';
                fileExtension = 'webp';
            } else if (this.currentFormat === 'pdf') {
                // PDF not supported in canvas, use PNG as fallback
                mimeType = 'image/png';
                fileExtension = 'png';
                console.warn('PDF format not supported, exporting as PNG');
            }

            this.showProgress(90);

            // Convert canvas to blob
            const blob = await new Promise((resolve, reject) => {
                exportCanvas.toBlob(
                    (blob) => {
                        if (blob) {
                            resolve(blob);
                        } else {
                            reject(new Error('Failed to create blob'));
                        }
                    },
                    mimeType,
                    this.currentQuality / 100
                );
            });

            this.showProgress(100);

            // Create download link
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const filename = this.canvasManager.currentFilename || 'image';
            a.download = `${filename}.${fileExtension}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            setTimeout(() => {
                hideLoading();
                this.hideProgress();
                const exportModal = document.getElementById('exportModal');
                if (exportModal) {
                    exportModal.style.display = 'none';
                }
            }, 500);
        } catch (error) {
            hideLoading();
            this.hideProgress();
            console.error('Failed to export:', error);
            showError('Failed to export image: ' + error.message);
        }
    }

    async quickExport() {
        // Use last settings for quick export
        await this.saveToDevice();
    }

    showProgress(percent) {
        const progressEl = document.getElementById('exportProgress');
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        
        if (progressEl) progressEl.style.display = 'block';
        if (progressFill) progressFill.style.width = `${percent}%`;
        if (progressText) {
            if (percent < 100) {
                progressText.textContent = `Exporting... ${percent}%`;
            } else {
                progressText.textContent = 'Export complete!';
            }
        }
    }

    hideProgress() {
        const progressEl = document.getElementById('exportProgress');
        if (progressEl) progressEl.style.display = 'none';
    }

    async shareToSocial() {
        if (!this.canvasManager || !this.canvasManager.image) {
            showError('No image to share');
            return;
        }

        try {
            showLoading();

            // Export image to blob (same as saveToDevice but without download)
            const sourceCanvas = document.getElementById('mainCanvas');
            if (!sourceCanvas) {
                throw new Error('Canvas not found');
            }

            const sourceImg = this.canvasManager.image;
            const exportCanvas = document.createElement('canvas');
            exportCanvas.width = sourceImg.width;
            exportCanvas.height = sourceImg.height;
            const exportCtx = exportCanvas.getContext('2d');

            // Handle background
            if (this.background === 'white') {
                exportCtx.fillStyle = '#FFFFFF';
                exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
            } else if (this.background === 'color') {
                exportCtx.fillStyle = this.bgColor;
                exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
            }

            exportCtx.drawImage(sourceImg, 0, 0);

            // Convert to blob
            let mimeType = 'image/jpeg';
            if (this.currentFormat === 'png') {
                mimeType = 'image/png';
            } else if (this.currentFormat === 'webp') {
                mimeType = 'image/webp';
            }

            const blob = await new Promise((resolve, reject) => {
                exportCanvas.toBlob(
                    (blob) => {
                        if (blob) {
                            resolve(blob);
                        } else {
                            reject(new Error('Failed to create blob'));
                        }
                    },
                    mimeType,
                    this.currentQuality / 100
                );
            });

            // Use Web Share API if available
            if (navigator.share) {
                const file = new File([blob], `image.${this.currentFormat}`, {
                    type: blob.type
                });

                await navigator.share({
                    title: 'Check out this image!',
                    files: [file]
                });
            } else {
                // Fallback: copy to clipboard
                try {
                    await navigator.clipboard.write([
                        new ClipboardItem({ [blob.type]: blob })
                    ]);
                    showError('Image copied to clipboard');
                } catch (clipboardError) {
                    // Final fallback: download
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `image.${this.currentFormat}`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                }
            }

            hideLoading();
        } catch (error) {
            hideLoading();
            console.error('Failed to share:', error);
            showError('Failed to share image: ' + error.message);
        }
    }
}

