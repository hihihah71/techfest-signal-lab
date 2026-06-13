type SignalTone = 'select' | 'deselect' | 'tick' | 'capture'

let audioContext: AudioContext | null = null

export function playSignalTone(tone: SignalTone) {
  const AudioContextClass = window.AudioContext
  if (!AudioContextClass) return

  audioContext ??= new AudioContextClass()
  const context = audioContext
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  const now = context.currentTime
  const settings = {
    select: { start: 520, end: 760, duration: .08, volume: .035, wave: 'square' as OscillatorType },
    deselect: { start: 430, end: 280, duration: .07, volume: .025, wave: 'sine' as OscillatorType },
    tick: { start: 720, end: 620, duration: .055, volume: .028, wave: 'square' as OscillatorType },
    capture: { start: 880, end: 1240, duration: .16, volume: .045, wave: 'sine' as OscillatorType },
  }[tone]

  oscillator.type = settings.wave
  oscillator.frequency.setValueAtTime(settings.start, now)
  oscillator.frequency.exponentialRampToValueAtTime(settings.end, now + settings.duration)
  gain.gain.setValueAtTime(.0001, now)
  gain.gain.exponentialRampToValueAtTime(settings.volume, now + .012)
  gain.gain.exponentialRampToValueAtTime(.0001, now + settings.duration)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start(now)
  oscillator.stop(now + settings.duration + .02)
}
