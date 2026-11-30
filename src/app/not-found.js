import Link from "next/link";
import { ArrowLeft, MessageCircle } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-6">
      <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-white">
        <MessageCircle size={24} />
      </div>

      <div className="text-center">
        <p className="text-sm font-semibold tracking-widest text-orange-500">
          ERROR 404
        </p>

        <h1 className="mt-4 text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl">
          Page not found.
        </h1>

        <p className="mx-auto mt-5 max-w-md text-base leading-7 text-gray-500">
          Sorry, we couldn&apos;t find the page you&apos;re looking for. It may
          have been moved or the link might be incorrect.
        </p>

        <Link
          href="/"
          className="mt-9 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-100 transition hover:bg-orange-600"
        >
          <ArrowLeft size={17} />
          Back to home
        </Link>
      </div>

      <footer className="absolute bottom-7 text-xs text-gray-400">
        © 2026 ScaleChat. All rights reserved.
      </footer>
    </main>
  );
}
