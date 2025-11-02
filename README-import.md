# Tool Import Dữ Liệu vào Firebase Realtime Database

Tool Node.js để import dữ liệu từ file JSON vào Firebase Realtime Database.

## 📋 Tính năng

- ✅ Import dữ liệu Revenue và Data Count từ JSON files
- ✅ Tự động tạo keys theo format `revenue_000001`, `revenue_000002`, ...
- ✅ Import theo batch để tránh timeout
- ✅ Làm sạch dữ liệu (loại bỏ fields rỗng)
- ✅ Chế độ dry-run để test trước khi import thật
- ✅ Tự động tìm files mới nhất trong thư mục `logs/`

## 🚀 Cài đặt và Sử dụng

### Yêu cầu

- Node.js >= 12.0.0
- Đã chạy `fetch-sheet-data.js` để có file JSON (hoặc có sẵn file JSON)

### Cách sử dụng

#### 1. Import tự động (tìm files mới nhất)

```bash
# Import thật (có ghi vào Firebase)
node import-to-firebase.js

# Hoặc dùng npm script
npm run import
```

#### 2. Import với files cụ thể

```bash
node import-to-firebase.js logs/revenue-data-*.json logs/data-count-*.json
```

#### 3. Chế độ Dry Run (test không ghi dữ liệu)

```bash
# Test import mà không ghi vào Firebase
node import-to-firebase.js --dry-run

# Hoặc
npm run import:dry
```

## ⚙️ Cấu hình

### Firebase Config

Script sử dụng cấu hình Firebase từ `index.html`. Để thay đổi, sửa trong `import-to-firebase.js`:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    databaseURL: "YOUR_DATABASE_URL",
    projectId: "YOUR_PROJECT_ID"
};
```

### Authentication

**Quan trọng:** Firebase Realtime Database có thể yêu cầu authentication. Có 2 cách:

#### Cách 1: Sử dụng Database Rules (Khuyến nghị cho test)

Trong Firebase Console, vào **Realtime Database** > **Rules**, tạm thời cho phép write:

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

⚠️ **Lưu ý:** Sau khi import xong, nhớ chỉnh lại rules để bảo mật!

#### Cách 2: Sử dụng Auth Token

Nếu cần bảo mật hơn, sử dụng environment variable:

```bash
# Windows PowerShell
$env:FIREBASE_AUTH_TOKEN="your-auth-token"
node import-to-firebase.js

# Windows CMD
set FIREBASE_AUTH_TOKEN=your-auth-token
node import-to-firebase.js

# Linux/Mac
export FIREBASE_AUTH_TOKEN=your-auth-token
node import-to-firebase.js
```

### Tùy chọn Import

Sửa trong hàm `main()`:

```javascript
const importOptions = {
    batchSize: 50,        // Số bản ghi mỗi batch (giảm nếu bị timeout)
    dryRun: false        // true = chỉ test, false = import thật
};
```

## 📊 Cấu trúc Dữ liệu sau khi Import

Dữ liệu sẽ được lưu ở **node gốc** của Firebase Realtime Database:

```
/ (root)
  ├── revenue_000001/
  │   ├── MKT PT: "Minh MKT 7"
  │   ├── NGÀY GIỜ: "2025-10-02 00:00:00"
  │   ├── GIÁ: 45
  │   ├── TRẠNG THÁI: "Success"
  │   └── ...
  ├── revenue_000002/
  │   └── ...
  ├── datacount_000001/
  │   ├── NGÀY: "2025-10-02 00:00:00"
  │   ├── SALE: "Vathana"
  │   ├── MKT PT: "Minh MKT 7"
  │   └── ...
  └── ...
```

## ⚠️ Lưu ý Quan Trọng

1. **Backup dữ liệu:** Script sẽ GHI ĐÈ dữ liệu nếu keys trùng. Backup trước khi import!

2. **Rate Limiting:** 
   - Firebase có giới hạn số request
   - Script có delay 100ms giữa các batch
   - Giảm `batchSize` nếu gặp lỗi timeout

3. **Làm sạch dữ liệu:**
   - Script tự động loại bỏ fields rỗng (`""`, `null`, `undefined`)
   - Chỉ giữ lại các fields có giá trị

4. **Test trước:**
   - Luôn chạy `--dry-run` trước để kiểm tra
   - Xác nhận số lượng bản ghi đúng

## 🐛 Xử lý Lỗi

### Lỗi "Permission denied"

**Nguyên nhân:** Database Rules không cho phép write.

**Giải pháp:**
1. Kiểm tra Database Rules trong Firebase Console
2. Tạm thời set `.write: true` để test
3. Hoặc sử dụng Auth Token

### Lỗi Timeout

**Nguyên nhân:** Batch size quá lớn hoặc network chậm.

**Giải pháp:**
1. Giảm `batchSize` xuống 20-30
2. Tăng delay giữa các batch
3. Kiểm tra kết nối internet

### Lỗi "Cannot read property 'data'"

**Nguyên nhân:** File JSON không đúng format.

**Giải pháp:**
1. Kiểm tra file JSON có cấu trúc `{ data: [...] }` không
2. Chạy lại `fetch-sheet-data.js` để lấy file mới

## 📝 Ví dụ Output

```
🚀 Bắt đầu import dữ liệu vào Firebase Realtime Database
⏰ Thời gian: 02/11/2025, 16:30:00

📁 Files:
   Revenue: logs/revenue-data-2025-11-02T16-03-08-625Z.json
   Data Count: logs/data-count-2025-11-02T16-03-08-764Z.json

📖 Đang đọc file: logs/revenue-data-...
✅ Đã đọc thành công: 3745 bản ghi

📖 Đang đọc file: logs/data-count-...
✅ Đã đọc thành công: 5984 bản ghi

================================================================================
📤 BẮT ĐẦU IMPORT REVENUE DATA
================================================================================
📊 Tổng số bản ghi: 3745
📦 Batch size: 50
🔑 Key prefix: revenue

📦 Batch 1/75 (1-50)
   ✅ Đã import 50 bản ghi

📦 Batch 2/75 (51-100)
   ✅ Đã import 50 bản ghi
...

📈 KẾT QUẢ IMPORT REVENUE
✅ Thành công: 3745
❌ Lỗi: 0

✨ HOÀN THÀNH IMPORT
```

## 🔒 Bảo mật

Sau khi import xong, nhớ:

1. **Chỉnh lại Database Rules:**
   ```json
   {
     "rules": {
       ".read": true,
       ".write": false
     }
   }
   ```

2. **Xóa hoặc bảo vệ file chứa Auth Token** (nếu có)

3. **Không commit files chứa sensitive data** vào Git

---

**Tạo bởi**: Import to Firebase Tool  
**Phiên bản**: 1.0.0  
**Tương thích**: Firebase Realtime Database

