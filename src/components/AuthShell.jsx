export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <p className="mb-1 text-sm font-bold text-brand">Route Posts</p>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mb-6 text-sm text-muted">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}
