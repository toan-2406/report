#!/usr/bin/env node

/**
 * Tool Node.js để lấy dữ liệu JSON từ Google Apps Script API
 * Dựa trên file BaocaoMKTKamaNS.html
 * 
 * Sử dụng: node fetch-sheet-data.js
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

// ============================================
// CẤU HÌNH API ENDPOINTS
// ============================================
const API_URL_REVENUE = 'https://script.google.com/macros/s/AKfycbzq298F76ScFgSvb-FIVpH6DL3vZLwHfbc75h1xyUM6Dt-Dl6PdGiJDbNnakt5c5xx4/exec';
const API_URL_DATA_COUNT = 'https://script.google.com/macros/s/AKfycbwVZXMmGDTrrfsiqQ8la1IEN4IhZyNgAahQasr2rLRL2cOaZSUiOK98ZnPfIRh45Yal/exec';

// ============================================
// HÀM FETCH DATA TỪ URL
// ============================================
/**
 * Lấy dữ liệu từ Google Apps Script API
 * @param {string} url - URL của API endpoint
 * @param {string} apiName - Tên API để hiển thị trong log
 * @returns {Promise<Object>} Promise chứa dữ liệu JSON
 */
function fetchDataFromAPI(url, apiName) {
    return new Promise((resolve, reject) => {
        console.log(`\n📡 Đang lấy dữ liệu từ ${apiName}...`);
        console.log(`📍 URL: ${url}`);
        
        https.get(url, (res) => {
            let data = '';
            
            // Kiểm tra status code
            if (res.statusCode === 302 || res.statusCode === 301) {
                // Redirect - follow redirect
                console.log(`🔄 Redirect đến: ${res.headers.location}`);
                return fetchDataFromAPI(res.headers.location, apiName)
                    .then(resolve)
                    .catch(reject);
            }
            
            if (res.statusCode !== 200) {
                reject(new Error(`HTTP Error: ${res.statusCode} ${res.statusMessage}`));
                return;
            }
            
            // Nhận dữ liệu
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                try {
                    const jsonData = JSON.parse(data);
                    console.log(`✅ Nhận được response từ ${apiName}`);
                    resolve(jsonData);
                } catch (error) {
                    console.error(`❌ Lỗi parse JSON từ ${apiName}:`, error.message);
                    console.log(`📄 Raw response (1000 ký tự đầu):`, data.substring(0, 1000));
                    reject(error);
                }
            });
        }).on('error', (error) => {
            console.error(`❌ Lỗi kết nối đến ${apiName}:`, error.message);
            reject(error);
        });
    });
}

// ============================================
// HÀM GHI LOG JSON
// ============================================
/**
 * Ghi log dữ liệu JSON ra console và file
 * @param {Object} data - Dữ liệu JSON cần log
 * @param {string} fileName - Tên file để lưu
 * @param {string} label - Nhãn để hiển thị trong console
 */
function logJSON(data, fileName, label) {
    const jsonString = JSON.stringify(data, null, 2);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const logFileName = `${fileName}-${timestamp}.json`;
    const logFilePath = path.join(__dirname, 'logs', logFileName);
    
    // Tạo thư mục logs nếu chưa có
    const logsDir = path.join(__dirname, 'logs');
    if (!fs.existsSync(logsDir)) {
        fs.mkdirSync(logsDir, { recursive: true });
    }
    
    // Ghi vào file
    fs.writeFileSync(logFilePath, jsonString, 'utf8');
    
    // Log ra console
    console.log(`\n${'='.repeat(80)}`);
    console.log(`📝 ${label}`);
    console.log(`${'='.repeat(80)}`);
    console.log(JSON.stringify(data, null, 2));
    console.log(`\n💾 Đã lưu vào file: ${logFilePath}`);
    
    // Thống kê dữ liệu
    if (data.data && Array.isArray(data.data)) {
        console.log(`📊 Tổng số bản ghi: ${data.data.length}`);
        if (data.data.length > 0) {
            console.log(`📋 Mẫu bản ghi đầu tiên:`, JSON.stringify(data.data[0], null, 2));
        }
    }
}

