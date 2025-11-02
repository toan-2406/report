#!/usr/bin/env node

/**
 * Tool để import dữ liệu từ JSON files vào Firebase Realtime Database
 * 
 * Sử dụng: 
 *   node import-to-firebase.js [revenue-file] [data-count-file]
 * 
 * Ví dụ:
 *   node import-to-firebase.js logs/revenue-data-*.json logs/data-count-*.json
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

// ============================================
// CẤU HÌNH FIREBASE
// ============================================
const firebaseConfig = {
    apiKey: "AIzaSyAYKCMNgkpzGwouQPTK81MQhp9UUMqh1UI",
    databaseURL: "https://fir-firebase-project-11a17-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "fir-firebase-project-11a17"
};

// Lấy từ environment variable hoặc prompt user nhập (để bảo mật)
const FIREBASE_AUTH_TOKEN = process.env.FIREBASE_AUTH_TOKEN || null;

// ============================================
// HÀM ĐỌC FILE JSON
// ============================================
/**
 * Đọc và parse file JSON
 * @param {string} filePath - Đường dẫn file
 * @returns {Object} Dữ liệu JSON
 */
function readJSONFile(filePath) {
    try {
        console.log(`📖 Đang đọc file: ${filePath}`);
        const fileContent = fs.readFileSync(filePath, 'utf8');
        const data = JSON.parse(fileContent);
        
        if (!data.data || !Array.isArray(data.data)) {
            throw new Error('File JSON không có cấu trúc { data: [...] }');
        }
        
        console.log(`✅ Đã đọc thành công: ${data.data.length} bản ghi`);
        return data.data;
    } catch (error) {
        console.error(`❌ Lỗi đọc file ${filePath}:`, error.message);
        throw error;
    }
}

// ============================================
// HÀM GỬI DỮ LIỆU LÊN FIREBASE (REST API)
// ============================================
/**
 * Gửi dữ liệu lên Firebase Realtime Database qua REST API
 * @param {string} path - Đường dẫn node trên Firebase
 * @param {Object} data - Dữ liệu cần ghi
 * @returns {Promise<Object>} Kết quả
 */
function writeToFirebase(path, data) {
    return new Promise((resolve, reject) => {
        const url = new URL(`${firebaseConfig.databaseURL}/${path}.json`);
        
        // Thêm auth token nếu có
        if (FIREBASE_AUTH_TOKEN) {
            url.searchParams.append('auth', FIREBASE_AUTH_TOKEN);
        }
        
        const postData = JSON.stringify(data);
        const options = {
            method: 'PATCH', // Dùng PATCH để merge, không ghi đè toàn bộ
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData)
            }
        };
        
        const req = https.request(url, options, (res) => {
            let responseData = '';
            
            res.on('data', (chunk) => {
                responseData += chunk;
            });
            
            res.on('end', () => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    resolve(JSON.parse(responseData || '{}'));
                } else {
                    reject(new Error(`HTTP ${res.statusCode}: ${responseData}`));
                }
            });
        });
        
        req.on('error', (error) => {
            reject(error);
        });
        
        req.write(postData);
        req.end();
    });
}

// ============================================
// HÀM IMPORT DỮ LIỆU REVENUE
// ============================================
/**
 * Import dữ liệu revenue vào Firebase
 * @param {Array} revenueData - Mảng dữ liệu revenue
 * @param {Object} options - Tùy chọn import
 */
