// Auto-detect API URL based on environment
const getApiBaseUrl = () => {
    // Check if running locally
    if (window.location.hostname === 'localhost' || 
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname === '') {
        return 'http://localhost:8000';
    }
    
    // Production backend URL - UPDATE THIS WITH YOUR BACKEND URL AFTER DEPLOYMENT
    // Railway example: https://your-app.railway.app
    // Render example: https://pixelcraft-backend.onrender.com
    // Heroku example: https://pixelcraft-backend.herokuapp.com
    
    // For now, return empty string to use frontend-only mode
    // After deploying backend, replace with your backend URL:
    return 'https://pixelcraft-photo-editor-production.up.railway.app/api/health'; // ← UPDATE THIS: 'https://your-backend.railway.app'
};

const API_BASE_URL = getApiBaseUrl();

class APIClient {
    constructor(baseURL = API_BASE_URL) {
        this.baseURL = baseURL;
        // Log API URL for debugging
        if (this.baseURL) {
            console.log('API Base URL:', this.baseURL);
        } else {
            console.log('Running in frontend-only mode (no backend API)');
        }
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        
        // Don't set Content-Type for FormData (let browser set it with boundary)
        const headers = {};
        if (!(options.body instanceof FormData)) {
            headers['Content-Type'] = 'application/json';
        }
        
        const config = {
            headers: {
                ...headers,
                ...options.headers,
            },
            ...options,
        };

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
                const errorMessage = error.detail || `HTTP error! status: ${response.status}`;
                
                // Provide more specific error messages
                if (response.status === 404) {
                    throw new Error(`Image not found (ID: ${endpoint.match(/\d+/)?.[0] || 'unknown'}). The image may have been deleted.`);
                } else if (response.status === 500) {
                    throw new Error('Server error. Please check backend logs.');
                } else {
                    throw new Error(errorMessage);
                }
            }

            // Handle different response types
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                return await response.json();
            } else if (contentType && (contentType.includes('image/') || contentType.includes('application/octet-stream'))) {
                return await response.blob();
            } else {
                return await response.text();
            }
        } catch (error) {
            console.error('API request failed:', error);
            
            // Handle network errors (backend not running, CORS, etc.)
            if (error instanceof TypeError && error.message.includes('fetch')) {
                throw new Error('Cannot connect to backend server. Please make sure the backend is running on http://localhost:8000');
            }
            
            // Re-throw with original message if it's already a custom error
            if (error.message && !error.message.includes('fetch')) {
                throw error;
            }
            
            throw new Error('Network error: ' + error.message);
        }
    }

    async uploadImage(file, aspectRatio = 'custom') {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('aspect_ratio', aspectRatio);

        const response = await this.request('/api/images/upload', {
            method: 'POST',
            body: formData,
            headers: {}, // Let browser set Content-Type with boundary
        });

        return response;
    }

    async getImage(imageId) {
        const blob = await this.request(`/api/images/${imageId}`);
        return URL.createObjectURL(blob);
    }

    async getOriginalImage(imageId) {
        const blob = await this.request(`/api/images/${imageId}/original`);
        return URL.createObjectURL(blob);
    }

    async getRecentImages(limit = 10) {
        return await this.request(`/api/images/recent?limit=${limit}`);
    }

    async adjustImage(imageId, operation, parameters) {
        return await this.request('/api/edit/adjust', {
            method: 'POST',
            body: JSON.stringify({
                image_id: imageId,
                operation: operation,
                parameters: parameters,
            }),
        });
    }

    async applyFilter(imageId, operation, parameters = {}) {
        return await this.request('/api/edit/filter', {
            method: 'POST',
            body: JSON.stringify({
                image_id: imageId,
                operation: operation,
                parameters: parameters,
            }),
        });
    }

    async transformImage(imageId, operation, parameters) {
        return await this.request('/api/edit/transform', {
            method: 'POST',
            body: JSON.stringify({
                image_id: imageId,
                operation: operation,
                parameters: parameters,
            }),
        });
    }

    async removeBackground(imageId) {
        return await this.request('/api/edit/remove-background', {
            method: 'POST',
            body: JSON.stringify({
                image_id: imageId,
                operation: 'remove-background',
                parameters: {},
            }),
        });
    }

    async removeObject(imageId, x, y, width, height) {
        return await this.request('/api/edit/remove-object', {
            method: 'POST',
            body: JSON.stringify({
                image_id: imageId,
                operation: 'remove-object',
                parameters: { x, y, width, height },
            }),
        });
    }

    async autoEnhance(imageId) {
        return await this.request('/api/edit/auto-enhance', {
            method: 'POST',
            body: JSON.stringify({
                image_id: imageId,
                operation: 'auto-enhance',
                parameters: {},
            }),
        });
    }

    async addText(imageId, text, x, y, color, size) {
        return await this.request('/api/edit/text', {
            method: 'POST',
            body: JSON.stringify({
                image_id: imageId,
                operation: 'text',
                parameters: { text, x, y, color, size },
            }),
        });
    }

    async exportImage(imageId, format, quality, keepMetadata) {
        try {
            const response = await fetch(`${this.baseURL}/api/export/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    image_id: imageId,
                    format: format,
                    quality: quality,
                    keep_metadata: keepMetadata,
                }),
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
                throw new Error(error.detail || `HTTP error! status: ${response.status}`);
            }

            return await response.blob();
        } catch (error) {
            console.error('Export failed:', error);
            throw error;
        }
    }
}

// Create singleton instance
const apiClient = new APIClient();

// Make it globally accessible
window.apiClient = apiClient;

