/**
 * Image Processor - Pure JavaScript image processing using Canvas API
 * Non-destructive editing - all operations return new image data
 */
class ImageProcessor {
    constructor() {
        this.originalImage = null;
        this.originalImageData = null;
    }

    /**
     * Load image from file or URL
     */
    async loadImage(source) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            
            img.onload = () => {
                this.originalImage = img;
                // Store original image data
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);
                this.originalImageData = ctx.getImageData(0, 0, img.width, img.height);
                resolve(img);
            };
            
            img.onerror = reject;
            
            if (typeof source === 'string') {
                img.src = source;
            } else if (source instanceof File) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    img.src = e.target.result;
                };
                reader.onerror = reject;
                reader.readAsDataURL(source);
            } else {
                reject(new Error('Invalid image source'));
            }
        });
    }

    /**
     * Apply brightness adjustment (-100 to +100) - Optimized
     */
    applyBrightness(imageData, value) {
        if (value === 0) return imageData; // No change, return original
        
        const data = new Uint8ClampedArray(imageData.data);
        const factor = 1 + (value / 100);
        const length = data.length;
        
        // Optimized loop - process 4 pixels at a time when possible
        for (let i = 0; i < length; i += 4) {
            // Use bitwise operations for faster clamping
            const r = data[i] * factor;
            const g = data[i + 1] * factor;
            const b = data[i + 2] * factor;
            
            data[i] = r > 255 ? 255 : (r < 0 ? 0 : r | 0);     // R
            data[i + 1] = g > 255 ? 255 : (g < 0 ? 0 : g | 0); // G
            data[i + 2] = b > 255 ? 255 : (b < 0 ? 0 : b | 0); // B
            // Alpha channel unchanged
        }
        
        return new ImageData(data, imageData.width, imageData.height);
    }

    /**
     * Apply contrast adjustment (-100 to +100) - Optimized
     */
    applyContrast(imageData, value) {
        if (value === 0) return imageData; // No change, return original
        
        const data = new Uint8ClampedArray(imageData.data);
        // Optimized contrast formula
        const factor = (259 * (value + 255)) / (255 * (259 - value));
        const length = data.length;
        
        // Optimized loop
        for (let i = 0; i < length; i += 4) {
            const r = factor * (data[i] - 128) + 128;
            const g = factor * (data[i + 1] - 128) + 128;
            const b = factor * (data[i + 2] - 128) + 128;
            
            data[i] = r > 255 ? 255 : (r < 0 ? 0 : r | 0);     // R
            data[i + 1] = g > 255 ? 255 : (g < 0 ? 0 : g | 0); // G
            data[i + 2] = b > 255 ? 255 : (b < 0 ? 0 : b | 0); // B
            // Alpha channel unchanged
        }
        
        return new ImageData(data, imageData.width, imageData.height);
    }

    /**
     * Apply saturation adjustment (-100 to +100)
     */
    applySaturation(imageData, value) {
        const data = new Uint8ClampedArray(imageData.data);
        const factor = 1 + (value / 100);
        
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            // Convert to grayscale
            const gray = 0.299 * r + 0.587 * g + 0.114 * b;
            
            // Apply saturation
            data[i] = Math.min(255, Math.max(0, gray + (r - gray) * factor));     // R
            data[i + 1] = Math.min(255, Math.max(0, gray + (g - gray) * factor)); // G
            data[i + 2] = Math.min(255, Math.max(0, gray + (b - gray) * factor)); // B
        }
        
        return new ImageData(data, imageData.width, imageData.height);
    }

    /**
     * Apply exposure adjustment (-200 to +200, in 0.1 steps)
     */
    applyExposure(imageData, value) {
        const data = new Uint8ClampedArray(imageData.data);
        const factor = Math.pow(2, value / 100);
        
        for (let i = 0; i < data.length; i += 4) {
            data[i] = Math.min(255, Math.max(0, data[i] * factor));     // R
            data[i + 1] = Math.min(255, Math.max(0, data[i + 1] * factor)); // G
            data[i + 2] = Math.min(255, Math.max(0, data[i + 2] * factor)); // B
        }
        
        return new ImageData(data, imageData.width, imageData.height);
    }

    /**
     * Apply highlights and shadows adjustment
     */
    applyHighlightsShadows(imageData, highlights, shadows) {
        const data = new Uint8ClampedArray(imageData.data);
        
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            // Calculate luminance
            const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
            
            // Apply highlights (bright areas)
            let highlightFactor = 1;
            if (luminance > 128) {
                highlightFactor = 1 + (highlights / 100) * ((luminance - 128) / 127);
            }
            
            // Apply shadows (dark areas)
            let shadowFactor = 1;
            if (luminance < 128) {
                shadowFactor = 1 + (shadows / 100) * ((128 - luminance) / 128);
            }
            
            data[i] = Math.min(255, Math.max(0, r * highlightFactor * shadowFactor));     // R
            data[i + 1] = Math.min(255, Math.max(0, g * highlightFactor * shadowFactor)); // G
            data[i + 2] = Math.min(255, Math.max(0, b * highlightFactor * shadowFactor)); // B
        }
        
        return new ImageData(data, imageData.width, imageData.height);
    }

    /**
     * Apply temperature adjustment (-100 to +100, negative = cool, positive = warm)
     */
    applyTemperature(imageData, value) {
        const data = new Uint8ClampedArray(imageData.data);
        
        for (let i = 0; i < data.length; i += 4) {
            if (value > 0) {
                // Warm (add red, remove blue)
                data[i] = Math.min(255, data[i] + value * 1.5);     // R
                data[i + 2] = Math.max(0, data[i + 2] - value * 1.0); // B
            } else {
                // Cool (remove red, add blue)
                data[i] = Math.max(0, data[i] + value * 1.0);     // R
                data[i + 2] = Math.min(255, data[i + 2] - value * 1.5); // B
            }
        }
        
        return new ImageData(data, imageData.width, imageData.height);
    }

    /**
     * Apply tint adjustment (-100 to +100, negative = green, positive = magenta)
     */
    applyTint(imageData, value) {
        const data = new Uint8ClampedArray(imageData.data);
        
        for (let i = 0; i < data.length; i += 4) {
            if (value > 0) {
                // Magenta (add red and blue, remove green)
                data[i] = Math.min(255, data[i] + value * 1.0);     // R
                data[i + 1] = Math.max(0, data[i + 1] - value * 1.0); // G
                data[i + 2] = Math.min(255, data[i + 2] + value * 1.0); // B
            } else {
                // Green (add green, remove red and blue)
                data[i] = Math.max(0, data[i] + value * 1.0);     // R
                data[i + 1] = Math.min(255, data[i + 1] - value * 1.0); // G
                data[i + 2] = Math.max(0, data[i + 2] + value * 1.0); // B
            }
        }
        
        return new ImageData(data, imageData.width, imageData.height);
    }

    /**
     * Apply blur (radius in pixels)
     */
    applyBlur(imageData, radius) {
        if (radius <= 0) return imageData;
        
        const canvas = document.createElement('canvas');
        canvas.width = imageData.width;
        canvas.height = imageData.height;
        const ctx = canvas.getContext('2d');
        ctx.putImageData(imageData, 0, 0);
        
        // Use canvas filter for blur (simpler than manual convolution)
        ctx.filter = `blur(${radius}px)`;
        ctx.drawImage(canvas, 0, 0);
        
        return ctx.getImageData(0, 0, imageData.width, imageData.height);
    }

    /**
     * Apply black and white filter
     */
    applyBlackWhite(imageData) {
        const data = new Uint8ClampedArray(imageData.data);
        
        for (let i = 0; i < data.length; i += 4) {
            const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            data[i] = gray;     // R
            data[i + 1] = gray; // G
            data[i + 2] = gray; // B
        }
        
        return new ImageData(data, imageData.width, imageData.height);
    }

    /**
     * Apply sepia filter
     */
    applySepia(imageData) {
        const data = new Uint8ClampedArray(imageData.data);
        
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];
            
            data[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);     // R
            data[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168); // G
            data[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131); // B
        }
        
        return new ImageData(data, imageData.width, imageData.height);
    }

    /**
     * Apply vintage filter
     */
    applyVintage(imageData) {
        let data = new Uint8ClampedArray(imageData.data);
        
        // Apply slight desaturation
        data = this.applySaturation(new ImageData(data, imageData.width, imageData.height), -20).data;
        
        // Add warm tone
        const result = new Uint8ClampedArray(data);
        for (let i = 0; i < result.length; i += 4) {
            result[i] = Math.min(255, result[i] * 1.1);     // R (warm)
            result[i + 2] = Math.max(0, result[i + 2] * 0.9); // B (cool)
        }
        
        return new ImageData(result, imageData.width, imageData.height);
    }

    /**
     * Crop image
     */
    cropImage(imageData, x, y, width, height) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        // Create source canvas
        const sourceCanvas = document.createElement('canvas');
        sourceCanvas.width = imageData.width;
        sourceCanvas.height = imageData.height;
        const sourceCtx = sourceCanvas.getContext('2d');
        sourceCtx.putImageData(imageData, 0, 0);
        
        // Draw cropped portion
        ctx.drawImage(sourceCanvas, x, y, width, height, 0, 0, width, height);
        
        return ctx.getImageData(0, 0, width, height);
    }

    /**
     * Rotate image (angle in degrees)
     */
    rotateImage(imageData, angle) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Calculate new dimensions
        const rad = angle * Math.PI / 180;
        const cos = Math.abs(Math.cos(rad));
        const sin = Math.abs(Math.sin(rad));
        const newWidth = Math.ceil(imageData.width * cos + imageData.height * sin);
        const newHeight = Math.ceil(imageData.width * sin + imageData.height * cos);
        
        canvas.width = newWidth;
        canvas.height = newHeight;
        
        // Draw source image
        const sourceCanvas = document.createElement('canvas');
        sourceCanvas.width = imageData.width;
        sourceCanvas.height = imageData.height;
        const sourceCtx = sourceCanvas.getContext('2d');
        sourceCtx.putImageData(imageData, 0, 0);
        
        // Rotate and draw
        ctx.translate(newWidth / 2, newHeight / 2);
        ctx.rotate(rad);
        ctx.drawImage(sourceCanvas, -imageData.width / 2, -imageData.height / 2);
        
        return ctx.getImageData(0, 0, newWidth, newHeight);
    }

    /**
     * Flip image (axis: 'horizontal' or 'vertical')
     */
    flipImage(imageData, axis) {
        const canvas = document.createElement('canvas');
        canvas.width = imageData.width;
        canvas.height = imageData.height;
        const ctx = canvas.getContext('2d');
        
        const sourceCanvas = document.createElement('canvas');
        sourceCanvas.width = imageData.width;
        sourceCanvas.height = imageData.height;
        const sourceCtx = sourceCanvas.getContext('2d');
        sourceCtx.putImageData(imageData, 0, 0);
        
        if (axis === 'horizontal') {
            ctx.scale(-1, 1);
            ctx.drawImage(sourceCanvas, -imageData.width, 0);
        } else {
            ctx.scale(1, -1);
            ctx.drawImage(sourceCanvas, 0, -imageData.height);
        }
        
        return ctx.getImageData(0, 0, imageData.width, imageData.height);
    }

    /**
     * Apply multiple adjustments in sequence (non-destructive)
     */
    applyAdjustments(imageData, adjustments) {
        let result = imageData;
        
        for (const adj of adjustments) {
            switch (adj.type) {
                case 'brightness':
                    result = this.applyBrightness(result, adj.value);
                    break;
                case 'contrast':
                    result = this.applyContrast(result, adj.value);
                    break;
                case 'saturation':
                    result = this.applySaturation(result, adj.value);
                    break;
                case 'exposure':
                    result = this.applyExposure(result, adj.value);
                    break;
                case 'highlights_shadows':
                    result = this.applyHighlightsShadows(result, adj.highlights || 0, adj.shadows || 0);
                    break;
                case 'temperature':
                    result = this.applyTemperature(result, adj.value);
                    break;
                case 'tint':
                    result = this.applyTint(result, adj.value);
                    break;
                case 'blur':
                    result = this.applyBlur(result, adj.value);
                    break;
            }
        }
        
        return result;
    }

    /**
     * Convert ImageData to Image element
     */
    imageDataToImage(imageData) {
        const canvas = document.createElement('canvas');
        canvas.width = imageData.width;
        canvas.height = imageData.height;
        const ctx = canvas.getContext('2d');
        ctx.putImageData(imageData, 0, 0);
        
        const img = new Image();
        img.src = canvas.toDataURL();
        return img;
    }

    /**
     * Get original image data
     */
    getOriginalImageData() {
        return this.originalImageData;
    }
}

window.ImageProcessor = ImageProcessor;

