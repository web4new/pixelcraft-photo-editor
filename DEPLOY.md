# Hướng dẫn Deploy PixelCraft Photo Editor

## Tổng quan

Project này có 2 phần:
- **Frontend**: Static website (HTML, CSS, JS) - Deploy lên GitHub Pages, Netlify, hoặc Vercel
- **Backend**: FastAPI Python application - Deploy lên Railway, Render, hoặc Heroku

## Bước 1: Chuẩn bị Repository

### 1.1. Khởi tạo Git (nếu chưa có)

```bash
git init
git add .
git commit -m "Initial commit: Ready for deployment"
```

### 1.2. Tạo GitHub Repository

1. Vào https://github.com và đăng nhập
2. Click "New repository" (dấu + ở góc phải)
3. Đặt tên: `pixelcraft-photo-editor`
4. Chọn **Public** (để dùng GitHub Pages miễn phí)
5. **KHÔNG** tích "Initialize with README"
6. Click "Create repository"

### 1.3. Push code lên GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/pixelcraft-photo-editor.git
git branch -M main
git push -u origin main
```

Thay `YOUR_USERNAME` bằng username GitHub của bạn.

---

## Bước 2: Deploy Backend

### Option 1: Railway (Khuyến nghị - Dễ nhất)

#### 2.1. Đăng ký Railway
1. Vào https://railway.app
2. Click "Start a New Project"
3. Đăng nhập bằng GitHub

#### 2.2. Deploy Backend
1. Click "New Project" → "Deploy from GitHub repo"
2. Chọn repository `pixelcraft-photo-editor`
3. Railway sẽ tự động detect Python project
4. **Quan trọng**: Click vào service → Settings → Root Directory → Đặt là `backend`
5. Railway sẽ tự động:
   - Detect `requirements.txt`
   - Install dependencies
   - Run `uvicorn app.main:app`

#### 2.3. Cấu hình Environment Variables
1. Vào service → Variables
2. Thêm biến:
   ```
   FRONTEND_URL=https://YOUR_USERNAME.github.io/pixelcraft-photo-editor
   ```
   (Thay YOUR_USERNAME bằng username GitHub của bạn)

#### 2.4. Lấy Backend URL
1. Vào service → Settings → Domains
2. Railway tự động tạo domain: `https://your-app.railway.app`
3. **Copy URL này** - bạn sẽ cần nó cho frontend

---

### Option 2: Render

#### 2.1. Đăng ký Render
1. Vào https://render.com
2. Đăng ký bằng GitHub

#### 2.2. Deploy Backend
1. Dashboard → "New" → "Web Service"
2. Connect GitHub repository
3. Cấu hình:
   - **Name**: `pixelcraft-backend`
   - **Environment**: `Python 3`
   - **Root Directory**: `backend`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

#### 2.3. Environment Variables
Thêm:
```
FRONTEND_URL=https://YOUR_USERNAME.github.io/pixelcraft-photo-editor
```

#### 2.4. Lấy Backend URL
Render sẽ tạo URL: `https://pixelcraft-backend.onrender.com`

---

### Option 3: Heroku

#### 2.1. Cài Heroku CLI
Download từ: https://devcenter.heroku.com/articles/heroku-cli

#### 2.2. Login và tạo app
```bash
heroku login
cd backend
heroku create pixelcraft-backend
```

#### 2.3. Set environment variables
```bash
heroku config:set FRONTEND_URL=https://YOUR_USERNAME.github.io/pixelcraft-photo-editor
```

#### 2.4. Deploy
```bash
# Từ thư mục backend
git subtree push --prefix . heroku main
```

Hoặc dùng Heroku Git:
```bash
heroku git:remote -a pixelcraft-backend
git push heroku main
```

---

## Bước 3: Cập nhật Frontend với Backend URL

Sau khi có backend URL, cập nhật frontend:

### 3.1. Cập nhật `frontend/js/api/api-client.js`

Tìm dòng:
```javascript
return ''; // ← UPDATE THIS: 'https://your-backend.railway.app'
```

Thay bằng backend URL của bạn:
```javascript
return 'https://your-backend.railway.app'; // Railway
// Hoặc
return 'https://pixelcraft-backend.onrender.com'; // Render
// Hoặc
return 'https://pixelcraft-backend.herokuapp.com'; // Heroku
```

### 3.2. Commit và push
```bash
git add frontend/js/api/api-client.js
git commit -m "Update API URL for production"
git push
```

---

## Bước 4: Deploy Frontend

### Option 1: GitHub Pages (Miễn phí)

#### 4.1. Enable GitHub Pages
1. Vào repository trên GitHub
2. Settings → Pages
3. Source: **Deploy from a branch**
4. Branch: `main`
5. Folder: `/frontend` (quan trọng!)
6. Click **Save**

