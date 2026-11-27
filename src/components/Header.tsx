import Link from "next/link";

export default function Header() {
  return (
    <header className="site-header">
      <nav aria-label="Điều hướng chính" className="site-nav">
        <Link href="/">Trang chủ</Link>
        <Link href="/posts">Tin đăng</Link>
      </nav>
    </header>
  );
}
