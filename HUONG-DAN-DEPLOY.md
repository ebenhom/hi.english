# Hướng dẫn chạy và đưa web hi english! lên mạng (miễn phí)

Tài liệu này đi từng bước, từ lúc mở code trong VS Code đến khi học sinh vào được web bằng đường link. Làm lần lượt, mỗi bước khoảng 5–10 phút.

## 0. Nên dùng dịch vụ nào?

| Việc | Dùng | Vì sao |
|---|---|---|
| Lưu code | **GitHub** (miễn phí) | Vercel lấy code từ đây, mỗi lần bạn sửa code và đẩy lên, web tự cập nhật. |
| Chạy web | **Vercel** (gói Hobby, miễn phí) | Làm ra Next.js nên chạy Next.js tốt nhất, web không bị "ngủ". |
| Cơ sở dữ liệu | **Neon** (miễn phí) | Postgres miễn phí, 1 GB/dự án, tự tắt khi không dùng và bật lại trong chưa tới 1 giây. |
| Đăng nhập Google | **Google Cloud Console** (miễn phí, không bắt buộc) | Học sinh bấm "Tiếp tục với Google" thay vì nhớ mật khẩu. |
| Lưu file ghi âm, audio, ảnh | **Cloudinary** (miễn phí, không bắt buộc) | Nếu không cài, file ghi âm Speaking được lưu thẳng trong database (đủ dùng cho vài học sinh). |
| Gửi email nhắc học | **Gmail** của bạn (miễn phí, không bắt buộc) | Dùng mật khẩu ứng dụng của Google, gửi được khoảng vài trăm email mỗi ngày. |

**Render hay Vercel?** Nên dùng Vercel. Gói miễn phí của Render cho web "ngủ" sau 15 phút không ai vào, lần mở tiếp theo phải chờ khoảng 1 phút. Database miễn phí của Render cũng hết hạn sau 30 ngày. Vercel không có hai vấn đề này.

**Neon khác Supabase không?** Cả hai đều là Postgres. Supabase có thêm sẵn đăng nhập và lưu file, nhưng dự án miễn phí sẽ bị **tạm dừng nếu 1 tuần không có ai dùng** và bạn phải vào bật lại bằng tay. Neon chỉ "ngủ" 5 phút rồi tự dậy ngay khi có người vào. Web này đã tự làm phần đăng nhập nên chỉ cần database, và Neon hợp hơn.

**Có cần thêm web nào nữa không?** Không bắt buộc. Tối thiểu chỉ cần **GitHub + Vercel + Neon**. Google, Cloudinary và Gmail là tùy chọn. Tên miền riêng (ví dụ `hienglish.vn`) thì phải trả phí, nhưng không cần vì Vercel cho sẵn địa chỉ dạng `ten-web.vercel.app`.

> Lưu ý: gói Hobby của Vercel được Vercel giới thiệu cho dự án cá nhân. Với 2–3 học sinh thì dùng thoải mái, nhưng nếu sau này mở thành trung tâm thu phí nhiều người, nên đọc lại điều khoản của Vercel hoặc nâng cấp.

---

## 1. Cài phần mềm trên máy (làm 1 lần)

1. **Node.js** bản LTS: tải ở https://nodejs.org → cài như phần mềm bình thường.
2. **Git**: tải ở https://git-scm.com → cài, cứ bấm Next.
3. **VS Code**: bạn đã có.
4. Tạo tài khoản **GitHub** ở https://github.com nếu chưa có.

Kiểm tra: mở VS Code → menu **Terminal → New Terminal**, gõ:

```bash
node -v
git --version
```

Hiện ra số phiên bản là được.

## 2. Chạy thử trên máy (không cần đăng ký gì)

1. Giải nén file `hi-english.zip` ra một thư mục, ví dụ `C:\NPA\Web\hi-english` (nên tránh dấu tiếng Việt trong tên thư mục). Nếu trước đó bạn đã giải nén bản cũ, hãy xóa thư mục cũ (cả `node_modules` và `.next`) rồi dùng bản mới.
2. VS Code → **File → Open Folder** → chọn thư mục `hi-english`.
3. Mở Terminal (**Terminal → New Terminal**) và gõ lần lượt:

   ```bash
   npm install
   npm run dev
   ```

   > **Không** chạy `npm audit fix` hay `npm audit fix --force` dù npm gợi ý: lệnh này tự đổi phiên bản thư viện và làm web hỏng (lỗi `auth is not a function`). Cũng đừng cập nhật Prisma lên bản 7/8 theo khung "Update available".

   Lần đầu `npm run dev` tự tạo một database nhỏ ngay trong thư mục `.localdb` của dự án, tạo bảng, nạp dữ liệu mẫu và 3 tài khoản dùng thử. Chờ đến khi Terminal hiện dòng **"✔ Mở http://localhost:3000"**.
