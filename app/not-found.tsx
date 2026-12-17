import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="flex min-h-svh flex-col justify-end bg-ink px-gutter pb-10 pt-32 text-bone">
      <p className="meta text-ink-muted">Error 404 — this story hasn&apos;t been written yet</p>
      <h1 className="display mt-4 text-[clamp(6rem,30vw,30rem)]">
        Lost<span className="text-primary">.</span>
      </h1>
      <Link href="/" className="meta mt-8 inline-flex w-fit items-center gap-3 rounded-full bg-primary px-6 py-4 text-primary-foreground">
        Back to the start <span aria-hidden="true">→</span>
      </Link>
    </section>
  )
}
