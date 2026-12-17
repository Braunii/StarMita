import { useCallback, useEffect, useState } from 'react'
import Settings from './Settings'
import Widgets from './Widgets'
import { DEFAULTS, ENGINES, useSettings } from './useSettings'
import { deleteImage, loadImage, saveImage } from './imageStore'

// Optional local wallpaper (gitignored): used if src/assets/wallpaper.jpeg exists, otherwise the gradient.
const localWallpaper = Object.values(
  import.meta.glob('./assets/wallpaper.jpeg', { eager: true, query: '?url', import: 'default' }),
)[0]

const GRADIENT =
  'radial-gradient(circle at 18% 12%, #ffc2e0 0%, transparent 50%), ' +
  'radial-gradient(circle at 85% 90%, #8a5cff 0%, transparent 55%), ' +
  'linear-gradient(135deg, #ff7eb6 0%, #d45bc4 55%, #8f4fd6 100%)'

function searchUrl(settings, query) {
  let template = ENGINES[settings.engine]?.url
  if (settings.engine === 'custom') {
    template = settings.customUrl.trim()
    if (!/^https?:\/\//i.test(template)) return null
    if (!template.includes('%s')) template += '%s'
  }
  return (template || ENGINES.startpage.url).replaceAll(
    '%s',
    () => encodeURIComponent(query),
  )
}

export default function App() {
  const [settings, update] = useSettings()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [uploaded, setUploaded] = useState(null)

  useEffect(() => {
    loadImage()
      .then((blob) => blob && setUploaded(blob))
      .catch(console.error)
  }, [])

  const [uploadedUrl, setUploadedUrl] = useState(null)
  useEffect(() => {
    if (!uploaded) return setUploadedUrl(null)
    const url = URL.createObjectURL(uploaded)
    setUploadedUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [uploaded])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Text-selection highlight, with black or white text chosen for contrast.
  useEffect(() => {
    const hex = /^#[0-9a-f]{6}$/i.test(settings.selectionColor) ? settings.selectionColor : DEFAULTS.selectionColor
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
    const dark = 0.299 * r + 0.587 * g + 0.114 * b > 160
    const root = document.documentElement.style
    root.setProperty('--selection-bg', hex)
    root.setProperty('--selection-fg', dark ? '#000' : '#fff')
  }, [settings.selectionColor])

  // Don't keep a stale query around when coming back via the back button.
  useEffect(() => {
    const onShow = (e) => e.persisted && setQuery('')
    window.addEventListener('pageshow', onShow)
    return () => window.removeEventListener('pageshow', onShow)
  }, [])

  const upload = useCallback(
    async (file) => {
      setUploaded(file)
      update({ wallpaper: 'upload' })
      await saveImage(file)
    },
    [update],
  )

  const reset = useCallback(() => {
    update(DEFAULTS)
    setUploaded(null)
    deleteImage().catch(console.error)
  }, [update])

  function search(e) {
    e.preventDefault()
    if (!query.trim()) return
    const url = searchUrl(settings, query.trim())
    if (!url) return setOpen(true)
    if (settings.newTab) {
      window.open(url, '_blank', 'noopener')
      setQuery('')
    } else {
      window.location.assign(url)
    }
  }

  let image = localWallpaper
  if (settings.wallpaper === 'upload' && uploadedUrl) image = uploadedUrl
  if (settings.wallpaper === 'url' && settings.imageUrl) image = settings.imageUrl

  const filter = [
    `blur(${settings.blur}px)`,
    `brightness(${settings.brightness}%)`,
    `contrast(${settings.contrast}%)`,
    `saturate(${settings.saturate}%)`,
    `hue-rotate(${settings.hue}deg)`,
    `grayscale(${settings.grayscale}%)`,
  ].join(' ')

  return (
    <>
      <div
        className="background"
        style={{
          backgroundImage: image ? `url(${JSON.stringify(image)})` : GRADIENT,
          filter,
          // overscan so blurred edges don't fade out
          inset: -settings.blur * 2,
        }}
      />
      <div
        className="overlay"
        style={{
          backgroundColor: settings.overlayColor,
          opacity: settings.overlayOpacity / 100,
        }}
      />

      <main>
        <div className="search">
          <Widgets settings={settings} />
          <form
            className="bar"
            onSubmit={search}
            style={{ '--bar-opacity': settings.barOpacity / 100 }}
          >
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={settings.placeholder}
              aria-label="Search"
              autoFocus
            />
            <button type="submit" aria-label="Search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
                <circle cx="10" cy="10" r="6.5" />
                <path d="M15 15l5.5 5.5M7 10h6" />
              </svg>
            </button>
          </form>
          <div className="engine">{ENGINES[settings.engine]?.name}</div>
        </div>
      </main>

      <button
        className="gear"
        onClick={() => setOpen((o) => !o)}
        aria-label="Settings"
        aria-expanded={open}
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65a.5.5 0 0 0 .12-.64l-2-3.46a.5.5 0 0 0-.61-.22l-2.49 1a7.3 7.3 0 0 0-1.69-.98l-.38-2.65A.49.49 0 0 0 14 2h-4a.49.49 0 0 0-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1a.49.49 0 0 0-.61.22l-2 3.46a.49.49 0 0 0 .12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65a.5.5 0 0 0-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.23.09.49 0 .61-.22l2-3.46a.5.5 0 0 0-.12-.64zM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" />
        </svg>
      </button>

      {open && <div className="backdrop" onClick={() => setOpen(false)} />}
      <Settings
        open={open}
        onClose={() => setOpen(false)}
        settings={settings}
        update={update}
        onUpload={upload}
        onReset={reset}
        hasUpload={!!uploaded}
      />
    </>
  )
}
