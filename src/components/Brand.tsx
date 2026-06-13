import { Sparkle } from '@phosphor-icons/react'

export function Brand({ eventName }: { eventName: string }) {
  return (
    <div className="brand" aria-label={eventName}>
      <span className="brand-mark"><Sparkle weight="fill" /></span>
      <span>TECH<span>FEST</span></span>
      <small>SIGNAL LAB</small>
    </div>
  )
}
