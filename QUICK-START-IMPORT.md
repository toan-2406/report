# Hướng Dẫn Nhanh Import Dữ Liệu vào Firebase

## 📋 Bước 1: Chuẩn bị Database Rules

Trước khi import, vào **Firebase Console** > **Realtime Database** > **Rules**, tạm thời cho phép write:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

⚠️ **Sau khi import xong, nhớ chỉnh lại rules để bảo mật!**

## 🚀 Bước 2: Test với Dry Run (Khuyến nghị)

```bash
node import-to-firebase.js --dry-run
```

Kiểm tra:
- ✅ Số lượng bản ghi đúng (3,674 revenue + 5,678 data count)
- ✅ Keys được tạo đúng format (revenue_000001, datacount_000001, ...)

## 📤 Bước 3: Import Thật

```bash
# Cách 1: Tự động tìm files mới nhất
node import-to-firebase.js

# Cách 2: Chỉ định files cụ thể
node import-to-firebase.js logs/revenue-data-*.json logs/data-count-*.json

# Cách 3: Dùng npm script
npm run import
```

Script sẽ:
- ✅ Đọc 2 file JSON
- ✅ Import theo batch (50 records/batch)
- ✅ Tạo keys: `revenue_000001`, `revenue_000002`, ... và `datacount_000001`, ...
- ✅ Hiển thị tiến độ và kết quả

## ⏱️ Thời Gian Ước Tính

- Revenue: ~75 batches × 100ms = ~7-8 phút
- Data Count: ~114 batches × 100ms = ~11-12 phút
- **Tổng: ~15-20 phút**

## 🔍 Kiểm Tra Sau Khi Import

1. Vào **Firebase Console** > **Realtime Database**
2. Kiểm tra node gốc (`/`)
3. Xác nhận có các keys: `revenue_000001`, `revenue_000002`, ..., `datacount_000001`, ...

## 🔒 Bước 4: Bảo Mật (Quan Trọng!)

Sau khi import xong, chỉnh lại Database Rules:

```json
{
  "rules": {
    ".read": true,
    ".write": false
  }
}
```

## 🐛 Xử Lý Lỗi

### Lỗi "Permission denied"
→ Kiểm tra Database Rules đã cho phép write chưa

### Lỗi Timeout
→ Giảm `batchSize` trong file `import-to-firebase.js` xuống 20-30

### Cần import lại
→ Script sẽ merge với dữ liệu hiện có (không xóa)

## 📞 Hỗ Trợ

Xem chi tiết trong file `README-import.md`

