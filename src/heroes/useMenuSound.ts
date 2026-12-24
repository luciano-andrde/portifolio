import { useRef, useState } from 'react'

/** Optional menu blips, off until the visitor turns them on. */
export function useMenuSound() {
  const [enabled, setEnabled] = useState(false)
  const audio = useRef<AudioContext | null>(null)

  function play(frequency: number) {
    const context = audio.current
    if (!context) return
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'square'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(.035, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(.0001, context.currentTime + .07)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + .08)
  }

  function toggle() {
    if (!enabled) {
      audio.current ??= new AudioContext()
      play(880)
    }
    setEnabled(!enabled)
  }

  return { enabled, toggle, blip: () => { if (enabled) play(620) } }
}
