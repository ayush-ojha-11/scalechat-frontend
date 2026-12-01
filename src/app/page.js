import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { GuestRoute } from "@/features/auth/components/guest-route";

export default function HomePage() {
  return (
    <GuestRoute>
      <main className="relative flex min-h-screen flex-col overflow-hidden bg-white">
        {/* Navbar */}
        <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-7">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-white">
              <MessageCircle size={19} />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900">
              Scale<span className="text-orange-500">Chat</span>
            </span>
          </Link>

          <Link
            href="/login"
            className="text-sm font-medium text-gray-600 transition hover:text-orange-500"
          >
            Already have an account?{" "}
            <span className="font-semibold text-gray-900">Log in</span>
          </Link>
        </header>

        {/* Hero */}
        <section className="relative flex flex-1 items-center justify-center px-6 py-20">
          {/* Subtle background accent */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-125 w-125 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-50/80 blur-3xl" />

          <div className="relative mx-auto max-w-3xl text-center">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-4 py-2 text-xs font-semibold text-orange-600">
              <span className="h-2 w-2 rounded-full bg-orange-500" />
              Simple. Fast. Connected.
            </div>

            <h1 className="text-5xl font-bold leading-[1.12] tracking-tight text-gray-950 sm:text-6xl md:text-7xl">
              Conversations
              <br />
              <span className="text-orange-500">made simple.</span>
            </h1>

            <p className="mx-auto mt-7 max-w-lg text-base leading-8 text-gray-500 sm:text-lg">
              Connect with people, share your thoughts, and stay in touch.
              Everything you need for meaningful conversations, all in one
              place.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/register"
                className="group inline-flex w-full items-center justify-center gap-3 rounded-xl bg-orange-500 px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-0.5 hover:bg-orange-600 hover:shadow-xl sm:w-auto"
              >
                Get started for free
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>

            <p className="mt-5 text-xs text-gray-400">
              Free to get started. No complexity, just conversations.
            </p>
          </div>
        </section>

        {/* Footer */}
        <footer className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 border-t border-gray-100 px-6 py-6 sm:flex-row">
          <p className="text-xs text-gray-400">
            © 2026 Finest Platforms. All rights reserved.
          </p>

          <p className="text-xs text-gray-400">
            Made for better conversations.
          </p>
        </footer>
      </main>
    </GuestRoute>
  );
}
