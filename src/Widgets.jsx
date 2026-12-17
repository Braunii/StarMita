import { useEffect, useState } from 'react'
import { greet } from './greetings'

function useNow(intervalMs) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

export default function Widgets({ settings }) {
  const { showClock, showDate, showGreeting, seconds, hour12, name, greetingLangs } = settings
  const [seed] = useState(Math.random)
  const now = useNow(seconds && showClock ? 1000 : 10000)
  if (!showClock && !showDate && !showGreeting) return null

  const time = now.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: seconds ? '2-digit' : undefined,
    hour12,
  })
  const date = now.toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  const who = name.trim()

  return (
    <div className="widgets">
      {showGreeting && (
        <div className="greeting">{greet(now.getHours(), who, greetingLangs, seed)}</div>
      )}
      {showClock && <div className="clock">{time}</div>}
      {showDate && <div className="date">{date}</div>}
    </div>
  )
}
