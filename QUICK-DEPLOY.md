# Hướng Dẫn Nhanh Deploy Firebase Hosting

## ⚡ Quick Start (3 bước)

### 1. Cài Firebase CLI (nếu chưa có)
```bash
npm install -g firebase-tools
```

### 2. Đăng nhập Firebase
```bash
firebase login
```
→ Mở trình duyệt, đăng nhập bằng Google account

### 3. Deploy
```bash
firebase deploy --only hosting
```

## ✅ Xong!

Sau khi deploy, bạn sẽ nhận được link:
- `https://fir-firebase-project-11a17.web.app`
- `https://fir-firebase-project-11a17.firebaseapp.com`

**Truy cập các file:**
- `https://fir-firebase-project-11a17.web.app/BaocaoMKTKamaNS.html`
- `https://fir-firebase-project-11a17.web.app/index.html`

## 🔄 Deploy Lại

Mỗi khi sửa code xong, chỉ cần:
```bash
firebase deploy --only hosting
```

## 📋 Files Đã Được Cấu Hình Sẵn

- ✅ `firebase.json` - Cấu hình hosting
- ✅ `.firebaserc` - Project ID

## ⚠️ Lưu ý

1. **Database Rules**: Đảm bảo cho phép đọc:
   ```json
   {
     "rules": {
       ".read": true
     }
   }
   ```

2. **Chạy qua HTTPS**: Firebase tự động cung cấp HTTPS

3. **Cache**: Browser sẽ cache files, có thể cần hard refresh (Ctrl+F5)

## 🐛 Nếu Gặp Lỗi

```bash
# Kiểm tra đăng nhập
firebase login

# Xem projects
firebase projects:list

# Debug deploy
firebase deploy --only hosting --debug
```

---

Xem hướng dẫn chi tiết trong `DEPLOY-FIREBASE-HOSTING.md`

