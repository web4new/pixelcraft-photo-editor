# Hướng Dẫn Cài Đặt Python

## Vấn Đề
Script setup.bat báo lỗi: "Python was not found" hoặc "Failed to create virtual environment"

## Nguyên Nhân
Python chưa được cài đặt trên máy tính Windows của bạn, hoặc Python không có trong PATH.

## Giải Pháp

### Cách 1: Cài Đặt Python từ python.org (Khuyến Nghị)

1. **Tải Python:**
   - Truy cập: https://www.python.org/downloads/
   - Tải phiên bản Python 3.8 trở lên (khuyến nghị Python 3.11 hoặc 3.12)

2. **Cài Đặt Python:**
   - Chạy file installer đã tải về
   - **QUAN TRỌNG:** Tích chọn "Add Python to PATH" ở màn hình đầu tiên
   - Chọn "Install Now" hoặc "Customize installation"
   - Đợi quá trình cài đặt hoàn tất

3. **Kiểm Tra:**
   - Mở Command Prompt hoặc PowerShell mới
   - Gõ: `python --version`
   - Nếu hiển thị version (ví dụ: Python 3.12.0) thì đã thành công

4. **Chạy Lại Setup:**
   - Chạy lại `setup.bat`

### Cách 2: Cài Đặt từ Microsoft Store

1. **Mở Microsoft Store:**
   - Nhấn Windows + S
   - Tìm "Microsoft Store"

2. **Tìm Python:**
   - Tìm kiếm "Python 3.11" hoặc "Python 3.12"
   - Chọn và nhấn "Get" hoặc "Install"

3. **Kiểm Tra:**
   - Mở Command Prompt hoặc PowerShell mới
   - Gõ: `python --version` hoặc `py --version`

4. **Chạy Lại Setup:**
   - Chạy lại `setup.bat`

### Cách 3: Sử dụng py Launcher (Nếu đã có Python nhưng không tìm thấy)

Trên Windows, có thể dùng `py` launcher thay vì `python`:

1. **Kiểm Tra:**
   - Mở Command Prompt
   - Gõ: `py --version`

2. **Nếu `py` hoạt động:**
   - Script đã được cập nhật để tự động dùng `py` nếu `python` không tìm thấy

## Kiểm Tra Python Đã Cài Đặt

Mở Command Prompt hoặc PowerShell và chạy:

```bash
python --version
```

Hoặc:

```bash
py --version
```

Nếu hiển thị version number (ví dụ: `Python 3.12.0`) thì Python đã được cài đặt.

## Lưu Ý Quan Trọng

- **Phải tích "Add Python to PATH"** khi cài đặt từ python.org
- Sau khi cài đặt Python, **phải mở Command Prompt/PowerShell mới** để PATH có hiệu lực
- Nếu vẫn không được, thử khởi động lại máy tính

## Sau Khi Cài Đặt Python

1. Đóng tất cả cửa sổ Command Prompt/PowerShell đang mở
2. Mở Command Prompt/PowerShell mới
3. Chạy lại `setup.bat`

## Vẫn Gặp Vấn Đề?

Nếu vẫn gặp lỗi sau khi cài đặt Python:

1. Kiểm tra Python có trong PATH:
   - Mở Command Prompt
   - Gõ: `where python` hoặc `where py`
   - Nếu không có kết quả, Python chưa được thêm vào PATH

2. Thêm Python vào PATH thủ công:
   - Nhấn Windows + R
   - Gõ: `sysdm.cpl` và Enter
   - Tab "Advanced" > "Environment Variables"
   - Trong "System variables", tìm "Path" và Edit
   - Thêm đường dẫn Python (thường là `C:\Users\YourName\AppData\Local\Programs\Python\Python3XX`)

3. Khởi động lại máy tính

## Liên Hệ Hỗ Trợ

Nếu vẫn không giải quyết được, vui lòng:
- Kiểm tra version Python: `python --version`
- Chụp màn hình lỗi
- Mô tả các bước đã thực hiện