4. Mở trình duyệt vào **http://localhost:3000** → **Đăng nhập** bằng tài khoản dùng thử:

   | Vai trò | Email | Mật khẩu |
   |---|---|---|
   | Admin (giáo viên) | `phanhnguyen342@gmail.com` | `admin` |
   | Học sinh (có sẵn vài task và ngày thi sau 10 ngày để xem đếm ngược) | `hocsinh@hienglish.local` | `123` |
   | Người dùng thường (chỉ thấy nội dung công khai) | `user@hienglish.local` | `123` |

   Không đăng nhập cũng vào được **Từ vựng, Ngữ pháp, Luyện tập** để dùng các bài công khai (kết quả không được lưu).

   Mở thêm một cửa sổ ẩn danh (Ctrl + Shift + N) để đăng nhập cùng lúc cả 2 tài khoản: một bên làm bài như học sinh, một bên chấm bài như giáo viên.
5. Dừng web: bấm `Ctrl + C` trong Terminal (nếu hỏi *Terminate batch job (Y/N)?* thì gõ `Y`). Lần sau chỉ cần `npm run dev`, dữ liệu vẫn được giữ.

Khi chạy trên máy, email nhắc học **không gửi thật** mà được lưu lại để bạn xem trước nội dung ở **Quản trị → Email nhắc học**.

Muốn xóa sạch dữ liệu chạy thử và làm lại từ đầu: tắt web, xóa thư mục `.localdb`, rồi `npm run dev` lại.

> Thấy dòng cảnh báo vàng `package.json#prisma is deprecated` trong Terminal thì cứ bỏ qua, không ảnh hưởng gì.

## 3. Tạo database thật trên Neon

Làm bước này khi đã xem thử ổn trên máy và muốn đưa web lên mạng.

1. Vào https://neon.com → **Sign up** (đăng nhập bằng Google hoặc GitHub cho nhanh).
2. Bấm **Create project**:
   - Project name: `hi-english`
   - Postgres version: để mặc định
   - Region: chọn **AWS Asia Pacific (Singapore)** cho nhanh ở Việt Nam
3. Tạo xong, bấm nút **Connect** ở trang dự án. Bạn sẽ thấy một chuỗi bắt đầu bằng `postgresql://...`
   - Bật **Connection pooling** → copy chuỗi này, đây là **DATABASE_URL** (trong chuỗi có chữ `-pooler`).
   - Tắt **Connection pooling** → copy chuỗi này, đây là **DIRECT_URL**.
4. Tạo một chuỗi bí mật **AUTH_SECRET**: trong Terminal gõ `npx auth secret`, lệnh này ghi chuỗi vào file `.env.local`. Mở file đó và copy giá trị (hoặc tự gõ một chuỗi ngẫu nhiên dài trên 32 ký tự). Giữ lại để dán vào Vercel ở bước 5.

(Tùy chọn) Muốn chạy trên máy nhưng dùng database Neon: copy file `.env.example` thành `.env`, điền `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, rồi `npm run dev`. Khi có `.env`, web dùng Neon thay cho database chạy thử và không còn tài khoản dùng thử: bạn bấm **Đăng ký** bằng `phanhnguyen342@gmail.com` để thành admin gốc.

## 4. Đưa code lên GitHub

Nếu bạn đã tạo sẵn kho trên GitHub, làm theo file **KET-NOI-CUA-BAN.md** (bước 1). Nếu chưa có kho, cách dễ nhất là làm ngay trong VS Code:

1. Bấm biểu tượng **Source Control** ở thanh bên trái (hình 3 chấm nối nhau).
2. Bấm **Publish to GitHub** → đăng nhập GitHub nếu được hỏi.
3. Chọn **Publish to GitHub private repository** (kho riêng tư, chỉ bạn xem được).

File `.env` chứa mật khẩu database **không** bị đẩy lên vì đã được liệt kê trong `.gitignore`. Đừng xóa dòng đó.

Những lần sau khi sửa code: Source Control → gõ ghi chú vào ô Message → bấm **Commit** → bấm **Sync Changes**.

## 5. Đưa web lên Vercel

1. Vào https://vercel.com → **Sign Up** → chọn **Continue with GitHub**. Chọn gói **Hobby**.
2. Bấm **Add New… → Project** → chọn repo `hi-english` → **Import**.
3. Mở phần **Environment Variables**, thêm từng dòng (Key / Value):

   | Key | Value |
   |---|---|
   | `DATABASE_URL` | chuỗi Neon có pooling |
   | `DIRECT_URL` | chuỗi Neon không pooling |
   | `AUTH_SECRET` | chuỗi bí mật ở bước 3 |
   | `ROOT_ADMIN_EMAIL` | `phanhnguyen342@gmail.com` |
   | `CRON_SECRET` | một chuỗi ngẫu nhiên bất kỳ (để bật nhắc học tự động mỗi tối, xem bước 8) |

4. Bấm **Deploy**, chờ khoảng 2 phút. Mỗi lần build, web tự cập nhật cấu trúc bảng trong Neon (lệnh `prisma db push` đã có sẵn trong lệnh build).
5. Xong, Vercel cho bạn một địa chỉ kiểu `https://hi-english-xxxx.vercel.app`. Đổi tên cho đẹp: **Settings → Domains** → sửa thành ví dụ `hi-english.vercel.app` (nếu tên còn trống).
6. Vào web → **Đăng ký** bằng `phanhnguyen342@gmail.com` với mật khẩu bạn muốn → bạn là admin gốc.
7. **Quản trị → Cài đặt → Nạp dữ liệu mẫu** để có sẵn bài luyện, bộ từ, ngữ pháp mẫu.

