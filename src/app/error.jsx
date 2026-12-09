"use client";
import Link from 'next/link';

export default function ErrorPage({ reset }) {
  return <main className="container empty error-page">
    <h1>Something went wrong</h1>
    <p>This service is temporarily unavailable. Please try again later.</p>
    <button className="btn btn-primary" onClick={reset}>Try again</button>
    <Link href="/">Back to homepage</Link>
  </main>;
}
