import { useCallback, useEffect, useState } from 'react'
import { LANG_IDS } from './greetings'

const KEY = 'starmita:settings'

export const ENGINES = {
  startpage: { name: 'Startpage', url: 'https://www.startpage.com/do/search?q=%s' },
  google: { name: 'Google', url: 'https://www.google.com/search?q=%s' },
  duckduckgo: { name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=%s' },
  bing: { name: 'Bing', url: 'https://www.bing.com/search?q=%s' },
  brave: { name: 'Brave', url: 'https://search.brave.com/search?q=%s' },
  custom: { name: 'Custom', url: '' },
}

export const DEFAULTS = {
  wallpaper: 'default', // 'default' | 'upload' | 'url'
  imageUrl: '',
  blur: 0,
  brightness: 100,
  contrast: 100,
  saturate: 100,
  hue: 0,
  grayscale: 0,
  overlayColor: '#000000',
  overlayOpacity: 0,
  barOpacity: 30,
  selectionColor: '#e46bb5',
  engine: 'startpage',
  customUrl: '',
  placeholder: 'Search...',
  showClock: true,
  showDate: true,
  showGreeting: true,
  greetingLangs: LANG_IDS,
  hour12: false,
  seconds: false,
  name: '',
  newTab: false,
}

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return { ...DEFAULTS, ...saved }
  } catch {
    return DEFAULTS
  }
}

export function useSettings() {
  const [settings, setSettings] = useState(read)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings))
    } catch {
      // storage unavailable: settings just won't persist
    }
  }, [settings])

  const update = useCallback(
    (patch) => setSettings((s) => ({ ...s, ...patch })),
    [],
  )

  return [settings, update]
}
