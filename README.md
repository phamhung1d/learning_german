# 🇩🇪 DeutschStart – Nền tảng Học Tiếng Đức A1–A2 từ Con Số 0

**DeutschStart** là nền tảng E-learning học tiếng Đức trình độ **CEFR A1 – A2** được thiết kế chuyên biệt cho người Việt mới bắt đầu.

Người học chỉ cần truy cập đường link là có thể học ngay lập tức — **không cần đăng ký, không cần đăng nhập, không thu thập thông tin cá nhân**. Toàn bộ tiến độ học tập, lịch ôn tập Spaced Repetition, bản nháp bài viết và kết quả kiểm tra của mỗi người được lưu độc lập trên trình duyệt bằng `LocalStorage` (hỗ trợ xuất/nhập file `.json` để chuyển đổi thiết bị).

---

## ✨ Tính năng nổi bật

1. **Trang chủ & Dashboard cá nhân hóa (`/`)**
   - Chọn trình độ mục tiêu **A1** hoặc **A2**.
   - Theo dõi tiến độ thực tế trên thiết bị: số từ đã học, từ đã thuộc, số bài hoàn thành, chuỗi ngày học liên tiếp (*Streak*), mục tiêu hằng ngày và bài học gần nhất.
   - Khu vực thực hành đủ 4 kỹ năng **Hören – Lesen – Schreiben – Sprechen** (tích hợp phòng luyện phát âm IPA & Shadowing qua Micro) cùng khu vực nối từ **Zuordnen**.
2. **Lộ trình học tập 6 chặng (`/lo-trinh`)**
   - Chia nhỏ toàn bộ chương trình A1–A2 thành 6 chặng tuần tự, kết nối trực tiếp chủ đề từ vựng, ngữ pháp và bài luyện kỹ năng.
3. **Thư viện Từ vựng 340+ từ chuẩn A1–A2 (`/tu-vung`)**
   - **34 chủ đề** (18 chủ đề A1 + 16 chủ đề A2).
   - Mỗi danh từ có mạo từ màu sắc trực quan (`der` / `die` / `das`) và dạng số nhiều (*Plural*).
   - Động từ đi kèm bảng chia đầy đủ 6 ngôi ở thì *Präsens* (kể cả động từ tách và phản thân).
   - Tính từ đi kèm từ trái nghĩa (*Gegenteil*).
   - Tìm kiếm thông minh (hỗ trợ cả gõ không dấu Umlaut như `ae`, `oe`, `ue`, `ss`), lọc đa chiều, sắp xếp A–Z và phân trang rõ ràng.
4. **Flashcard 3D & Spaced Repetition (`/flashcard`)**
   - Lật thẻ 3D mượt mà (hỗ trợ phím tắt `Space`, `←`, `→`), trộn thẻ, học theo chủ đề/trình độ.
   - Cơ chế lặp lại ngắt quãng: từ *"Chưa nhớ"* quay lại ôn ngay trong ngày; từ *"Đã nhớ"* giãn lịch tự động (1 → 3 → 7+ ngày).
5. **Ngữ pháp A1–A2 chuyên sâu (`/ngu-phap`)**
   - **24 chuyên đề ngữ pháp** (13 bài A1 + 11 bài A2) giải thích 100% bằng tiếng Việt dễ hiểu, có công thức, ví dụ kèm âm thanh, lỗi thường gặp và bài tập trắc nghiệm chấm điểm tự động.
6. **Luyện nghe – Hören (`/luyen-nghe`)**
   - Đầy đủ 6 dạng bài nghe, điều chỉnh tốc độ đọc (`0.75x`, `1.0x`, `1.15x`), kiểm tra gói giọng `de-DE` thực tế trên trình duyệt, cung cấp phương án dự phòng minh bạch và mở khóa Transcript song ngữ sau khi nộp bài.
7. **Luyện nối – Zuordnen (`/luyen-noi`)**
   - Hỗ trợ cả **nhấn chọn 2 thẻ** và **kéo thả (Drag & Drop)** qua 6 dạng ghép nối (Từ – Nghĩa, Từ – Hình ảnh, Danh từ – Mạo từ, Câu hỏi – Trả lời, Động từ – Chia ngôi, Từ trái nghĩa).
8. **Luyện đọc – Lesen (`/luyen-doc`)**
   - 20+ văn bản thực tế (Email, tin nhắn, thực đơn, lịch tàu xe, thông báo, quảng cáo...) kèm từ mới, nút ẩn/hiện bản dịch tiếng Việt và câu hỏi đọc hiểu có giải thích.
9. **Luyện viết – Schreiben (`/luyen-viet`)**
   - Đầy đủ các dạng điền từ, sắp xếp từ thành câu, viết đoạn văn và viết Email giao tiếp (bạn bè, đặt lịch, xin nghỉ, lời mời...).
   - Tích hợp thanh gõ nhanh ký tự tiếng Đức (`ä, ö, ü, ß`), tự động lưu bản nháp vào `LocalStorage`, bảng tiêu chí tự rà soát và bài mẫu tham khảo.