Database trên mạng (Neon) và database chạy thử trên máy là hai nơi riêng: nội dung bạn thêm khi chạy thử trên máy không tự chuyển lên web.

Từ giờ mỗi lần bạn **Sync Changes** trên VS Code, Vercel tự build lại và cập nhật web sau 1–2 phút.

**Cập nhật lên bản code mới** (khi nhận file zip mới):
1. Giải nén zip, copy **toàn bộ nội dung bên trong** thư mục `hi-english` dán đè vào thư mục dự án cũ (chọn Replace). Giữ nguyên `.env`, `.localdb`, `node_modules`, `.git` của bạn (zip không chứa các thư mục này nên không bị ghi đè).
2. Mở Terminal trong VS Code ở thư mục dự án và chạy:
   ```
   npm install
   npm run dev
   ```
   Mở http://localhost:3000 kiểm tra. Lệnh này tự cập nhật bảng dữ liệu trên máy. Xong bấm `Ctrl + C` để tắt.
3. Đẩy lên GitHub:
   ```
   git add .
   git commit -m "cap nhat ban moi"
   git push
   ```
4. Vercel tự build lại trong 1–2 phút. Bảng mới trong Neon được tạo tự động khi build (không phải chạy lệnh migrate). Xem trạng thái ở Vercel → **Deployments**.

`vercel.json` đặt máy chủ Vercel ở Singapore (`sin1`), cùng chỗ với database Neon, để chuyển trang nhanh hơn. Nếu database Neon của bạn ở vùng khác, đổi `sin1` cho gần vùng đó.

## 6. (Tùy chọn) Đăng nhập bằng Google

1. Vào https://console.cloud.google.com → đăng nhập Gmail → góc trên chọn **Select a project → New Project** → đặt tên `hi-english` → **Create**.
2. Menu trái: **APIs & Services → OAuth consent screen** (giao diện mới gọi là **Google Auth Platform**) → **Get started**:
   - App name: `hi english`, User support email: email của bạn
   - Audience: **External**
   - Contact email: email của bạn → **Create**
3. Vào **Audience** → bấm **Publish app** để mọi Gmail đều đăng nhập được. (Nếu để chế độ Testing thì phải thêm từng email học sinh vào mục **Test users**.) Web chỉ xin tên, email và ảnh đại diện nên không cần Google duyệt.
4. Vào **Clients** (hoặc **Credentials → Create Credentials → OAuth client ID**):
   - Application type: **Web application**
   - **Authorized JavaScript origins**: thêm `https://TEN-WEB.vercel.app` và `http://localhost:3000`
   - **Authorized redirect URIs**: thêm
     - `https://TEN-WEB.vercel.app/api/auth/callback/google`
     - `http://localhost:3000/api/auth/callback/google`
   - Bấm **Create** → copy **Client ID** và **Client secret**.
5. Vercel → dự án → **Settings → Environment Variables** → thêm `AUTH_GOOGLE_ID` (Client ID) và `AUTH_GOOGLE_SECRET` (Client secret).
6. Vercel → **Deployments** → bấm `…` ở bản mới nhất → **Redeploy**. Trang đăng nhập sẽ có nút **Tiếp tục với Google**.

Muốn dùng Google khi chạy trên máy thì điền 2 giá trị này vào `.env` luôn.

## 7. (Tùy chọn) Cloudinary để tải file lớn hơn 4 MB

