import { useEffect, useState } from 'react'

function useNow(intervalMs) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

function greeting(hour) {
  if (hour < 5) return 'Good night'
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function Widgets({ settings }) {
  const { showClock, showDate, showGreeting, seconds, hour12, name } = settings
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
        <div className="greeting">
          {greeting(now.getHours())}
          {who && `, ${who}`}
        </div>
      )}
      {showClock && <div className="clock">{time}</div>}
      {showDate && <div className="date">{date}</div>}
    </div>
  )
}
