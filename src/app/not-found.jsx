import Link from 'next/link';

export default function NotFound() {
  return <main className="container empty error-page">
    <h1>Page not found</h1>
    <p>The requested page is unavailable.</p>
    <Link className="btn btn-primary" href="/">Back to homepage</Link>
  </main>;
}
