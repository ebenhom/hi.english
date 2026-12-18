# hi english!

Web học tiếng Anh và luyện thi chứng chỉ: từ vựng theo chủ đề/level (flashcard, ghép từ, nghe & gõ, điền câu, luyện phát âm, ôn lặp ngắt quãng), ngữ pháp có bài tập chấm tự động, luyện 4 kỹ năng và đề IELTS (chế độ Practice/Exam, tính giờ, quy đổi band), sổ lỗi sai, mục tiêu + ngày thi (tự lùi khi bỏ task, đếm ngược 14 ngày), lộ trình là các task giáo viên giao, bảng xếp hạng. Nội dung chia Công khai / Chỉ học sinh; tài khoản chia người dùng thường / học sinh / admin. Đề IELTS theo format thật (form/note/table/map completion, choose TWO, matching...), máy đọc hội thoại 2 giọng, ghi âm Speaking từng câu, tự lưu tiến trình để làm tiếp. Trang quản trị: tạo đề nhiều part có file/link và đáp án chấm tự động, giao task, chấm Writing/Speaking theo 4 tiêu chí, theo dõi tiến độ, xuất báo cáo, phân quyền admin.

Công nghệ: Next.js 16, Prisma, PostgreSQL (Neon), Auth.js (email + mật khẩu, Google), Tailwind CSS.

👉 Xem hướng dẫn cài đặt và deploy từng bước: [HUONG-DAN-DEPLOY.md](HUONG-DAN-DEPLOY.md)

## Lệnh hay dùng

```bash
npm install          # cài thư viện
npm run dev          # chạy ở http://localhost:3000 (tự tạo database chạy thử nếu chưa có .env)
npm run db:seed      # nạp dữ liệu mẫu vào database trong .env
```

Tài khoản dùng thử khi chạy trên máy: admin `phanhnguyen342@gmail.com` / `admin`, học sinh `hocsinh@hienglish.local` / `123`, người dùng thường `user@hienglish.local` / `123`.

## Cấu trúc thư mục

```
prisma/schema.prisma     cấu trúc database
src/app/                 các trang (dashboard, vocab, grammar, practice, admin, ...)
src/components/          giao diện dùng chung (flashcard, làm bài, ghi âm, biểu đồ...)
src/lib/                 xử lý: chấm điểm, quy đổi band, lộ trình 12 tuần, dữ liệu mẫu
src/lib/roadmap.ts       khung lộ trình mẫu 12 tuần (nút Tạo lộ trình mẫu)
src/lib/goals.ts         quy tắc lùi ngày thi, đếm ngược, quy đổi bài đầu vào ra band
src/lib/exams.ts         danh sách loại đề (Luyện chung, IELTS, TOEIC...)
src/lib/email.ts         nội dung email nhắc học
src/lib/questions.ts     cú pháp câu hỏi (MCQ, MULTI, CLOZE...) và chấm điểm
src/lib/question-templates.ts  mẫu dạng câu hỏi IELTS trong editor
src/lib/tts.ts           tách hội thoại A:/B: để máy đọc 2 giọng
scripts/dev.mjs          lệnh npm run dev (tự bật database chạy thử)
tailwind.config.ts       bảng màu
```
