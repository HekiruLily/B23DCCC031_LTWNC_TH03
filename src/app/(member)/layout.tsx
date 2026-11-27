export default function MemberLayout({ children }: LayoutProps<"/">) {
  return (
    <section>
      <p>Khu vực thành viên</p>
      {children}
    </section>
  );
}
