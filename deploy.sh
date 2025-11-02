#!/bin/bash

# ============================================
# Script hỗ trợ deploy lên Firebase Hosting
# ============================================

echo ""
echo "========================================"
echo "  Firebase Hosting Deployment Helper"
echo "========================================"
echo ""

# Kiểm tra Firebase CLI đã cài chưa
if ! command -v firebase &> /dev/null; then
    echo "[ERROR] Firebase CLI chưa được cài đặt!"
    echo ""
    echo "Bạn hãy chạy lệnh sau để cài đặt:"
    echo "  npm install -g firebase-tools"
    echo ""
    exit 1
fi

echo "[1/3] Kiểm tra đăng nhập Firebase..."
if ! firebase projects:list &> /dev/null; then
    echo "[WARNING] Chưa đăng nhập Firebase!"
    echo ""
    echo "Đang đăng nhập..."
    firebase login
    if [ $? -ne 0 ]; then
        echo "[ERROR] Đăng nhập thất bại!"
        exit 1
    fi
else
    echo "[OK] Đã đăng nhập Firebase"
fi

echo ""
echo "[2/3] Kiểm tra cấu hình Firebase..."
if [ ! -f firebase.json ]; then
    echo "[WARNING] Chưa có firebase.json!"
    echo ""
    echo "Khởi tạo Firebase Hosting..."
    firebase init hosting
    if [ $? -ne 0 ]; then
        echo "[ERROR] Khởi tạo thất bại!"
        exit 1
    fi
else
    echo "[OK] Đã có cấu hình firebase.json"
fi

echo ""
echo "[3/3] Đang deploy lên Firebase Hosting..."
echo ""
firebase deploy --only hosting

if [ $? -eq 0 ]; then
    echo ""
    echo "========================================"
    echo "  DEPLOY THÀNH CÔNG!"
    echo "========================================"
    echo ""
    echo "Bạn có thể truy cập tại:"
    echo "  https://fir-firebase-project-11a17.web.app"
    echo "  https://fir-firebase-project-11a17.web.app/BaocaoMKTKamaNS.html"
    echo ""
else
    echo ""
    echo "[ERROR] Deploy thất bại!"
    echo ""
fi

