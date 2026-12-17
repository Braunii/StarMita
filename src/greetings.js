// Greetings by language and time of day: [morning, afternoon, evening, night]
export const GREETINGS = {
  en: { name: 'English', words: ['Good morning', 'Good afternoon', 'Good evening', 'Good night'] },
  pl: { name: 'Polski', words: ['Dzień dobry', 'Dzień dobry', 'Dobry wieczór', 'Dobranoc'] },
  es: { name: 'Español', words: ['Buenos días', 'Buenas tardes', 'Buenas noches', 'Buenas noches'] },
  fr: { name: 'Français', words: ['Bonjour', 'Bonjour', 'Bonsoir', 'Bonne nuit'] },
  de: { name: 'Deutsch', words: ['Guten Morgen', 'Guten Tag', 'Guten Abend', 'Gute Nacht'] },
  it: { name: 'Italiano', words: ['Buongiorno', 'Buon pomeriggio', 'Buonasera', 'Buonanotte'] },
  pt: { name: 'Português', words: ['Bom dia', 'Boa tarde', 'Boa noite', 'Boa noite'] },
  ru: { name: 'Русский', words: ['Доброе утро', 'Добрый день', 'Добрый вечер', 'Доброй ночи'] },
  ja: {
    name: '日本語',
    words: ['おはようございます', 'こんにちは', 'こんばんは', 'こんばんは'],
    sep: '、',
  },
  ko: { name: '한국어', words: ['좋은 아침이에요', '안녕하세요', '좋은 저녁이에요', '안녕하세요'] },
}

export const LANG_IDS = Object.keys(GREETINGS)

export function periodIndex(hour) {
  if (hour < 5) return 3
  if (hour < 12) return 0
  if (hour < 18) return 1
  return 2
}

// `seed` is a number in [0, 1) picked once per page load, so the language stays
// the same while the page is open but changes on the next visit.
export function greet(hour, name, enabled, seed) {
  const langs = LANG_IDS.filter((id) => enabled.includes(id))
  const { words, sep = ', ' } = GREETINGS[langs.length ? langs[Math.floor(seed * langs.length)] : 'en']
  const text = words[periodIndex(hour)]
  return name ? `${text}${sep}${name}` : text
}
