/**
 * Storage Manager - Browser storage for images and projects
 * Uses IndexedDB for images, localStorage for project state
 */
class StorageManager {
    constructor() {
        this.dbName = 'PhotoEditorDB';
        this.dbVersion = 1;
        this.db = null;
        this.initDB();
    }

    /**
     * Initialize IndexedDB
     */
    async initDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve(this.db);
            };
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Create object store for images
                if (!db.objectStoreNames.contains('images')) {
                    const imageStore = db.createObjectStore('images', { keyPath: 'id', autoIncrement: true });
                    imageStore.createIndex('filename', 'filename', { unique: false });
                    imageStore.createIndex('createdAt', 'createdAt', { unique: false });
                }
                
                // Create object store for projects
                if (!db.objectStoreNames.contains('projects')) {
                    const projectStore = db.createObjectStore('projects', { keyPath: 'id', autoIncrement: true });
                    projectStore.createIndex('name', 'name', { unique: false });
                    projectStore.createIndex('updatedAt', 'updatedAt', { unique: false });
                }
            };
        });
    }

    /**
     * Save image to IndexedDB
     */
    async saveImage(imageData, filename) {
        await this.initDB();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['images'], 'readwrite');
            const store = transaction.objectStore('images');
            
            const imageRecord = {
                filename: filename,
                data: imageData,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            const request = store.add(imageRecord);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Get image from IndexedDB
     */
    async getImage(id) {
        await this.initDB();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['images'], 'readonly');
            const store = transaction.objectStore('images');
            const request = store.get(id);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Get recent images
     */
    async getRecentImages(limit = 10) {
        await this.initDB();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['images'], 'readonly');
            const store = transaction.objectStore('images');
            const index = store.index('createdAt');
            const request = index.openCursor(null, 'prev');
            
            const images = [];
            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor && images.length < limit) {
                    images.push(cursor.value);
                    cursor.continue();
                } else {
                    resolve(images);
                }
            };
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Save project state
     */
    async saveProject(projectData) {
        await this.initDB();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['projects'], 'readwrite');
            const store = transaction.objectStore('projects');
            
            const project = {
                name: projectData.name || 'Untitled Project',
                imageId: projectData.imageId,
                adjustments: projectData.adjustments || [],
                crop: projectData.crop || null,
                filters: projectData.filters || [],
                updatedAt: new Date().toISOString()
            };
            
            if (projectData.id) {
                project.id = projectData.id;
                const request = store.put(project);
                request.onsuccess = () => resolve(project.id);
                request.onerror = () => reject(request.error);
            } else {
                const request = store.add(project);
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error);
            }
        });
    }

    /**
     * Get project
     */
    async getProject(id) {
        await this.initDB();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['projects'], 'readonly');
            const store = transaction.objectStore('projects');
            const request = store.get(id);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    /**
     * Get recent projects
     */
    async getRecentProjects(limit = 10) {
        await this.initDB();
        
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['projects'], 'readonly');
            const store = transaction.objectStore('projects');
            const index = store.index('updatedAt');
            const request = index.openCursor(null, 'prev');
            
            const projects = [];
            request.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor && projects.length < limit) {
                    projects.push(cursor.value);
                    cursor.continue();
                } else {
                    resolve(projects);
                }
            };
            request.onerror = () => reject(request.error);
        });
    }
}

window.StorageManager = StorageManager;

