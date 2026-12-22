export default function NotFound() {
  return (
    <main className="theme-paper flex min-h-svh flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
      <p className="heading-3 tabular-nums text-muted-foreground">404</p>
      <h1 className="heading-5">Page not found · الصفحة غير موجودة</h1>
      <p className="body-3 max-w-[48ch] text-body">
        The page you opened does not exist. · الصفحة التي فتحتها غير موجودة.
      </p>
      <div className="flex gap-3">
        <a href="/" className="button-md rounded-control bg-primary px-3 py-2 text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">Home</a>
        <a href="/ar" className="button-md rounded-control border px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">الرئيسية</a>
      </div>
    </main>
  );
}
