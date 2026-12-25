import Link from "next/link";
import Image from "next/image";
import { BookOpen, PenLine, Headphones, LineChart, MessageSquareText, CalendarCheck, Gamepad2, Mic } from "lucide-react";

const features = [
  [BookOpen, "Từ vựng theo chủ đề", "Flashcard, trắc nghiệm, nghe và gõ lại, xếp chữ, lật thẻ trí nhớ, đúng hay sai 60 giây. Hệ thống tự nhắc ôn từ sắp quên."],
  [PenLine, "Ngữ pháp", "Lý thuyết ngắn gọn, ví dụ dễ hiểu, lỗi hay gặp và bài tập chấm điểm ngay."],
  [Headphones, "Luyện 4 kỹ năng", "Nghe, nói, đọc, viết với bài luyện ngắn hằng ngày và đề luyện thi chứng chỉ như IELTS."],
  [Mic, "Luyện nói và phát âm", "Ghi âm ngay trên web, nghe lại giọng mình và so với giọng đọc mẫu."],
  [MessageSquareText, "Giáo viên nhận xét", "Bài viết và bài nói được giáo viên chấm, sửa lỗi và góp ý cụ thể."],
  [LineChart, "Thấy rõ tiến bộ", "Điểm từng kỹ năng, biểu đồ theo thời gian, chuỗi ngày học liên tục."],
  [CalendarCheck, "Lộ trình rõ ràng", "Mỗi ngày biết mình cần học gì; làm xong bài là nhiệm vụ tự hoàn thành."],
  [Gamepad2, "Học mà chơi", "Điểm kinh nghiệm và bảng xếp hạng để cùng bạn bè giữ động lực."],
] as const;

export default function Home() {
  return (
    <div className="space-y-12">
      <section className="grid items-center gap-8 overflow-hidden rounded-3xl bg-gradient-to-br from-midnight via-denim to-ocean p-8 text-white md:grid-cols-[1fr_280px] md:p-14">
        <div>
          <p className="mb-3 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">Learn English every day</p>
          <h1 className="text-4xl font-bold leading-tight md:text-6xl">hi english!</h1>
          <p className="mt-4 max-w-xl text-lg text-powder">Learn new words, practise grammar, listen, speak, read and write. A little every day, and see how much you grow.</p>
          <p className="mt-2 max-w-xl text-sm text-powder/90">Học tiếng Anh mỗi ngày một chút: từ vựng, ngữ pháp, nghe, nói, đọc, viết. Thấy rõ mình tiến bộ từng ngày.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/register" className="rounded-lg bg-white px-5 py-2.5 font-semibold text-midnight hover:bg-powder">Let&apos;s start</Link>
            <Link href="/login" className="rounded-lg border border-white/60 px-5 py-2.5 font-semibold hover:bg-white/10">Đăng nhập</Link>
          </div>
          <p className="mt-4 text-sm text-powder">Học thử ngay, không cần tài khoản: <Link href="/vocab" className="font-semibold text-white underline-offset-2 hover:underline">Từ vựng</Link> · <Link href="/grammar" className="font-semibold text-white underline-offset-2 hover:underline">Ngữ pháp</Link> · <Link href="/practice" className="font-semibold text-white underline-offset-2 hover:underline">Luyện tập</Link></p>
        </div>
        <Image src="/logo.png" alt="hi english!" width={280} height={280} className="fx-float mx-auto rounded-3xl shadow-xl" priority />
      </section>

      <section>
        <h2 className="mb-1 text-center text-2xl font-bold">Ở hi english! có gì?</h2>
        <p className="mb-6 text-center text-denim">Mọi thứ để luyện tiếng Anh, gói gọn trong một nơi thân thiện.</p>
        <div className="fx-rise grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(([Icon, title, desc]) => (
            <div key={title} className="card card-hover">
              <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl bg-powder text-denim"><Icon size={22} strokeWidth={2} /></div>
              <h3 className="font-bold">{title}</h3>
              <p className="mt-1 text-sm text-denim">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card-soft text-center">
        <h2 className="text-xl font-bold">Sẵn sàng nói &quot;hi&quot; với tiếng Anh chưa?</h2>
        <p className="mt-1 text-denim">Tạo tài khoản miễn phí để lưu lại toàn bộ quá trình luyện tập.</p>
        <Link href="/register" className="btn mt-4">Tạo tài khoản</Link>
      </section>
    </div>
  );
}
