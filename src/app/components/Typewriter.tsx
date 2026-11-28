import { useEffect, useRef, useState } from 'react'

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export interface TypewriterProps {
  text: string
  instant?: boolean
  speedMs?: number
  onDone?: () => void
}

export function Typewriter({ text, instant = false, speedMs = 30, onDone }: TypewriterProps) {
  const skip = instant || prefersReducedMotion()
  const [count, setCount] = useState(skip ? text.length : 0)
  const prevText = useRef(text)
  const doneRef = useRef(false)

  useEffect(() => {
    if (!text.startsWith(prevText.current)) setCount(skip ? text.length : 0)
    prevText.current = text
  }, [text, skip])

  useEffect(() => {
    if (skip) {
      setCount(text.length)
      return
    }
    if (count >= text.length) return
    const timer = setTimeout(() => setCount((c) => Math.min(c + 1, text.length)), speedMs)
    return () => clearTimeout(timer)
  }, [count, text, skip, speedMs])

  useEffect(() => {
    if (count < text.length) {
      doneRef.current = false
      return
    }
    if (text.length > 0 && !doneRef.current) {
      doneRef.current = true
      onDone?.()
    }
  }, [count, text, onDone])

  return (
    <span onClick={() => setCount(text.length)}>
      {skip ? text : text.slice(0, count)}
      {!skip && count < text.length && <span className="typing-cursor">▍</span>}
    </span>
  )
}