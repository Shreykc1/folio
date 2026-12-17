'use client'

import { useSyncExternalStore } from 'react'

const fmt = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'Asia/Kolkata',
})

function subscribe(cb: () => void) {
  const id = window.setInterval(cb, 15_000)
  return () => window.clearInterval(id)
}

export function LocalTime({ className }: { className?: string }) {
  const time = useSyncExternalStore(
    subscribe,
    () => fmt.format(new Date()),
    () => '--:--',
  )
  return (
    <span className={className}>
      <time suppressHydrationWarning>{time}</time> IST
    </span>
  )
}