Không cài vẫn tải file lên được: audio, ảnh, PDF của đề và file học sinh nộp (ghi âm, bài viết, video ngắn) được lưu trong database, **mỗi file tối đa 4 MB**. Database miễn phí của Neon có 0,5 GB nên chỉ hợp với file nhỏ.

File lớn hơn (audio Listening dài, video Speaking): hoặc gắn link Google Drive/YouTube (chọn chia sẻ "Bất kỳ ai có đường liên kết"), hoặc cài Cloudinary (miễn phí 25 GB) để mọi nút "Tải file lên" tự chuyển sang Cloudinary:

1. Đăng ký miễn phí ở https://cloudinary.com.
2. Trang **Dashboard** → copy **Cloud name**.
3. **Settings (bánh răng) → Upload → Upload presets → Add upload preset**:
   - Signing mode: **Unsigned**
   - Folder: `hi-english`
   - Lưu lại, copy tên preset.
4. Vercel → Environment Variables → thêm `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` và `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` → **Redeploy**.

## 8. (Tùy chọn) Gửi email nhắc học bằng Gmail

Web gửi email khi: học sinh chưa học trong ngày (tự động khoảng 19h mỗi tối, kèm đếm ngược khi còn 14 ngày đến ngày thi), giáo viên giao task mới, bài Writing/Speaking được chấm. Email nhắc hằng ngày chỉ gửi cho tài khoản **Học sinh**. Học sinh tự tắt được trong **Hồ sơ**.

1. Bật **xác minh 2 bước** cho Gmail dùng để gửi (nên tạo một Gmail riêng cho web, ví dụ `hienglish.nhac@gmail.com`): https://myaccount.google.com/security
2. Tạo **mật khẩu ứng dụng**: vào https://myaccount.google.com/apppasswords → đặt tên `hi english` → **Create** → copy dãy 16 ký tự.
3. Vercel → **Settings → Environment Variables** → thêm:

   | Key | Value |
   |---|---|
   | `GMAIL_USER` | địa chỉ Gmail dùng để gửi |
   | `GMAIL_APP_PASSWORD` | dãy 16 ký tự vừa tạo (bỏ dấu cách) |
   | `CRON_SECRET` | chuỗi ngẫu nhiên bất kỳ (nếu chưa thêm ở bước 5) |

4. **Redeploy**. Vào **Quản trị → Email nhắc học** → bấm **Gửi email thử cho tôi** để kiểm tra (xem cả mục Spam).

Lịch nhắc tự động nằm trong file `vercel.json` (`0 12 * * *` là 12h giờ quốc tế, tức 19h Việt Nam). Gói miễn phí của Vercel chạy lịch này 1 lần mỗi ngày, có thể lệch trong vòng 1 tiếng.

## 9. Sử dụng hằng ngày

**Ba loại tài khoản**
- **Người dùng thường**: ai tự bấm Đăng ký đều là loại này. Dùng được mọi nội dung **Công khai**, tự đặt mục tiêu, không có lộ trình riêng.
- **Học sinh**: dùng thêm nội dung **Chỉ học sinh**, nhận task lộ trình, email nhắc học. Đổi người dùng thường thành học sinh ở **Quản trị → Tài khoản & admin** (cột Vai trò, bấm "→ Học sinh"). Tài khoản tạo trong trang quản trị là học sinh luôn.
- **Admin**: chỉ admin gốc (phanhnguyen342@gmail.com) cấp hoặc bỏ được quyền admin và xóa tài khoản. Admin khác tạo tài khoản học sinh, đặt lại mật khẩu, đổi người dùng ↔ học sinh. Mật khẩu đặt thế nào cũng được.

**Ai được dùng**: mỗi bộ từ, bài ngữ pháp, đề/bài luyện, bộ đề có ô **Ai được dùng**: *Công khai* (ai vào web cũng dùng được, kể cả chưa đăng nhập), *Chỉ học sinh* (mọi tài khoản học sinh), hoặc *Chỉ học sinh được chỉ định* (tích chọn từng học sinh; người khác không thấy trong danh sách và mở link cũng bị chặn). Khi giao task một nội dung "chỉ định" cho học sinh nào, học sinh đó được tự thêm vào danh sách. Bỏ tích **Đăng/Hiển thị** thì là bản nháp, chỉ admin thấy.