async function importRevenueData(revenueData, options = {}) {
    const {
        startIndex = 0,
        batchSize = 100,
        keyPrefix = 'revenue',
        dryRun = false
    } = options;
    
    console.log(`\n${'='.repeat(80)}`);
    console.log(`📤 BẮT ĐẦU IMPORT REVENUE DATA`);
    console.log(`${'='.repeat(80)}`);
    console.log(`📊 Tổng số bản ghi: ${revenueData.length}`);
    console.log(`📦 Batch size: ${batchSize}`);
    console.log(`🔑 Key prefix: ${keyPrefix}`);
    console.log(`🧪 Dry run: ${dryRun ? 'YES' : 'NO'}`);
    
    if (dryRun) {
        console.log(`\n⚠️  DRY RUN MODE - Không ghi dữ liệu thật vào Firebase`);
    }
    
    let successCount = 0;
    let errorCount = 0;
    const errors = [];
    
    // Lọc và xử lý dữ liệu
    const validData = revenueData.filter((item, index) => {
        // Chỉ lấy các bản ghi hợp lệ (có MKT PT hoặc NGÀY GIỜ)
        return item && (item["MKT PT"] || item["NGÀY GIỜ"]);
    });
    
    console.log(`✅ Số bản ghi hợp lệ: ${validData.length}`);
    
    // Import theo batch
    for (let i = startIndex; i < validData.length; i += batchSize) {
        const batch = validData.slice(i, i + batchSize);
        const batchNumber = Math.floor(i / batchSize) + 1;
        const totalBatches = Math.ceil(validData.length / batchSize);
        
        console.log(`\n📦 Batch ${batchNumber}/${totalBatches} (${i + 1}-${Math.min(i + batchSize, validData.length)})`);
        
        // Tạo object với keys dạng revenue_001, revenue_002...
        const batchData = {};
        
        for (let j = 0; j < batch.length; j++) {
            const item = batch[j];
            const keyIndex = i + j + 1;
            const key = `${keyPrefix}_${String(keyIndex).padStart(6, '0')}`;
            
            // Làm sạch dữ liệu: loại bỏ fields rỗng
            const cleanItem = {};
            Object.keys(item).forEach(k => {
                const value = item[k];
                // Giữ lại field nếu có giá trị (không phải empty string, null, undefined)
                if (value !== '' && value !== null && value !== undefined) {
                    cleanItem[k] = value;
                }
            });
            
            batchData[key] = cleanItem;
        }
        
        if (!dryRun) {
            try {
                // Ghi batch lên Firebase
                await writeToFirebase('/', batchData);
                successCount += batch.length;
                console.log(`   ✅ Đã import ${batch.length} bản ghi`);
                
                // Delay nhỏ để tránh rate limit
                await new Promise(resolve => setTimeout(resolve, 100));
                
            } catch (error) {
                errorCount += batch.length;
                errors.push({ batch: batchNumber, error: error.message });
                console.error(`   ❌ Lỗi batch ${batchNumber}:`, error.message);
            }
        } else {
            // Dry run: chỉ hiển thị
            console.log(`   🔍 Sẽ import ${batch.length} bản ghi với keys: ${Object.keys(batchData).slice(0, 3).join(', ')}...`);
            successCount += batch.length;
        }
    }
    
    console.log(`\n${'='.repeat(80)}`);
    console.log(`📈 KẾT QUẢ IMPORT REVENUE`);
    console.log(`${'='.repeat(80)}`);
    console.log(`✅ Thành công: ${successCount}`);
    console.log(`❌ Lỗi: ${errorCount}`);
    
    if (errors.length > 0) {
        console.log(`\n⚠️  Chi tiết lỗi:`);
        errors.forEach(err => {
            console.log(`   Batch ${err.batch}: ${err.error}`);
        });
    }
}

// ============================================
// HÀM IMPORT DỮ LIỆU DATA COUNT
// ============================================
/**
 * Import dữ liệu data count vào Firebase
 * @param {Array} dataCountData - Mảng dữ liệu data count
 * @param {Object} options - Tùy chọn import
 */
async function importDataCount(dataCountData, options = {}) {
    const {
        startIndex = 0,
        batchSize = 100,
        keyPrefix = 'datacount',
        dryRun = false
    } = options;
    
    console.log(`\n${'='.repeat(80)}`);
    console.log(`📤 BẮT ĐẦU IMPORT DATA COUNT`);
    console.log(`${'='.repeat(80)}`);
    console.log(`📊 Tổng số bản ghi: ${dataCountData.length}`);
    console.log(`📦 Batch size: ${batchSize}`);
    console.log(`🔑 Key prefix: ${keyPrefix}`);
    
    // Lọc dữ liệu hợp lệ
    const validData = dataCountData.filter(item => {
        return item && (item["MKT PT"] || item["NGÀY"] || item["SALE"]);
    });
    
    console.log(`✅ Số bản ghi hợp lệ: ${validData.length}`);
    
    let successCount = 0;
    let errorCount = 0;
    
    // Import theo batch
    for (let i = startIndex; i < validData.length; i += batchSize) {
        const batch = validData.slice(i, i + batchSize);
        const batchNumber = Math.floor(i / batchSize) + 1;
        const totalBatches = Math.ceil(validData.length / batchSize);
        
        console.log(`\n📦 Batch ${batchNumber}/${totalBatches}`);
        
        const batchData = {};
        
        for (let j = 0; j < batch.length; j++) {
            const item = batch[j];
            const keyIndex = i + j + 1;
            const key = `${keyPrefix}_${String(keyIndex).padStart(6, '0')}`;
            
            // Làm sạch dữ liệu
            const cleanItem = {};
            Object.keys(item).forEach(k => {
                const value = item[k];
                if (value !== '' && value !== null && value !== undefined) {
                    cleanItem[k] = value;
                }
            });
            
            batchData[key] = cleanItem;
        }
        
        if (!dryRun) {
            try {
                await writeToFirebase('/', batchData);
                successCount += batch.length;
                console.log(`   ✅ Đã import ${batch.length} bản ghi`);
                
                await new Promise(resolve => setTimeout(resolve, 100));
                
            } catch (error) {
                errorCount += batch.length;
                console.error(`   ❌ Lỗi batch ${batchNumber}:`, error.message);
            }
        } else {
            console.log(`   🔍 Sẽ import ${batch.length} bản ghi`);
            successCount += batch.length;
        }
    }
    
    console.log(`\n📈 KẾT QUẢ IMPORT DATA COUNT`);
    console.log(`✅ Thành công: ${successCount}`);
    console.log(`❌ Lỗi: ${errorCount}`);
}