10. **Kiểm tra & Thống kê học tập (`/kiem-tra`, `/thong-ke`)**
    - Tạo đề kiểm tra từ vựng động cho bất kỳ chủ đề nào trong 34 chủ đề + kho đề kiểm tra Ngữ pháp, Nghe, Đọc và Đề tổng hợp A1 / A2.
    - **Xuất dữ liệu tiến độ ra file `.json`**, **Nhập file `.json`** để khôi phục trên thiết bị khác, hoặc xóa dữ liệu có xác nhận an toàn.

---

## 🛠️ Công nghệ sử dụng

- **Frontend:** React 18, TypeScript, HTML5, CSS3
- **Bundler & Dev Server:** Vite 6
- **UI & Styling:** Tailwind CSS 3, Lucide React Icons
- **Routing:** React Router v6 (SPA + cấu hình chống lỗi 404 khi refresh trang con)
- **Lưu trữ & Âm thanh:** Browser `LocalStorage`, JSON Datasets, Web Speech API (`de-DE`)

---

## 💻 Hướng dẫn cài đặt môi trường & Chạy dự án trên VS Code (Local)

### Bước 1: Cài đặt công cụ cần thiết
1. Cài đặt **Visual Studio Code**: [https://code.visualstudio.com/](https://code.visualstudio.com/)
2. Cài đặt **Node.js (bản LTS >= 18 hoặc 22)**: [https://nodejs.org/](https://nodejs.org/)
   - Kiểm tra trong Terminal của VS Code (`Ctrl + ~`):
     ```bash
     node -v
     npm -v
     ```

### Bước 2: Mở dự án & Cài đặt thư viện
1. Mở Visual Studio Code → chọn **File → Open Folder...** → chọn thư mục dự án này.
2. Mở Terminal tích hợp trong VS Code (`Terminal → New Terminal`) và chạy:
   ```bash
   npm install
   ```

### Bước 3: Chạy môi trường phát triển (Development)
```bash
npm run dev
```
Sau khi chạy lệnh, mở trình duyệt truy cập địa chỉ hiển thị trên Terminal (mặc định là `http://localhost:5173`). Khi bạn chỉnh sửa bất kỳ file nào trong thư mục `src/`, giao diện sẽ tự động cập nhật tức thì (Hot Module Replacement).

### Bước 4: Kiểm tra kiểu TypeScript & Build Production
```bash
npm run build
```
Phiên bản đóng gói tối ưu sẽ được xuất ra thư mục `dist/`. Để xem thử bản production ngay trên máy:
```bash
npm run preview
```

---

## 🚀 Hướng dẫn đưa lên GitHub & Triển khai công khai lên Vercel

Dự án đã được cấu hình sẵn file [`vercel.json`](./vercel.json) và [`public/_redirects`](./public/_redirects) để đảm bảo khi người học truy cập trực tiếp hoặc nhấn F5 (refresh) tại bất kỳ đường dẫn con nào (`/tu-vung`, `/ngu-phap`, `/kiem-tra`...) đều **không bị lỗi 404**.

### 1. Đưa mã nguồn lên GitHub
Chạy lần lượt các lệnh sau trong Terminal của VS Code:
```bash
git init
git add .
git commit -m "Initial release: DeutschStart A1-A2 German E-learning platform"
git branch -M main
git remote add origin https://github.com/<ten-tai-khoan-cua-ban>/DeutschStart.git
git push -u origin main
```

### 2. Deploy miễn phí lên Vercel
1. Truy cập [https://vercel.com](https://vercel.com) và đăng nhập bằng tài khoản **GitHub**.
2. Nhấn **Add New... → Project** và chọn repository `DeutschStart` vừa đẩy lên.
3. Giữ nguyên các thiết lập mặc định mà Vercel tự nhận diện:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Nhấn **Deploy**. Sau khoảng 30–60 giây, Vercel sẽ cấp cho bạn một đường link công khai dạng `https://deutschstart.vercel.app` để chia sẻ cho mọi người cùng học!

---

## 📂 Cấu trúc thư mục dự án

```text
├── public/
│   ├── audio/               # Cấu hình âm thanh & manifest de-DE
│   ├── images/              # Logo SVG và tài nguyên hình ảnh
│   ├── _redirects           # Cấu hình SPA routing cho Netlify/Static host
│   └── favicon.svg          # Biểu tượng nhận diện DeutschStart
├── src/
│   ├── components/          # Các UI component dùng chung (AudioButton, Badges, CharBar...)
│   ├── data/                # Kho dữ liệu JSON chuẩn A1–A2 (340+ từ, 24 bài ngữ pháp, kỹ năng, đề thi)
│   ├── features/            # Các module chuyên biệt theo tính năng (WordCard, exports...)
│   ├── hooks/               # React Context & Hook quản lý tiến độ học tập (useProgress)
│   ├── layouts/             # Bố cục Responsive Sidebar & Mobile Drawer (MainLayout)
│   ├── pages/               # 11 trang chức năng chính của nền tảng
│   ├── services/            # Dịch vụ LocalStorage SRS, JSON Backup & Web Speech de-DE
│   ├── styles/              # Thiết lập Tailwind CSS & hiệu ứng lật thẻ 3D
│   ├── types/               # Định nghĩa toàn bộ kiểu dữ liệu TypeScript nghiêm ngặt
│   └── utils/               # Hàm chuẩn hóa chuỗi tiếng Đức, ngày tháng, ký tự đặc biệt
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vercel.json              # Cấu hình SPA rewrite chống lỗi 404 trên Vercel
└── vite.config.ts
```
