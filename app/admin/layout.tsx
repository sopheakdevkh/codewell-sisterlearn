export default function AdminRouteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="fixed inset-0 overflow-hidden bg-[#f4f6f8]">
      {children}
    </div>
  );
}