// ============================================
// HÀM CHÍNH
// ============================================
async function main() {
    const args = process.argv.slice(2);
    
    // Tìm files mới nhất trong thư mục logs nếu không có arguments
    let revenueFile, dataCountFile;
    
    if (args.length >= 2) {
        revenueFile = args[0];
        dataCountFile = args[1];
    } else {
        // Tìm files mới nhất
        const logsDir = path.join(__dirname, 'logs');
        if (!fs.existsSync(logsDir)) {
            console.error('❌ Thư mục logs không tồn tại. Chạy fetch-sheet-data.js trước.');
            process.exit(1);
        }
        
        const files = fs.readdirSync(logsDir);
        revenueFile = files.find(f => f.startsWith('revenue-data-') && f.endsWith('.json'));
        dataCountFile = files.find(f => f.startsWith('data-count-') && f.endsWith('.json'));
        
        if (revenueFile) revenueFile = path.join(logsDir, revenueFile);
        if (dataCountFile) dataCountFile = path.join(logsDir, dataCountFile);
    }
    
    // Kiểm tra files tồn tại
    if (!revenueFile || !fs.existsSync(revenueFile)) {
        console.error('❌ Không tìm thấy file revenue data');
        console.log('💡 Sử dụng: node import-to-firebase.js <revenue-file> <data-count-file>');
        process.exit(1);
    }
    
    if (!dataCountFile || !fs.existsSync(dataCountFile)) {
        console.error('❌ Không tìm thấy file data count');
        process.exit(1);
    }
    
    console.log('🚀 Bắt đầu import dữ liệu vào Firebase Realtime Database');
    console.log(`⏰ Thời gian: ${new Date().toLocaleString('vi-VN')}`);
    console.log(`\n📁 Files:`);
    console.log(`   Revenue: ${revenueFile}`);
    console.log(`   Data Count: ${dataCountFile}`);
    
    // Kiểm tra dry run mode
    const dryRun = process.argv.includes('--dry-run') || process.argv.includes('-d');
    
    // Đọc dữ liệu
    const revenueData = readJSONFile(revenueFile);
    const dataCountData = readJSONFile(dataCountFile);
    
    // Options import
    const importOptions = {
        batchSize: 50, // Giảm batch size để tránh timeout
        dryRun: dryRun
    };
    
    if (dryRun) {
        console.log(`\n⚠️  CHẾ ĐỘ DRY RUN - Chỉ mô phỏng, không ghi dữ liệu thật!`);
        console.log(`   Xóa --dry-run để import thật.\n`);
    }
    
    // Xác nhận trước khi import (nếu không phải dry run)
    if (!dryRun) {
        console.log(`\n⚠️  CẢNH BÁO: Bạn sắp ghi ${revenueData.length + dataCountData.length} bản ghi vào Firebase!`);
        console.log(`   Nhấn Ctrl+C để hủy trong 5 giây...`);
        await new Promise(resolve => setTimeout(resolve, 5000));
    }
    
    // Import dữ liệu
    try {
        await importRevenueData(revenueData, { ...importOptions, keyPrefix: 'revenue' });
        await importDataCount(dataCountData, { ...importOptions, keyPrefix: 'datacount' });
        
        console.log(`\n${'='.repeat(80)}`);
        console.log(`✨ HOÀN THÀNH IMPORT`);
        console.log(`${'='.repeat(80)}`);
        console.log(`\n💡 Lưu ý:`);
        console.log(`   - Kiểm tra Firebase Console để xác nhận dữ liệu`);
        console.log(`   - Dữ liệu được lưu ở node gốc (/) với keys: revenue_000001, revenue_000002, ...`);
        console.log(`   - Data count được lưu với keys: datacount_000001, datacount_000002, ...`);
        
    } catch (error) {
        console.error('\n❌ LỖI:', error.message);
        console.error('Stack:', error.stack);
        process.exit(1);
    }
}

// ============================================
// CHẠY CHƯƠNG TRÌNH
// ============================================
if (require.main === module) {
    main().catch(error => {
        console.error('❌ Lỗi không xử lý được:', error);
        process.exit(1);
    });
}

module.exports = {
    importRevenueData,
    importDataCount,
    writeToFirebase
};