**Mục tiêu và ngày thi** (học sinh tự làm ở mục **Mục tiêu**, giáo viên sửa được ở trang chi tiết học sinh)
- Chọn band hiện tại (chưa biết thì bấm **Làm bài kiểm tra**: bài đầu vào chấm xong sẽ ước tính band, bấm "Dùng làm band hiện tại"), band mục tiêu, ngày bắt đầu, ngày thi.
- **Quy tắc lùi ngày thi**: trong một tháng, nếu số task đã quá hạn mà chưa hoàn thành **nhiều hơn 3**, ngày thi tự lùi **1 ngày**. Mỗi tháng như vậy lùi thêm 1 ngày. Muốn đổi con số 3 thì sửa `MISSED_LIMIT` trong `src/lib/goals.ts`.
- Từ **14 ngày** trước ngày thi, trang Tổng quan hiện đồng hồ đếm ngược.
- Muốn đổi bài kiểm tra đầu vào: tạo một đề bất kỳ và tích **Dùng làm bài kiểm tra đầu vào**.

**Lộ trình = task giáo viên giao** (**Quản trị → Giao bài**)
- Chọn loại task: *Bài luyện/đề*, *Bài ngữ pháp*, *Bộ từ vựng* hoặc *Việc khác* (tự mô tả, ví dụ "Nghe podcast 15 phút"), thêm ghi chú, link Drive/Docs, ngày bắt đầu, hạn. Chọn nhiều học sinh một lúc, hoặc "Tất cả học sinh".
- Học sinh **không tự tích** được. Task tự tính xong khi làm xong: bài luyện, bộ đề, ngữ pháp khi nộp bài; bộ từ khi học hết các từ trong bộ (sau ngày giao); *Việc khác* khi học sinh bấm **Nộp bài** (viết ghi chú, tải file, gắn link). Giáo viên xem bài nộp ngay dưới task, và vẫn đánh dấu tay được ở trang chi tiết học sinh (nút **Đánh dấu xong / Bỏ đánh dấu**).
- **Ghi nhớ tiến trình**: mọi bài (đề luyện, ngữ pháp, flashcard) tự lưu câu đã làm vài giây một lần. Học sinh mở lại bài sẽ được hỏi **Làm tiếp** hay **Làm lại từ đầu**. Tài khoản đã đăng nhập lưu trên máy chủ (đổi máy vẫn còn); khách chưa đăng nhập lưu trên trình duyệt. Nộp bài xong thì phần lưu tạm tự xoá.
- Tạo nhanh: vào trang chi tiết một học sinh → **Tạo lộ trình mẫu** (12 tuần, mỗi ngày 1 task theo khung luyện IELTS) rồi sửa/xóa bớt. Có nút xóa toàn bộ task riêng của học sinh đó.

**Thêm nội dung**
- **Bộ từ vựng**: tạo bộ theo chủ đề + level, rồi thêm từng từ hoặc copy cả bảng từ Excel/Google Sheets dán vào ô "Nhập hàng loạt". Thứ tự cột: từ, IPA, từ loại, nghĩa Việt, định nghĩa Anh, ví dụ, collocation, đồng/trái nghĩa, word family, link ảnh.
- **Ngữ pháp**: viết lý thuyết bằng Markdown (`## Tiêu đề`, `**đậm**`, bảng), thêm link YouTube, bài tập theo mẫu câu hỏi bên dưới. Học sinh lọc bài theo **Chủ điểm** và **Level** (lấy từ 2 ô cùng tên khi tạo bài).
  - **Thêm bài tập vào bài có sẵn** (Quản trị → Ngữ pháp, khung bên trái): chọn bài, dán câu hỏi → câu mới nối vào cuối phần bài tập, không phải nhập lại lý thuyết.
  - **Bài tập tổng hợp nhiều bài** (khung bên phải): đặt tên, tích các bài ngữ pháp muốn trộn, chọn chép câu có sẵn (có thể lấy ngẫu nhiên N câu mỗi bài) và/hoặc gõ thêm câu trộn nhiều chủ điểm → web tạo 1 đề loại **Bài tập** có nhãn "Ngữ pháp", hiện ở mục **Bài tập thêm** cuối các bài đã chọn, ở trang Ngữ pháp và trang Luyện tập.
