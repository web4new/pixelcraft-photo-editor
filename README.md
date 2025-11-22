# PixelCraft Photo Editor

A modern, web-based photo editing application similar to Photoshop, built with FastAPI backend and Vanilla JavaScript frontend. Features comprehensive image editing tools, filters, adjustments, and advanced features like background removal and object removal.

## Features

### Core Features
- **Image Upload**: Drag & drop or file selection with aspect ratio presets
- **Recent Images**: View and continue editing recently worked on images
- **Canvas Workspace**: Full-featured canvas with zoom and pan controls

### Editing Tools
- **Adjustments**: Brightness, Contrast, Saturation, Exposure, Highlights, Shadows, Sharpness
- **Filters**: Blur, Black & White, Sepia, Vintage, and more
- **Transform**: Rotate, Flip, Crop, Resize
- **Drawing**: Brush and Eraser tools with customizable size and opacity
- **Text Overlay**: Add text with customizable font, size, and color

### Advanced Features
- **Auto Enhance**: Automatic image enhancement
- **Remove Background**: AI-powered background removal
- **Object Removal**: Remove unwanted objects from images
- **Layer Management**: Multiple layers with visibility and lock controls

### Export
- **Format Selection**: PNG or JPG
- **Quality Control**: Adjustable quality slider for JPG
- **Metadata Preservation**: Option to keep image metadata
- **Download & Share**: Save to device or share to social media

## Technology Stack

### Backend
- **FastAPI**: Modern Python web framework
- **Pillow (PIL)**: Image processing
- **OpenCV**: Advanced image manipulation
- **SQLAlchemy**: Database ORM
- **SQLite**: Database (can be switched to PostgreSQL)

### Frontend
- **Vanilla JavaScript**: No framework dependencies
- **HTML5 Canvas**: Image rendering and manipulation
- **CSS3**: Modern responsive design
- **Font Awesome**: Icons

## Installation

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
```

3. Activate the virtual environment:
   - On Windows:
     ```bash
     venv\Scripts\activate
     ```
   - On macOS/Linux:
     ```bash
     source venv/bin/activate
     ```

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Create a `.env` file (optional, uses defaults if not present):
```bash
cp .env.example .env
```

6. Run the server:
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. The frontend is static HTML/CSS/JS, so you can:
   - Open `index.html` directly in a browser (for local testing)
   - Use a local web server (recommended for production)

3. For local development, use Python's built-in server:
```bash
python -m http.server 8080
```

4. Or use any static file server:
   - Node.js: `npx serve`
   - PHP: `php -S localhost:8080`

5. Update the API URL in `frontend/js/api/api-client.js` if your backend is running on a different port:
```javascript
const API_BASE_URL = 'http://localhost:8000';
```

## 🚀 Quick Deploy

**Xem hướng dẫn chi tiết trong `DEPLOY.md` hoặc `README_DEPLOY.md`**

### Tóm tắt nhanh:
1. **Push code lên GitHub**: `git init && git add . && git commit -m "Initial commit" && git remote add origin YOUR_REPO && git push -u origin main`
2. **Deploy Backend**: Railway/Render/Heroku → Set Root Directory: `backend` → Add `FRONTEND_URL` env var
3. **Cập nhật API URL**: Sửa `frontend/js/api/api-client.js` → Thay `return '';` bằng backend URL
4. **Deploy Frontend**: GitHub Pages → Settings → Pages → Branch: `main`, Folder: `/frontend`

---

## Deployment

### Backend Deployment

#### Option 1: Railway
1. Create a Railway account at [railway.app](https://railway.app)
2. Create a new project and connect your GitHub repository
3. Add a PostgreSQL database (or use SQLite for small projects)
4. Set environment variables in Railway dashboard
5. Deploy - Railway will automatically detect Python and install dependencies

#### Option 2: Heroku
1. Install Heroku CLI
2. Login: `heroku login`
3. Create app: `heroku create your-app-name`
4. Set environment variables:
   ```bash
   heroku config:set DATABASE_URL=your_database_url
   ```
5. Deploy: `git push heroku main`

#### Option 3: DigitalOcean App Platform
1. Create a DigitalOcean account
2. Create a new App from GitHub repository
3. Configure build command: `pip install -r requirements.txt`
4. Set start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variables
6. Deploy

#### Option 4: AWS EC2 / Google Cloud / Azure
1. Create a virtual machine instance
2. Install Python and dependencies
3. Set up a reverse proxy (Nginx) for production
4. Use systemd or PM2 to run the application
5. Configure firewall rules

### Frontend Deployment

#### Option 1: Vercel
1. Install Vercel CLI: `npm i -g vercel`
2. Navigate to frontend directory: `cd frontend`
3. Deploy: `vercel`
4. Update API URL to point to your backend

#### Option 2: Netlify
1. Create a Netlify account
2. Connect your GitHub repository
3. Set build directory to `frontend`
4. Deploy
5. Update API URL in `api-client.js` to your backend URL

#### Option 3: GitHub Pages
1. Push frontend files to a GitHub repository
2. Enable GitHub Pages in repository settings
3. Update API URL to your backend
4. Note: CORS must be configured on backend for GitHub Pages domain

#### Option 4: Static Hosting (AWS S3, Google Cloud Storage)
1. Upload frontend files to your static hosting service
2. Configure CORS if needed
3. Update API URL in `api-client.js`

### Environment Variables

Create a `.env` file in the backend directory:

```env
DATABASE_URL=sqlite:///./photo_editor.db
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
API_HOST=0.0.0.0
API_PORT=8000
REMOVE_BG_API_KEY=your_api_key_here  # Optional, for Remove.bg API
```

### CORS Configuration

For production, update CORS settings in `backend/app/main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-frontend-domain.com"],  # Replace with your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Usage

