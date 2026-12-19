import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-4 text-center">
      <p className="text-6xl font-bold text-brand">404</p>
      <p className="text-muted">We couldn't find that page.</p>
      <Link to="/" className="btn">Back to home</Link>
    </div>
  );
}