- **Đề & bài luyện** (**Quản trị → Đề & bài luyện → + Reading/Listening/Writing/Speaking**):
  - **Loại Bài tập** (nút **+ Bài tập**): đề không thuộc 4 kỹ năng, ví dụ đề từ vựng, đề ngữ pháp, đề thi tổng hợp. Dùng mọi dạng câu chấm tự động, nhiều phần, có thể kèm đoạn văn/ảnh/audio. Điểm thang 10, không tính vào band 4 kỹ năng. Ô **Gắn vào bài ngữ pháp** để đề hiện ở cuối bài ngữ pháp đó.
  - **Nhãn**: gõ nhãn rồi Enter (hoặc bấm nhãn gợi ý: Từ vựng, Ngữ pháp, Đề thi...). Trang Luyện tập có hàng lọc **Nhãn**. Câu sai ở đề có nhãn "Từ vựng"/"Ngữ pháp" vào đúng mục đó trong Sổ lỗi sai.
  - **Loại đề**: *Luyện chung* (chấm thang 10), *IELTS* (quy đổi band 0–9, chấm Writing/Speaking theo 4 tiêu chí), hoặc *TOEIC, VSTEP, Cambridge* (thang 10).
  - **Nhiều part trong 1 đề**: bấm **Thêm passage/part/task**. Ví dụ đề Listening full 4 part, Reading 3 passage, Writing Task 1 + Task 2. Mỗi part có: tên, hướng dẫn, bài đọc/transcript/đề, **audio** và **ảnh** (dán link hoặc bấm Tải lên), **file/link đính kèm thêm** (PDF, Drive, Docs…), câu hỏi riêng. Có nút lên/xuống để sắp xếp.
  - **Đặt đáp án**: mở **Thêm câu hỏi bằng form** → chọn loại câu, nhập câu hỏi, các lựa chọn, đáp án đúng, giải thích → **Thêm vào danh sách**. Hoặc gõ thẳng theo mẫu bên dưới. Học sinh nộp bài là **tự chấm điểm** (band hoặc thang 10), sau đó hiện **bảng đáp án và giải thích ở cuối bài**, chia theo từng part.
  - **Listening**: ảnh (bản đồ, sơ đồ) hiện ngay khi làm bài; transcript chỉ hiện sau khi nộp. Có file audio thì học sinh tua được thanh audio. Chưa có audio thì máy đọc transcript: gõ hội thoại dạng `A: Hello` / `B: Hi` (hoặc `Man:`, `Woman:`, `Receptionist:`...) thì máy **không đọc tên A, B** và đổi giọng theo từng người (nam/nữ xen kẽ; `Man`/`Woman` thì đúng giọng). Học sinh tua theo từng câu và chỉnh tốc độ. Có giọng **UK và US**: chọn giọng mặc định cho từng part trong ô "Giọng máy đọc", học sinh vẫn bấm đổi UK/US khi nghe. Web ưu tiên giọng "tự nhiên" (Natural/Neural) và lên giọng ở câu hỏi, câu cảm thán cho có ngữ điệu. Giọng hay nhất trên **Edge** (có giọng Microsoft ... Online (Natural) miễn phí) rồi tới Chrome; máy chỉ có 1 giọng thì web đổi cao độ để phân biệt 2 người. Giọng AI cảm xúc như người thật cần dịch vụ trả phí, nên với đề quan trọng hãy tải file audio thật lên.
  - **Speaking Part 1 và Part 3**: mỗi câu hỏi (mỗi dòng trong ô câu hỏi) có **nút ghi âm riêng**. Tên đề có chữ "Part 1"/"Part 3" thì tự bật; hoặc tích **Ghi âm riêng từng câu hỏi** ở part đó. Giáo viên nghe từng câu và kéo tua được khi chấm.
  - **Writing/Speaking**: học sinh viết/ghi âm trực tiếp từng task, hoặc **tải file lên** (ảnh bài viết tay, Word, ghi âm, video) / **gắn link** (Drive, Docs). Bài chuyển sang **chờ giáo viên chấm**. Mỗi task có ô **bài mẫu** để học sinh xem sau khi nộp.

**Bộ đề nhiều kỹ năng** (**Quản trị → Bộ đề 4 kỹ năng**): tạo bộ đề (ví dụ "IELTS Full Test 1"), chọn Ai được dùng, rồi bấm **Tạo bài Listening / Reading / Writing / Speaking** cho các kỹ năng bạn muốn (2, 3 hay cả 4), hoặc thêm bài có sẵn. Mỗi bài lại có nhiều part như trên; dùng nút lên/xuống để sắp thứ tự. Học sinh mở bộ đề, làm lần lượt từng kỹ năng; khi đủ điểm các kỹ năng thì hiện band tổng (đủ 4 kỹ năng IELTS = band overall). Giao cả bộ đề trong **Giao bài → Bộ đề nhiều kỹ năng**: task tự tính xong khi học sinh làm hết các kỹ năng.

**Mẫu nhập câu hỏi** (mỗi câu 1 dòng, dòng bắt đầu bằng `#` là tiêu đề nhóm):

```
# Questions 1-3: TRUE / FALSE / NOT GIVEN
TFNG | The museum opened in 1990. | | FALSE | Đoạn B nói mở cửa năm 1985
MCQ | What is the writer's main purpose? | A. to compare; B. to explain; C. to criticise | B |
MATCH | Paragraph A | i. A new idea; ii. Early history; iii. Costs | ii |
GAP | The bridge was completed in ____. | | 1885/in 1885 |
```

