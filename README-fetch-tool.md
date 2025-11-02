# Tool Lấy Dữ Liệu JSON từ Google Apps Script

Tool Node.js để fetch và log dữ liệu JSON từ Google Apps Script API dựa trên file `BaocaoMKTKamaNS.html`.

## 📋 Tính năng

- ✅ Lấy dữ liệu từ 2 API endpoints:
  - **Revenue API**: Dữ liệu doanh thu và đơn hàng
  - **Data Count API**: Dữ liệu số lượng data
- ✅ Tự động theo dõi redirect (HTTP 302/301)
- ✅ Ghi log JSON ra console với format đẹp
- ✅ Lưu dữ liệu vào file JSON trong thư mục `logs/`
- ✅ Phân tích cấu trúc dữ liệu tự động
- ✅ Hiển thị thống kê và mẫu dữ liệu

## 🚀 Cài đặt và Sử dụng

### Yêu cầu

- Node.js >= 12.0.0
- Không cần cài đặt packages bổ sung (chỉ dùng built-in modules)

### Chạy tool

```bash
# Cách 1: Chạy trực tiếp
node fetch-sheet-data.js

# Cách 2: Dùng npm script (nếu có package.json)
npm start
# hoặc
npm run fetch
```

## 📊 Kết quả

### Console Output

Tool sẽ hiển thị:

1. **Thông tin kết nối**: URL và trạng thái fetch
2. **Dữ liệu JSON**: Toàn bộ response được format đẹp
3. **Phân tích cấu trúc**: 
   - Danh sách các trường (fields)
   - Mẫu giá trị
   - Giá trị unique cho các trường quan trọng
4. **Thống kê**: Số lượng bản ghi từ mỗi API

### File Output

Tất cả dữ liệu được lưu vào thư mục `logs/` với format:

```
logs/
  ├── revenue-data-2025-11-02T10-30-45-123Z.json
  └── data-count-2025-11-02T10-30-45-456Z.json
```

Mỗi file có timestamp để tránh ghi đè.

## 📝 Cấu trúc Dữ liệu

### Revenue API Response

```json
{
  "data": [
    {
      "MKT PT": "Marketing Name",
      "NGÀY GIỜ": "2025-11-02 10:30:00",
      "GIÁ": "100000",
      "TRẠNG THÁI": "Success",
      "TRẠNG THÁI VẬN ĐƠN": "Đang xử lý",
      "Đã thanh toán": "50000"
    }
  ]
}
```

### Data Count API Response

```json
{
  "data": [
    {
      "MKT PT": "Marketing Name",
      "NGÀY": "2025-11-02"
    }
  ]
}
```

## 🔧 Tùy chỉnh

### Thay đổi API URLs

Chỉnh sửa trong file `fetch-sheet-data.js`:

```javascript
const API_URL_REVENUE = 'YOUR_REVENUE_API_URL';
const API_URL_DATA_COUNT = 'YOUR_DATA_COUNT_API_URL';
```

### Thay đổi output directory

Sửa trong hàm `logJSON()`:

```javascript
const logsDir = path.join(__dirname, 'your-custom-dir');
```

## 🐛 Xử lý Lỗi

Tool tự động xử lý:

- ✅ HTTP redirect (302/301)
- ✅ Lỗi parse JSON (hiển thị raw response)
- ✅ Lỗi kết nối network
- ✅ Thiếu thư mục logs (tự động tạo)

## 📞 Hỗ trợ

Nếu gặp vấn đề:

1. Kiểm tra kết nối internet
2. Kiểm tra API URLs còn hoạt động không
3. Xem console log để biết lỗi chi tiết
4. Kiểm tra file trong thư mục `logs/` để xem raw data

---

**Tạo bởi**: Fetch Sheet Data Tool  
**Dựa trên**: BaocaoMKTKamaNS.html  
**Phiên bản**: 1.0.0

