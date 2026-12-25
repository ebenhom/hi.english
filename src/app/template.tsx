// template.tsx được tạo lại mỗi lần chuyển trang → hiệu ứng hiện dần nhẹ nhàng
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
