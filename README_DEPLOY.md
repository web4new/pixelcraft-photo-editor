# Quick Deploy Guide - PixelCraft Photo Editor

## 🚀 Deploy trong 5 phút

### Bước 1: Push lên GitHub
```bash
git init
git add .
git commit -m "Ready for deployment"
git remote add origin https://github.com/YOUR_USERNAME/pixelcraft-photo-editor.git
git branch -M main
git push -u origin main
```

### Bước 2: Deploy Backend (Railway)

1. Vào https://railway.app → Login với GitHub
2. New Project → Deploy from GitHub repo
3. Chọn repository
4. Settings → Root Directory: `backend`
5. Variables → Add: `FRONTEND_URL=https://YOUR_USERNAME.github.io/pixelcraft-photo-editor`
6. Copy backend URL (ví dụ: `https://pixelcraft-production.up.railway.app`)

### Bước 3: Cập nhật Frontend

Mở `frontend/js/api/api-client.js`, tìm dòng:
```javascript
return ''; // ← UPDATE THIS
```

Thay bằng:
```javascript
return 'https://your-backend.railway.app'; // ← URL từ Railway
```

Commit và push:
```bash
git add frontend/js/api/api-client.js
git commit -m "Update API URL"
git push
```

### Bước 4: Deploy Frontend (GitHub Pages)

1. GitHub repo → Settings → Pages
2. Source: Branch `main`, Folder `/frontend`
3. Save
4. Đợi 2-3 phút
5. Truy cập: `https://YOUR_USERNAME.github.io/pixelcraft-photo-editor/`

### Bước 5: Cập nhật Backend CORS

Railway → Variables → Update:
```
FRONTEND_URL=https://YOUR_USERNAME.github.io/pixelcraft-photo-editor
```

## ✅ Kiểm tra

- Backend: `https://your-backend.railway.app/api/health` → `{"status": "healthy"}`
- Frontend: Mở URL, test upload ảnh

## 📝 Lưu ý

- Backend URL: Cập nhật trong `api-client.js` sau khi deploy backend
- CORS: Backend phải cho phép frontend domain
- Database: Railway tự động tạo SQLite

Xem `DEPLOY.md` để biết chi tiết hơn!

