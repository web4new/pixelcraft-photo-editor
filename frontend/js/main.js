// API client is defined in api-client.js
let selectedAspectRatio = 'custom'; // Default to custom to preserve original image aspect ratio

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    loadRecentImages();
});

function setupEventListeners() {
    // File input
    const fileInput = document.getElementById('fileInput');
    const selectFileBtn = document.getElementById('selectFileBtn');
    const uploadArea = document.getElementById('uploadArea');
    
    selectFileBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    
    // Aspect ratio buttons
    document.querySelectorAll('.ratio-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.ratio-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedAspectRatio = btn.dataset.ratio;
        });
    });
    
    // New project button
    document.getElementById('newProjectBtn').addEventListener('click', () => {
        uploadArea.scrollIntoView({ behavior: 'smooth' });
    });
}

function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
}

function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file) {
        handleFile(file);
    }
}

async function handleFile(file) {
    // Validate file type
    if (!file.type.startsWith('image/')) {
        showError('Please select an image file');
        return;
    }
    
    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
        showError('File size must be less than 10MB');
        return;
    }
    
    showLoading();
    
    try {
        // Use custom aspect ratio to preserve original image dimensions
        const response = await apiClient.uploadImage(file, selectedAspectRatio || 'custom');
        
        // Store image ID in sessionStorage
        sessionStorage.setItem('currentImageId', response.id);
        sessionStorage.setItem('currentAspectRatio', selectedAspectRatio || 'custom');
        
        // Redirect to editor - image will auto fit to canvas in loadImage()
        window.location.href = `editor.html?imageId=${response.id}`;
    } catch (error) {
        hideLoading();
        console.error('Upload error:', error);
        showError(error.message || 'Failed to upload image. Please check if backend is running.');
    }
}

async function loadRecentImages() {
    try {
        console.log('Loading recent images...');
        const images = await apiClient.getRecentImages(10);
        console.log('Recent images loaded:', images);
        
        if (Array.isArray(images)) {
            displayRecentImages(images);
        } else {
            console.warn('Unexpected response format:', images);
            displayRecentImages([]);
        }
    } catch (error) {
        console.error('Failed to load recent images:', error);
        
        // Show user-friendly error message
        const recentList = document.getElementById('recentImagesList');
        const recentProjects = document.getElementById('recentProjects');
        
        if (recentList) {
            recentList.innerHTML = '<p style="color: var(--text-secondary); font-size: 0.875rem;">Unable to load recent images. Please check if backend is running.</p>';
        }
        if (recentProjects) {
            recentProjects.innerHTML = '<p style="color: var(--text-secondary);">Unable to load recent projects. Please check if backend is running.</p>';
        }
    }
}

function displayRecentImages(images) {
    const recentList = document.getElementById('recentImagesList');
    const recentProjects = document.getElementById('recentProjects');
    
    // Clear existing
    recentList.innerHTML = '';
    recentProjects.innerHTML = '';
    
    if (images.length === 0) {
        recentList.innerHTML = '<p style="color: var(--text-secondary); font-size: 0.875rem;">No recent edits</p>';
        recentProjects.innerHTML = '<p style="color: var(--text-secondary);">No recent projects</p>';
        return;
    }
    
    // Sidebar recent list (mobile hidden, desktop visible)
    images.slice(0, 3).forEach(image => {
        const item = createRecentItem(image, true);
        recentList.appendChild(item);
    });
    
    // Main content recent projects
    images.forEach(image => {
        const card = createProjectCard(image);
        recentProjects.appendChild(card);
    });
}

function createRecentItem(image, isSmall = false) {
    const item = document.createElement('div');
    item.className = 'recent-item';
    item.addEventListener('click', () => {
        sessionStorage.setItem('currentImageId', image.id);
        window.location.href = `editor.html?imageId=${image.id}`;
    });
    
    const thumb = document.createElement('img');
    thumb.className = 'recent-item-thumb';
    thumb.src = `${API_BASE_URL}/api/images/${image.id}`;
    thumb.alt = image.filename;
    thumb.onerror = () => {
        thumb.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="48" height="48"%3E%3Crect width="48" height="48" fill="%23333"/%3E%3C/svg%3E';
    };
    
    const info = document.createElement('div');
    info.className = 'recent-item-info';
    
    const name = document.createElement('div');
    name.className = 'recent-item-name';
    name.textContent = image.filename;
    
    const time = document.createElement('div');
    time.className = 'recent-item-time';
    time.textContent = formatTimeAgo(new Date(image.updated_at));
    
    info.appendChild(name);
    info.appendChild(time);
    item.appendChild(thumb);
    item.appendChild(info);
    
    return item;
}

function createProjectCard(image) {
    const card = document.createElement('div');
    card.className = 'project-card';
    card.addEventListener('click', () => {
        sessionStorage.setItem('currentImageId', image.id);
        window.location.href = `editor.html?imageId=${image.id}`;
    });
    
    const thumb = document.createElement('img');
    thumb.className = 'project-thumb';
    thumb.src = `${API_BASE_URL}/api/images/${image.id}`;
    thumb.alt = image.filename;
    thumb.onerror = () => {
        thumb.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="250" height="200"%3E%3Crect width="250" height="200" fill="%23333"/%3E%3C/svg%3E';
    };
    
    const info = document.createElement('div');
    info.className = 'project-info';
    
    const name = document.createElement('div');
    name.className = 'project-name';
    name.textContent = image.filename;
    
    const time = document.createElement('div');
    time.className = 'project-time';
    time.textContent = `Edited ${formatTimeAgo(new Date(image.updated_at))}`;
    
    info.appendChild(name);
    info.appendChild(time);
    card.appendChild(thumb);
    card.appendChild(info);
    
    return card;
}

function formatTimeAgo(date) {
    const now = new Date();
    const diff = now - date;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) {
        return `${days} day${days > 1 ? 's' : ''} ago`;
    } else if (hours > 0) {
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (minutes > 0) {
        return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else {
        return 'Just now';
    }
}

function showLoading() {
    document.getElementById('loadingOverlay').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loadingOverlay').style.display = 'none';
}

function showError(message) {
    // Create or update error message
    let errorDiv = document.querySelector('.error-message');
    if (!errorDiv) {
        errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        document.querySelector('.main-content').insertBefore(errorDiv, document.querySelector('.start-section'));
    }
    errorDiv.textContent = message;
    errorDiv.classList.add('show');
    
    setTimeout(() => {
        errorDiv.classList.remove('show');
    }, 5000);
}