1. **Start the backend server** (see Installation section)
2. **Open the frontend** in a web browser
3. **Upload an image** by dragging and dropping or clicking "Select from computer"
4. **Choose an aspect ratio** (optional)
5. **Edit your image** using the various tools and adjustments
6. **Export** your edited image in PNG or JPG format

## Project Structure

```
Photoshop/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI app entry point
│   │   ├── models.py             # Pydantic models
│   │   ├── database.py           # Database setup
│   │   ├── routers/
│   │   │   ├── images.py         # Image endpoints
│   │   │   ├── edit.py           # Editing endpoints
│   │   │   └── export.py         # Export endpoints
│   │   └── services/
│   │       ├── image_processor.py # Pillow operations
│   │       ├── advanced_edit.py  # OpenCV operations
│   │       └── ai_services.py     # AI features
│   ├── uploads/                  # Upload storage
│   └── requirements.txt
├── frontend/
│   ├── index.html                 # Landing page
│   ├── editor.html                # Editor interface
│   ├── css/
│   │   ├── style.css              # Main styles
│   │   ├── editor.css             # Editor styles
│   │   ├── mobile.css             # Mobile responsive
│   │   └── tablet.css             # Tablet responsive
│   └── js/
│       ├── main.js                # Landing page logic
│       ├── editor.js              # Editor logic
│       ├── canvas-manager.js       # Canvas operations
│       ├── tools/                  # Tool implementations
│       ├── ui/                     # UI components
│       └── api/                    # API client
└── README.md
```

## API Endpoints

### Images
- `POST /api/images/upload` - Upload an image
- `GET /api/images/{image_id}` - Get edited image
- `GET /api/images/{image_id}/original` - Get original image
- `GET /api/images/recent` - Get recent images

### Editing
- `POST /api/edit/adjust` - Apply adjustments
- `POST /api/edit/filter` - Apply filters
- `POST /api/edit/transform` - Transform image
- `POST /api/edit/remove-background` - Remove background
- `POST /api/edit/remove-object` - Remove object
- `POST /api/edit/auto-enhance` - Auto enhance
- `POST /api/edit/text` - Add text overlay

### Export
- `POST /api/export` - Export image

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Mobile Support

The application is fully responsive and optimized for:
- Mobile phones (< 768px)
- Tablets (768px - 1024px)
- Desktop (> 1024px)

Touch gestures are supported for:
- Pinch to zoom
- Swipe to pan
- Touch drawing

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the MIT License.

## Troubleshooting

### Backend Issues
- **Port already in use**: Change the port in `.env` or use `--port` flag
- **Database errors**: Delete `photo_editor.db` and restart
- **Import errors**: Make sure all dependencies are installed

### Frontend Issues
- **CORS errors**: Update CORS settings in `backend/app/main.py`
- **API connection failed**: Check API URL in `api-client.js`
- **Images not loading**: Check browser console for errors

### Performance
- Large images may take time to process
- Use Web Workers for heavy processing (future enhancement)
- Consider image compression before upload

## Future Enhancements

- [ ] Web Workers for heavy image processing
- [ ] More advanced filters and effects
- [ ] Cloud storage integration
- [ ] User authentication and accounts
- [ ] Collaborative editing
- [ ] Plugin system
- [ ] More AI-powered features

## Support

For issues and questions, please open an issue on GitHub.

