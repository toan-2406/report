# Hướng Dẫn Deploy Lên Firebase Hosting

Hướng dẫn chi tiết để deploy các file HTML/JS tĩnh (ví dụ: `BaocaoMKTKamaNS.html`) lên Firebase Hosting.

## 📋 Yêu Cầu

- Node.js đã được cài đặt
- Tài khoản Google (để đăng nhập Firebase)
- Dự án Firebase đã tạo trên [Firebase Console](https://console.firebase.google.com/)

## 🚀 Các Bước Deploy

### Bước 1: Cài Đặt Firebase CLI

Mở Terminal/PowerShell và chạy:

```bash
npm install -g firebase-tools
```

Kiểm tra cài đặt thành công:

```bash
firebase --version
```

### Bước 2: Đăng Nhập Firebase

```bash
firebase login
```

Làm theo hướng dẫn:
1. Mở trình duyệt để đăng nhập
2. Chọn tài khoản Google
3. Cho phép quyền truy cập Firebase CLI

Kiểm tra đăng nhập:

```bash
firebase projects:list
```

### Bước 3: Khởi Tạo Firebase Hosting

Di chuyển đến thư mục dự án:

```bash
cd E:\Firebase-Migration
```

Khởi tạo Firebase Hosting:

```bash
firebase init hosting
```

**Các câu hỏi và trả lời:**

1. **"Which Firebase features do you want to set up?"**
   - Chọn: `Hosting: Configure files for Firebase Hosting` (dùng Space để chọn, Enter để xác nhận)

2. **"Please select an option:"**
   - Chọn: `Use an existing project`
   - Chọn project: `fir-firebase-project-11a17` (hoặc project của bạn)

3. **"What do you want to use as your public directory?"**
   - Nhập: `.` (dấu chấm) để dùng chính thư mục hiện tại

4. **"Configure as a single-page app (rewrite all URLs to /index.html)?"**
   - Chọn: `No` (vì bạn có nhiều file HTML)

5. **"Set up automatic builds and deploys with GitHub?"**
   - Chọn: `No` (nếu không cần CI/CD tự động)

6. **"File public/index.html already exists. Overwrite?"**
   - Chọn: `No` (giữ file hiện tại)

Sau khi hoàn tất, Firebase sẽ tạo các file:
- `firebase.json` - Cấu hình Firebase Hosting
- `.firebaserc` - Lưu thông tin project

### Bước 4: Cấu Hình Firebase Hosting (Tùy chọn)

Mở file `firebase.json` và kiểm tra/cập nhật:

```json
{
  "hosting": {
    "public": ".",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**",
      "**/logs/**",
      "**/*.md"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

**Lưu ý:** 
- `public: "."` - Deploy toàn bộ thư mục hiện tại
- `ignore` - Loại trừ các file/thư mục không cần deploy (logs, node_modules, markdown files, etc.)

### Bước 5: Deploy Lên Firebase Hosting

```bash
firebase deploy --only hosting
```

Hoặc deploy tất cả (hosting + functions nếu có):

```bash
firebase deploy
```

### Bước 6: Lấy Link Truy Cập

Sau khi deploy thành công, Firebase sẽ trả về:

```
✔  Deploy complete!

Hosting URL: https://fir-firebase-project-11a17.web.app
```

**URLs bạn có thể truy cập:**
- `https://fir-firebase-project-11a17.web.app`
- `https://fir-firebase-project-11a17.firebaseapp.com`
- `https://fir-firebase-project-11a17.web.app/BaocaoMKTKamaNS.html`

## 📁 Cấu Trúc File Sau Deploy

Các file sau sẽ được deploy:
- ✅ `BaocaoMKTKamaNS.html`
- ✅ `index.html`
- ✅ Tất cả file HTML khác trong thư mục

Các file/thư mục sau sẽ **KHÔNG** được deploy (theo `.gitignore` và `firebase.json`):
- ❌ `logs/` - Log files
- ❌ `node_modules/` - Dependencies
- ❌ `*.md` - Documentation files
- ❌ `firebase.json` - Config file

## 🔄 Deploy Lại Sau Khi Sửa

Mỗi khi sửa code và muốn deploy lại:

```bash
firebase deploy --only hosting
```

## 🌐 Custom Domain (Tùy chọn)

1. Vào **Firebase Console** > **Hosting** > **Add custom domain**
2. Thêm domain của bạn
3. Làm theo hướng dẫn để verify domain
4. Cấu hình DNS records

## 📊 Xem Lịch Sử Deploy

```bash
firebase hosting:channel:list
```

## 🗑️ Xóa Deployment

```bash
firebase hosting:clone --source <channel-id>
```

## 🐛 Xử Lý Lỗi

### Lỗi "Permission denied"

```bash
# Đăng nhập lại
firebase login

# Kiểm tra quyền
firebase projects:list
```

### Lỗi "Project not found"

```bash
# Liệt kê projects
firebase projects:list

# Sử dụng project khác
firebase use <project-id>
```

### Lỗi khi deploy

```bash
# Xem log chi tiết
firebase deploy --only hosting --debug
```

## 📝 Lưu Ý Quan Trọng

1. **Database Rules**: Đảm bảo Realtime Database Rules cho phép đọc từ client:
   ```json
   {
     "rules": {
       ".read": true,
       ".write": false
     }
   }
   ```

2. **CORS**: Firebase Hosting tự động hỗ trợ CORS cho Firebase SDK

3. **HTTPS**: Firebase Hosting tự động cung cấp HTTPS

4. **Cache**: Firebase tự động cache static files, dùng versioning nếu cần

5. **Files Size**: Giới hạn 10MB cho mỗi file

## 🎯 Quick Commands

```bash
# Deploy nhanh
firebase deploy --only hosting

# Preview trước khi deploy
firebase hosting:channel:deploy preview

# Xem thông tin project
firebase projects:list

# Chuyển project
firebase use <project-id>

# Xem cấu hình
cat firebase.json
```

## 📞 Hỗ Trợ

Nếu gặp vấn đề:
1. Kiểm tra `.firebaserc` có đúng project ID không
2. Kiểm tra `firebase.json` có cấu hình đúng không
3. Chạy `firebase deploy --only hosting --debug` để xem log chi tiết
4. Xem [Firebase Hosting Docs](https://firebase.google.com/docs/hosting)

---

**Chúc bạn deploy thành công! 🚀**

