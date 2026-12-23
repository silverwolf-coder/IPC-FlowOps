
import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <section className="py-12 text-center">
      <p className="text-sm font-semibold tracking-widest text-ipc-gold">
        IPC SYSTEM NOTICE
      </p>

      <h1 className="mt-5 text-6xl font-bold text-ipc-rose">
        404
      </h1>

      <h2 className="mt-4 text-2xl font-semibold">
        Page Not Found
      </h2>

      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ipc-muted">
        The requested IPC module could not be found.
        Please return to the Operations Overview.
      </p>

      <Link
        to="/"
        className="mt-8 inline-flex rounded-lg bg-ipc-accent px-6 py-3 text-sm font-semibold text-white transition hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ipc-rose"
      >
        Return to Overview
      </Link>
    </section>
  )
}