Các loại câu: `TFNG`, `YNNG`, `MCQ`, `MULTI` (chọn 2–3 đáp án), `MATCH` (matching headings, matching features…), `GAP` (điền từ 1 câu), `CLOZE` (đoạn văn/form/bảng có nhiều chỗ trống), `REWRITE` (viết lại câu). Nhiều đáp án đúng thì ngăn cách bằng `/`.

**Dạng đề IELTS mới** (theo format đề thật trên ielts.org): trong editor có ô **Chọn mẫu dạng câu hỏi** (form, note, table, flow-chart, map, choose TWO, matching, TFNG/YNNG, headings, summary có/không có bảng từ, diagram…). Chọn mẫu là ô câu hỏi được điền sẵn, bạn chỉ sửa nội dung.

```
# Questions 1-4: Complete the form. ONE WORD AND/OR A NUMBER
CLOZE | BOOKING FORM
Name: Sarah {Bennett}
Phone: {07946 312 588}
| Day | Time |
| Tuesday | {6.30/6:30} pm |
END
MULTI | Which TWO activities does the speaker recommend? | swimming; running; dancing; cooking | B,D | Nói ở phút 2
```

- `CLOZE`: dòng đầu là tiêu đề, các dòng sau là đoạn văn; chỗ trống viết đáp án trong `{ }`, kết thúc bằng `END`. Dòng bắt đầu bằng `|` thành bảng. Có bảng từ cho sẵn thì viết sau tiêu đề: `CLOZE | Complete the summary | A. cheap; B. modern; C. slow`, khi đó đáp án trong `{ }` là chữ cái.
- `MULTI`: mỗi chữ cái đúng được 1 điểm (như đề thật, câu "choose TWO" tính 2 câu); chọn thừa số đáp án thì 0 điểm.

**Chấm bài**: **Chấm bài** → chọn bài Writing/Speaking → đọc bài, nghe ghi âm, mở file/link học sinh nộp (hiện theo từng task) → đề IELTS thì chọn điểm 4 tiêu chí (band tự tính), bài luyện chung thì cho điểm thang 10 → viết nhận xét (bấm các câu nhận xét mẫu để chèn nhanh) → **Lưu**. Học sinh thấy ngay ở mục **Kết quả**.

**Từ vựng cho học sinh**: nhóm *Học* (Danh sách, Flashcard), *Luyện* (Từ → Nghĩa, Nghĩa → Từ, Nghe & gõ không gợi ý, Điền vào câu, Phát âm), *Trò chơi* (Ghép từ, Xếp chữ, Đúng hay sai 60 giây, Lật thẻ trí nhớ). Có âm thanh hiệu ứng (nút **Âm thanh: bật/tắt**). Câu sai ở các phần Luyện và Trò chơi được lưu vào Sổ lỗi sai (khi đã đăng nhập). **Hoàn thành bộ từ** = làm hết 1 lượt mỗi dạng Luyện và Trò chơi (thanh tiến độ "Hoàn thành bộ từ: x/9 dạng", dạng đã làm có dấu ✓); bấm "Đã thuộc" ở flashcard không tính. Task giao bộ từ tự xong khi hoàn thành bộ sau ngày giao.

**Chế độ Practice và Exam (Listening)**: Practice tua audio, nghe lại thoải mái. Exam giống thi thật: chỉ có nút **Bắt đầu nghe**, audio (hoặc máy đọc) phát 1 lần, không tạm dừng, không tua, tải lại trang cũng không nghe lại được. Nộp bài xong thì được tua để xem lại.

**Cho vui**: âm thanh hiệu ứng ở phần từ vựng (đúng liên tiếp từ 3 câu hiện "Combo x3 🔥" và nhạc lên cao dần), bạn đồng hành ở trang Tổng quan (lời chào theo giờ, chuỗi ngày học, mẹo học, **Từ của ngày**; bấm vào linh vật để đổi mẹo), hiệu ứng theo mùa quanh năm: tuyết (Giáng sinh – giữa tháng 1), hoa mai/đào (Tết), hoa xuân (tháng 2–4), bong bóng (hè), lá thu (tháng 9–11); bật/tắt bằng nút ở chân trang, trang 404 dễ thương. Máy bật "giảm chuyển động" thì hiệu ứng tự tắt.

**Sổ lỗi sai**: chia theo mục Từ vựng / Ngữ pháp / Luyện tập, mỗi bài đã luyện là 1 thẻ (số lỗi chưa xử lý, ngày gần nhất). Bấm vào thẻ để xem chi tiết, **Làm lại bài** hoặc **Đã hiểu tất cả**.

