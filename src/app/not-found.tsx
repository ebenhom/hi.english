import Link from "next/link";
import Image from "next/image";
export default function NotFound() {
  return (
    <div className="card mx-auto max-w-md text-center">
      <Image src="/logo.png" alt="" width={88} height={88} className="fx-bounce mx-auto rounded-2xl shadow" />
      <h1 className="h1 mt-4">Oops! Lạc đường rồi 🙈</h1>
      <p className="muted mt-1">Trang này không có. Mình quay về học tiếp nhé.</p>
      <p className="mt-2 text-sm italic text-denim">lost /lɒst/ (adj): lạc đường</p>
      <Link href="/" className="btn mt-4">Về trang chủ</Link>
    </div>
  );
}
