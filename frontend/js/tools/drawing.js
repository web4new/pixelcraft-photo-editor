class DrawingManager {
    constructor(canvasManager) {
        this.canvasManager = canvasManager;
        this.isDrawing = false;
        this.currentTool = 'brush';
        this.brushSize = 10;
        this.brushOpacity = 1.0;
        this.currentColor = '#000000';
        this.lastX = 0;
        this.lastY = 0;
        
        this.setupDrawing();
    }

    setupDrawing() {
        const canvas = this.canvasManager.canvas;
        
        canvas.addEventListener('mousedown', (e) => {
            if (this.currentTool === 'brush' || this.currentTool === 'eraser') {
                this.startDrawing(e);
            }
        });

        canvas.addEventListener('mousemove', (e) => {
            if (this.isDrawing) {
                this.draw(e);
            }
        });

        canvas.addEventListener('mouseup', () => {
            this.stopDrawing();
        });

        canvas.addEventListener('mouseleave', () => {
            this.stopDrawing();
        });

        // Touch events
        canvas.addEventListener('touchstart', (e) => {
            if (this.currentTool === 'brush' || this.currentTool === 'eraser') {
                e.preventDefault();
                const touch = e.touches[0];
                const rect = canvas.getBoundingClientRect();
                this.startDrawing({
                    clientX: touch.clientX,
                    clientY: touch.clientY,
                    offsetX: touch.clientX - rect.left,
                    offsetY: touch.clientY - rect.top
                });
            }
        });

        canvas.addEventListener('touchmove', (e) => {
            if (this.isDrawing) {
                e.preventDefault();
                const touch = e.touches[0];
                const rect = canvas.getBoundingClientRect();
                this.draw({
                    offsetX: touch.clientX - rect.left,
                    offsetY: touch.clientY - rect.top
                });
            }
        });

        canvas.addEventListener('touchend', () => {
            this.stopDrawing();
        });
    }

    startDrawing(e) {
        this.isDrawing = true;
        const rect = this.canvasManager.canvas.getBoundingClientRect();
        this.lastX = e.offsetX || (e.clientX - rect.left);
        this.lastY = e.offsetY || (e.clientY - rect.top);
    }

    draw(e) {
        if (!this.isDrawing) return;

        const ctx = this.canvasManager.ctx;
        const rect = this.canvasManager.canvas.getBoundingClientRect();
        const currentX = e.offsetX || (e.clientX - rect.left);
        const currentY = e.offsetY || (e.clientY - rect.top);

        ctx.beginPath();
        ctx.moveTo(this.lastX, this.lastY);
        ctx.lineTo(currentX, currentY);
        ctx.lineWidth = this.brushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = this.brushOpacity;

        if (this.currentTool === 'eraser') {
            ctx.globalCompositeOperation = 'destination-out';
        } else {
            ctx.globalCompositeOperation = 'source-over';
            ctx.strokeStyle = this.currentColor;
        }

        ctx.stroke();
        ctx.globalAlpha = 1.0;
        ctx.globalCompositeOperation = 'source-over';

        this.lastX = currentX;
        this.lastY = currentY;
    }

    stopDrawing() {
        this.isDrawing = false;
    }

    setTool(tool) {
        this.currentTool = tool;
        if (tool === 'brush' || tool === 'eraser') {
            this.canvasManager.canvas.style.cursor = 'crosshair';
        } else {
            this.canvasManager.canvas.style.cursor = 'default';
        }
    }

    setBrushSize(size) {
        this.brushSize = size;
    }

    setBrushOpacity(opacity) {
        this.brushOpacity = opacity;
    }

    setColor(color) {
        this.currentColor = color;
    }
}

