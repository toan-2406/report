# 🚀 Hướng Dẫn Deploy Lên Firebase Hosting

## 📦 Files Đã Chuẩn Bị Sẵn

✅ **Cấu hình Firebase:**
- `firebase.json` - Cấu hình Firebase Hosting
- `.firebaserc` - Lưu Project ID

✅ **Scripts hỗ trợ:**
- `deploy.bat` - Script cho Windows
- `deploy.sh` - Script cho Linux/Mac

✅ **Hướng dẫn:**
- `DEPLOY-FIREBASE-HOSTING.md` - Hướng dẫn chi tiết
- `QUICK-DEPLOY.md` - Hướng dẫn nhanh

## ⚡ Deploy Nhanh (3 Bước)

### Bước 1: Cài Firebase CLI

```bash
npm install -g firebase-tools
```

### Bước 2: Đăng nhập

```bash
firebase login
```
→ Mở trình duyệt, đăng nhập Google account

### Bước 3: Deploy

**Cách 1: Dùng script (Windows)**
```bash
deploy.bat
```

**Cách 2: Dùng npm**
```bash
npm run deploy
```

**Cách 3: Trực tiếp**
```bash
firebase deploy --only hosting
```

## 📍 URLs Sau Khi Deploy

Sau khi deploy thành công, bạn sẽ có:

- **Trang chủ:** `https://fir-firebase-project-11a17.web.app`
- **Báo cáo MKT:** `https://fir-firebase-project-11a17.web.app/BaocaoMKTKamaNS.html`
- **Firebase Dashboard:** `https://fir-firebase-project-11a17.web.app/index.html`

## 📋 Checklist Trước Khi Deploy

- [ ] Đã cài `firebase-tools`: `npm install -g firebase-tools`
- [ ] Đã đăng nhập: `firebase login`
- [ ] Database Rules cho phép đọc: `.read: true`
- [ ] Các file HTML đã được test trên local
- [ ] Firebase SDK đã được config đúng

## 🔄 Deploy Lại

Mỗi khi cập nhật code:

```bash
firebase deploy --only hosting
```

## 📁 Files Sẽ Được Deploy

✅ **Được deploy:**
- `BaocaoMKTKamaNS.html`
- `index.html`
- Tất cả file HTML trong thư mục

❌ **KHÔNG được deploy:**
- `logs/` - Log files
- `*.md` - Documentation
- `*.json` - Config files (trừ package.json)
- `fetch-sheet-data.js`, `import-to-firebase.js` - Tool scripts

## ⚙️ Tùy Chỉnh `firebase.json`

Nếu cần thay đổi cấu hình:

```json
{
  "hosting": {
    "public": ".",           // Thư mục deploy
    "ignore": [...],         // Files bỏ qua
    "headers": [...]         // HTTP headers
  }
}
```

## 🌐 Custom Domain (Tùy chọn)

1. Vào [Firebase Console](https://console.firebase.google.com/) > **Hosting**
2. Click **Add custom domain**
3. Thêm domain của bạn
4. Làm theo hướng dẫn verify DNS

## 🔍 Xem Trạng Thái Deploy

```bash
# Xem lịch sử
firebase hosting:channel:list

# Xem thông tin project
firebase projects:list

# Preview deployment
firebase hosting:channel:deploy preview --expires 30d
```

## 🐛 Xử Lý Lỗi

### Lỗi: "firebase: command not found"
→ Chưa cài Firebase CLI:
```bash
npm install -g firebase-tools
```

### Lỗi: "Permission denied"
→ Chưa đăng nhập hoặc không có quyền:
```bash
firebase login
firebase projects:list  # Kiểm tra project
```

### Lỗi: "Project not found"
→ Kiểm tra `.firebaserc` có đúng project ID không

### Lỗi: "Database rules denied"
→ Vào Firebase Console > Realtime Database > Rules, set:
```json
{
  "rules": {
    ".read": true
  }
}
```

## 📊 Quy Trình Hoàn Chỉnh

1. **Import dữ liệu vào Firebase:**
   ```bash
   npm run fetch      # Lấy dữ liệu từ Google Sheets
   npm run import     # Import vào Firebase Realtime Database
   ```

2. **Test ứng dụng:**
   - Chạy local server: `http://localhost:5500/BaocaoMKTKamaNS.html`
   - Kiểm tra kết nối Firebase và hiển thị dữ liệu

3. **Deploy:**
   ```bash
   npm run deploy
   ```

4. **Truy cập:**
   - Mở link từ Firebase console
   - Test trên production

## 📝 Ghi Chú

- Firebase Hosting tự động cung cấp **HTTPS**
- Tự động **CDN** và caching
- **Không giới hạn** bandwidth cho dự án Firebase
- Hỗ trợ **rollback** deployment cũ

---

**Xem chi tiết:** `DEPLOY-FIREBASE-HOSTING.md` hoặc `QUICK-DEPLOY.md`

