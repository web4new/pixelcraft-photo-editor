# ✅ Deployment Checklist

## Trước khi deploy

- [ ] Đã đọc `DEPLOY.md` hoặc `README_DEPLOY.md`
- [ ] Đã có tài khoản GitHub
- [ ] Đã chọn platform deploy backend (Railway/Render/Heroku)

---

## Bước 1: Push code lên GitHub

- [ ] Đã khởi tạo Git: `git init`
- [ ] Đã tạo repository trên GitHub
- [ ] Đã add remote: `git remote add origin https://github.com/YOUR_USERNAME/pixelcraft-photo-editor.git`
- [ ] Đã commit và push: `git push -u origin main`

**Command:**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/pixelcraft-photo-editor.git
git branch -M main
git push -u origin main
```

---

## Bước 2: Deploy Backend

### Railway (Khuyến nghị)

- [ ] Đã đăng ký Railway: https://railway.app
- [ ] Đã tạo project mới từ GitHub repo
- [ ] Đã set Root Directory: `backend`
- [ ] Đã thêm Environment Variable: `FRONTEND_URL=https://YOUR_USERNAME.github.io/pixelcraft-photo-editor`
- [ ] Đã copy backend URL (ví dụ: `https://pixelcraft-production.up.railway.app`)
- [ ] Đã test backend: Mở `https://your-backend.railway.app/api/health` → Thấy `{"status": "healthy"}`

### Render

- [ ] Đã đăng ký Render: https://render.com
- [ ] Đã tạo Web Service từ GitHub repo
- [ ] Đã set Root Directory: `backend`
- [ ] Đã set Build Command: `pip install -r requirements.txt`
- [ ] Đã set Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- [ ] Đã thêm Environment Variable: `FRONTEND_URL=https://YOUR_USERNAME.github.io/pixelcraft-photo-editor`
- [ ] Đã copy backend URL

### Heroku

- [ ] Đã cài Heroku CLI
- [ ] Đã login: `heroku login`
- [ ] Đã tạo app: `heroku create pixelcraft-backend`
- [ ] Đã set environment variable: `heroku config:set FRONTEND_URL=https://YOUR_USERNAME.github.io/pixelcraft-photo-editor`
- [ ] Đã deploy: `git subtree push --prefix backend heroku main`
- [ ] Đã copy backend URL

---

## Bước 3: Cập nhật Frontend API URL

- [ ] Đã mở file: `frontend/js/api/api-client.js`
- [ ] Đã tìm dòng: `return ''; // ← UPDATE THIS`
- [ ] Đã thay bằng backend URL: `return 'https://your-backend.railway.app';`
- [ ] Đã commit và push:
  ```bash
  git add frontend/js/api/api-client.js
  git commit -m "Update API URL for production"
  git push
  ```

---

## Bước 4: Deploy Frontend (GitHub Pages)

- [ ] Đã vào GitHub repository → Settings → Pages
- [ ] Đã chọn Source: **Deploy from a branch**
- [ ] Đã chọn Branch: `main`
- [ ] Đã chọn Folder: `/frontend` ⚠️ QUAN TRỌNG!
- [ ] Đã click Save
- [ ] Đã đợi 2-3 phút để deploy
- [ ] Đã truy cập: `https://YOUR_USERNAME.github.io/pixelcraft-photo-editor/`
- [ ] Đã test: Mở F12 → Console → Thấy log `API Base URL: https://...`

---

## Bước 5: Cập nhật Backend CORS

- [ ] Đã vào backend platform (Railway/Render/Heroku)
- [ ] Đã update Environment Variable: `FRONTEND_URL=https://YOUR_USERNAME.github.io/pixelcraft-photo-editor`
- [ ] Đã redeploy backend (nếu cần)
- [ ] Đã test: Frontend có thể gọi API thành công

---

## Bước 6: Kiểm tra cuối cùng

### Backend
- [ ] Health check: `https://your-backend.railway.app/api/health` → `{"status": "healthy"}`
- [ ] API docs: `https://your-backend.railway.app/docs` → Thấy Swagger UI

### Frontend
- [ ] Truy cập: `https://YOUR_USERNAME.github.io/pixelcraft-photo-editor/`
- [ ] F12 → Console → Không có lỗi
- [ ] Test upload ảnh → Thành công
- [ ] Test chỉnh sửa ảnh → Thành công
- [ ] Test export ảnh → Thành công

### Kết nối
- [ ] F12 → Network tab → Xem API calls
- [ ] API calls trả về status 200 (success)
- [ ] Không có CORS errors

---

## Troubleshooting

### ❌ CORS Error
**Lỗi**: `Access to fetch at '...' from origin '...' has been blocked by CORS policy`

**Fix**:
1. Kiểm tra `FRONTEND_URL` trong backend environment variables
2. Đảm bảo URL đúng (không có trailing slash)
3. Redeploy backend

### ❌ 404 Not Found
**Lỗi**: Frontend không tìm thấy file

**Fix**:
1. Kiểm tra GitHub Pages deploy từ folder `/frontend`
2. Kiểm tra đường dẫn trong HTML (phải là relative paths)

### ❌ API Connection Failed
**Lỗi**: `Cannot connect to backend server`

**Fix**:
1. Kiểm tra backend URL trong `api-client.js`
2. Kiểm tra backend đang chạy (health check)
3. Kiểm tra CORS settings
4. Kiểm tra backend logs

---

## URLs sau khi deploy

Sau khi hoàn thành, bạn sẽ có:

- **Frontend**: `https://YOUR_USERNAME.github.io/pixelcraft-photo-editor/`
- **Backend**: `https://your-backend.railway.app` (hoặc Render/Heroku URL)

---

## ✅ Hoàn thành!

Nếu tất cả checklist đều ✅, project của bạn đã được deploy thành công! 🎉