**Không cần đăng nhập**: nội dung để *Công khai* thì khách vào học và làm bài ngay (từ vựng, ngữ pháp, luyện tập, bài tập), được chấm điểm; đăng nhập thì mới lưu tiến độ, sổ lỗi sai và kết quả.

**Kết quả và nhận xét** (học sinh): 4 ô tổng hợp (từ đã thuộc, ngữ pháp đã học/đã vững, số đề đã luyện, nhận xét của giáo viên) và 3 thẻ **Đề và bài luyện / Từ vựng / Ngữ pháp**; bấm từng bài để xem lại chi tiết.

**Lộ trình** (học sinh): lịch theo tháng, mỗi ngày đánh dấu 🌱 đã học, ✓ task đã xong, ○ task cần làm (đỏ = quá hạn), ✎ số bài đã luyện. Bấm 1 ngày để xem task của ngày và các bài đã làm hôm đó.

**Xem câu sai của học sinh** (giáo viên): trang chi tiết học sinh có cột **Câu sai** (bấm "x câu · xem" để mở bài làm, chỉ hiện câu sai, ghi rõ học sinh chọn gì và đáp án đúng) và mục **Sổ lỗi sai của học sinh** gom theo bài. Trang sửa từng đề có bảng **Bài làm của học sinh** (ai làm, điểm, số câu sai).

**Theo dõi**: **Dashboard lớp** hiện band trung bình từng kỹ năng, overall, % bài giao đã làm, cảnh báo học sinh bỏ học quá 3 ngày. Bấm vào tên học sinh để xem biểu đồ, ngày thi (đã tính lùi), task đã/chưa làm, dạng câu hay sai và tải báo cáo CSV (mở bằng Excel) gửi phụ huynh.

> Lưu ý: khi sửa câu hỏi của một đề đã có người làm, phần "chi tiết câu trả lời" của các lần làm cũ có thể không khớp nữa (điểm đã lưu thì giữ nguyên). Muốn sửa nhiều thì nên bấm **Nhân bản** đề rồi sửa bản mới.

## 10. Gặp lỗi thì làm gì

| Hiện tượng | Cách xử lý |
|---|---|
| Vercel build báo lỗi `DIRECT_URL` / `DATABASE_URL` | Kiểm tra đã thêm đủ 2 biến trong Vercel, không có dấu cách thừa, rồi Redeploy. |
| Đăng nhập Google báo `redirect_uri_mismatch` | Địa chỉ trong Google Console phải khớp chính xác với địa chỉ web, kể cả `https://` và không có `/` ở cuối phần origin. |
| Google báo "app chưa được xác minh / access blocked" | Vào Audience → Publish app, hoặc thêm email học sinh vào Test users. |
| `npm run dev` báo lỗi ở bước tạo database | Kiểm tra đường dẫn thư mục không có dấu cách/dấu tiếng Việt. Tắt hết cửa sổ Terminal cũ, xóa thư mục `.localdb` rồi chạy lại. |
| Báo `MissingSecret` hoặc `DATABASE_URL not found` | Bạn đang chạy `next dev` trực tiếp. Hãy dùng `npm run dev`. |
| Email thử không tới | Kiểm tra mục Spam; xem cột Trạng thái ở Quản trị → Email nhắc học, bấm vào dòng lỗi để xem lý do (thường do sai mật khẩu ứng dụng). |
| Lần đầu mở web hơi chậm | Neon đang "thức dậy" sau 5 phút nghỉ, bình thường. |
| Tải file báo "quá 4 MB" | Gắn link Google Drive/YouTube thay vì tải lên, hoặc cài Cloudinary (mục 7). |
| Học sinh báo "Nội dung này chỉ dành cho học sinh" | Tài khoản đó đang là người dùng thường: vào Tài khoản & admin → "→ Học sinh". |
| Ghi âm không được | Dùng Chrome hoặc Edge, cho phép quyền micro. Transcript tự động chỉ có trên Chrome/Edge. |
| Quên mật khẩu admin | Đăng nhập Google bằng đúng email admin (nếu đã cài Google), hoặc vào Neon → **Tables** → bảng `User` → xóa ô `passwordHash` của bạn rồi Đăng ký lại bằng email đó. |

## 11. Những gì chưa có (có thể làm sau)

- AI chấm sơ bộ Writing/Speaking, giọng đọc AI tự nhiên (cần API trả phí).
- Tự lấy lại mật khẩu qua email (hiện giáo viên đặt lại mật khẩu giúp học sinh trong trang quản trị).
- Tài khoản phụ huynh, chia nhiều lớp.
- Thang điểm riêng của TOEIC/VSTEP (hiện các đề này chấm thang 10, chỉ IELTS có quy đổi band).