// ============================================
// HÀM PHÂN TÍCH CẤU TRÚC DỮ LIỆU
// ============================================
/**
 * Phân tích và hiển thị cấu trúc dữ liệu
 * @param {Array} dataArray - Mảng dữ liệu cần phân tích
 * @param {string} sourceName - Tên nguồn dữ liệu
 */
function analyzeDataStructure(dataArray, sourceName) {
    if (!Array.isArray(dataArray) || dataArray.length === 0) {
        console.log(`⚠️ ${sourceName}: Không có dữ liệu để phân tích`);
        return;
    }
    
    console.log(`\n${'='.repeat(80)}`);
    console.log(`🔍 PHÂN TÍCH CẤU TRÚC DỮ LIỆU: ${sourceName}`);
    console.log(`${'='.repeat(80)}`);
    console.log(`📊 Tổng số bản ghi: ${dataArray.length}`);
    
    // Lấy tất cả keys từ các object
    const allKeys = new Set();
    dataArray.forEach(item => {
        if (typeof item === 'object' && item !== null) {
            Object.keys(item).forEach(key => allKeys.add(key));
        }
    });
    
    console.log(`\n📋 Danh sách các trường (fields):`);
    Array.from(allKeys).sort().forEach(key => {
        const sampleValues = dataArray
            .filter(item => item && item[key] !== undefined)
            .slice(0, 3)
            .map(item => item[key]);
        
        console.log(`  - ${key}: ${JSON.stringify(sampleValues)}`);
    });
    
    // Phân tích giá trị unique cho một số trường quan trọng
    const importantFields = ['MKT PT', 'TRẠNG THÁI', 'TRẠNG THÁI VẬN ĐƠN'];
    importantFields.forEach(field => {
        if (allKeys.has(field)) {
            const uniqueValues = [...new Set(dataArray.map(item => item[field]).filter(v => v))];
            if (uniqueValues.length > 0 && uniqueValues.length <= 20) {
                console.log(`\n  📌 ${field} - Giá trị unique (${uniqueValues.length}):`, uniqueValues);
            }
        }
    });
}

// ============================================
// HÀM CHÍNH
// ============================================
/**
 * Hàm chính để lấy và log dữ liệu từ cả 2 API
 */
async function main() {
    console.log('🚀 Bắt đầu lấy dữ liệu từ Google Apps Script API...');
    console.log(`⏰ Thời gian: ${new Date().toLocaleString('vi-VN')}`);
    
    try {
        // Lấy dữ liệu từ cả 2 API song song
        const [revenueData, dataCountData] = await Promise.all([
            fetchDataFromAPI(API_URL_REVENUE, 'Revenue API'),
            fetchDataFromAPI(API_URL_DATA_COUNT, 'Data Count API')
        ]);
        
        // Log dữ liệu Revenue
        logJSON(revenueData, 'revenue-data', 'DỮ LIỆU REVENUE');
        
        // Phân tích cấu trúc Revenue
        if (revenueData.data && Array.isArray(revenueData.data)) {
            analyzeDataStructure(revenueData.data, 'Revenue Data');
        }
        
        // Log dữ liệu Data Count
        logJSON(dataCountData, 'data-count', 'DỮ LIỆU DATA COUNT');
        
        // Phân tích cấu trúc Data Count
        if (dataCountData.data && Array.isArray(dataCountData.data)) {
            analyzeDataStructure(dataCountData.data, 'Data Count');
        }
        
        // Tổng hợp dữ liệu
        console.log(`\n${'='.repeat(80)}`);
        console.log(`📈 TỔNG HỢP`);
        console.log(`${'='.repeat(80)}`);
        console.log(`✅ Revenue records: ${revenueData.data?.length || 0}`);
        console.log(`✅ Data Count records: ${dataCountData.data?.length || 0}`);
        console.log(`\n✨ Hoàn thành! Tất cả dữ liệu đã được lưu vào thư mục logs/`);
        
    } catch (error) {
        console.error('\n❌ LỖI:', error.message);
        console.error('Stack trace:', error.stack);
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
    fetchDataFromAPI,
    logJSON,
    analyzeDataStructure
};

