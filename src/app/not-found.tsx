import Link from "next/link";
export default function NotFound() {
  return <div className="card mx-auto max-w-md text-center"><h1 className="h1">Không tìm thấy trang</h1><Link href="/" className="btn mt-4">Về trang chủ</Link></div>;
}