#### 4.2. Đợi deploy
- GitHub sẽ deploy trong vài phút
- URL sẽ là: `https://YOUR_USERNAME.github.io/pixelcraft-photo-editor/`

#### 4.3. Kiểm tra
- Mở URL trên
- F12 → Console → Kiểm tra không có lỗi
- Test upload ảnh

---

### Option 2: Netlify

#### 4.1. Đăng ký Netlify
1. Vào https://netlify.com
2. Đăng nhập bằng GitHub

#### 4.2. Deploy
1. "Add new site" → "Import an existing project"
2. Chọn GitHub repository
3. Cấu hình:
   - **Base directory**: `frontend`
   - **Build command**: (để trống)
   - **Publish directory**: `frontend`

#### 4.3. Environment Variables
Thêm:
```
API_BASE_URL=https://your-backend.railway.app
```

---

### Option 3: Vercel

#### 4.1. Đăng ký Vercel
1. Vào https://vercel.com
2. Đăng nhập bằng GitHub

#### 4.2. Deploy
1. "Add New Project" → Chọn repository
2. Cấu hình:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Other

#### 4.3. Environment Variables
Thêm:
```
API_BASE_URL=https://your-backend.railway.app
```

---

## Bước 5: Cập nhật Backend CORS

Sau khi có frontend URL, cập nhật backend:

### 5.1. Railway
1. Vào service → Variables
2. Update `FRONTEND_URL`:
   ```
   FRONTEND_URL=https://YOUR_USERNAME.github.io/pixelcraft-photo-editor
   ```
3. Service sẽ tự động redeploy

### 5.2. Render
1. Vào service → Environment
2. Update `FRONTEND_URL`
3. Manual Deploy

### 5.3. Heroku
```bash
heroku config:set FRONTEND_URL=https://YOUR_USERNAME.github.io/pixelcraft-photo-editor
```

---

## Bước 6: Kiểm tra

### 6.1. Test Backend
Mở browser và truy cập:
```
https://your-backend.railway.app/api/health
```

Kết quả mong đợi:
```json
{"status": "healthy"}
```

### 6.2. Test Frontend
1. Mở frontend URL
2. F12 → Console
3. Kiểm tra log: `API Base URL: https://...`
4. Test upload ảnh
5. Kiểm tra Network tab → Xem API calls có thành công không

---

## Troubleshooting

### CORS Error
**Lỗi**: `Access to fetch at '...' from origin '...' has been blocked by CORS policy`

**Giải pháp**:
1. Kiểm tra `FRONTEND_URL` trong backend environment variables
2. Đảm bảo URL đúng (không có trailing slash)
3. Redeploy backend

### 404 Not Found
**Lỗi**: Frontend không tìm thấy file

**Giải pháp**:
1. Kiểm tra GitHub Pages deploy từ folder `/frontend`
2. Kiểm tra đường dẫn trong HTML (phải là relative paths)

### API Connection Failed
**Lỗi**: `Cannot connect to backend server`

**Giải pháp**:
1. Kiểm tra backend URL trong `api-client.js`
2. Kiểm tra backend đang chạy (health check)
3. Kiểm tra CORS settings
4. Kiểm tra backend logs

### Database Error
**Lỗi**: Database không hoạt động

**Giải pháp**:
- Railway/Render/Heroku tự động tạo database
- Nếu dùng SQLite, đảm bảo có quyền write
- Kiểm tra database path trong `backend/app/database.py`

---

## URLs sau khi deploy

Sau khi deploy thành công, bạn sẽ có:

- **Frontend**: `https://YOUR_USERNAME.github.io/pixelcraft-photo-editor/`
- **Backend**: `https://your-backend.railway.app` (hoặc Render/Heroku URL)

---

## Lưu ý quan trọng

1. **Backend URL**: Sau khi deploy backend, **NHỚ** cập nhật URL trong `frontend/js/api/api-client.js`
2. **CORS**: Backend phải cho phép frontend domain trong CORS settings
3. **Environment Variables**: Đảm bảo set đúng `FRONTEND_URL` trong backend
4. **Database**: Railway/Render tự động tạo, Heroku cần add-on PostgreSQL (miễn phí tier có giới hạn)

---

## Quick Deploy Commands

### Railway (Tự động từ GitHub)
1. Connect GitHub repo
2. Set Root Directory: `backend`
3. Add Variable: `FRONTEND_URL=https://...`
4. Done!

### GitHub Pages
1. Settings → Pages
2. Branch: `main`, Folder: `/frontend`
3. Done!

---

## Support

Nếu gặp vấn đề, kiểm tra:
1. Backend logs (Railway/Render/Heroku dashboard)
2. Browser console (F12)
3. Network tab (F12 → Network)

Chúc bạn deploy thành công! 🚀

