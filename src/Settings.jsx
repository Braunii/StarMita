import { useRef, useState } from 'react'
import { ENGINES } from './useSettings'
import { GREETINGS, LANG_IDS } from './greetings'

const FILTERS = [
  ['blur', 'Blur', 0, 30, 'px'],
  ['brightness', 'Brightness', 0, 200, '%'],
  ['contrast', 'Contrast', 0, 200, '%'],
  ['saturate', 'Saturation', 0, 300, '%'],
  ['hue', 'Hue', 0, 360, '°'],
  ['grayscale', 'Grayscale', 0, 100, '%'],
]

function Slider({ label, value, min = 0, max = 100, unit, onChange }) {
  return (
    <label className="field">
      <span className="field-head">
        {label}
        <output>
          {value}
          {unit}
        </output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  )
}

export default function Settings({
  open,
  onClose,
  settings,
  update,
  onUpload,
  onReset,
  hasUpload,
}) {
  const fileInput = useRef(null)
  const [url, setUrl] = useState(settings.imageUrl)
  const [error, setError] = useState('')

  async function pickFile(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setError('')
    if (!file.type.startsWith('image/')) return setError('That file is not an image.')
    try {
      await onUpload(file)
    } catch {
      setError("Couldn't save the image in this browser. It will be gone after a reload.")
    }
  }

  function applyUrl(e) {
    e.preventDefault()
    const value = url.trim()
    if (!value) return
    setError('')
    const img = new Image()
    img.onload = () => update({ wallpaper: 'url', imageUrl: value })
    img.onerror = () => setError("Couldn't load an image from that URL.")
    img.src = value
  }

  return (
    <aside className={`settings${open ? ' open' : ''}`} inert={!open}>
      <header>
        <h2>Settings</h2>
        <button className="close" onClick={onClose} aria-label="Close settings">
          ×
        </button>
      </header>

      <section>
        <h3>Wallpaper</h3>
        <input ref={fileInput} type="file" accept="image/*" hidden onChange={pickFile} />
        <button onClick={() => fileInput.current.click()}>Upload image</button>
        {hasUpload && settings.wallpaper !== 'upload' && (
          <button onClick={() => update({ wallpaper: 'upload' })}>Use uploaded image</button>
        )}
        <form className="row" onSubmit={applyUrl}>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://… image URL"
            aria-label="Image URL"
          />
          <button type="submit">Set</button>
        </form>
        {error && <p className="error">{error}</p>}
        <button
          disabled={settings.wallpaper === 'default'}
          onClick={() => update({ wallpaper: 'default' })}
        >
          Use default
        </button>
      </section>

      <section>
        <h3>Filters</h3>
        {FILTERS.map(([key, label, min, max, unit]) => (
          <Slider
            key={key}
            label={label}
            min={min}
            max={max}
            unit={unit}
            value={settings[key]}
            onChange={(v) => update({ [key]: v })}
          />
        ))}
      </section>

      <section>
        <h3>Overlay</h3>
        <label className="field inline">
          Color
          <input
            type="color"
            value={settings.overlayColor}
            onChange={(e) => update({ overlayColor: e.target.value })}
          />
        </label>
        <Slider
          label="Opacity"
          unit="%"
          value={settings.overlayOpacity}
          onChange={(v) => update({ overlayOpacity: v })}
        />
      </section>

      <section>
        <h3>Widgets</h3>
        <label className="field inline">
          Greeting
          <input
            type="checkbox"
            checked={settings.showGreeting}
            onChange={(e) => update({ showGreeting: e.target.checked })}
          />
        </label>
        {settings.showGreeting && (
          <div className="field">
            Greeting languages (picked at random)
            <div className="langs">
              {LANG_IDS.map((id) => {
                const on = settings.greetingLangs.includes(id)
                return (
                  <label key={id} className="lang">
                    <input
                      type="checkbox"
                      checked={on}
                      disabled={on && settings.greetingLangs.length === 1}
                      onChange={() =>
                        update({
                          greetingLangs: on
                            ? settings.greetingLangs.filter((l) => l !== id)
                            : [...settings.greetingLangs, id],
                        })
                      }
                    />
                    {GREETINGS[id].name}
                  </label>
                )
              })}
            </div>
          </div>
        )}
        {settings.showGreeting && (
          <label className="field">
            Your name
            <input
              type="text"
              value={settings.name}
              onChange={(e) => update({ name: e.target.value })}
              placeholder="optional"
            />
          </label>
        )}
        <label className="field inline">
          Clock
          <input
            type="checkbox"
            checked={settings.showClock}
            onChange={(e) => update({ showClock: e.target.checked })}
          />
        </label>
        {settings.showClock && (
          <>
            <label className="field inline">
              12-hour format
              <input
                type="checkbox"
                checked={settings.hour12}
                onChange={(e) => update({ hour12: e.target.checked })}
              />
            </label>
            <label className="field inline">
              Show seconds
              <input
                type="checkbox"
                checked={settings.seconds}
                onChange={(e) => update({ seconds: e.target.checked })}
              />
            </label>
          </>
        )}
        <label className="field inline">
          Date
          <input
            type="checkbox"
            checked={settings.showDate}
            onChange={(e) => update({ showDate: e.target.checked })}
          />
        </label>
      </section>

      <section>
        <h3>Search</h3>
        <label className="field inline">
          Text selection color
          <input
            type="color"
            value={settings.selectionColor}
            onChange={(e) => update({ selectionColor: e.target.value })}
          />
        </label>
        <label className="field">
          Search engine
          <select value={settings.engine} onChange={(e) => update({ engine: e.target.value })}>
            {Object.entries(ENGINES).map(([key, { name }]) => (
              <option key={key} value={key}>
                {name}
              </option>
            ))}
          </select>
        </label>
        {settings.engine === 'custom' && (
          <label className="field">
            URL (%s is replaced with the query)
            <input
              type="text"
              value={settings.customUrl}
              onChange={(e) => update({ customUrl: e.target.value })}
              placeholder="https://example.com/search?q=%s"
            />
          </label>
        )}
        <label className="field">
          Placeholder
          <input
            type="text"
            value={settings.placeholder}
            onChange={(e) => update({ placeholder: e.target.value })}
          />
        </label>
        <Slider
          label="Search bar opacity"
          unit="%"
          value={settings.barOpacity}
          onChange={(v) => update({ barOpacity: v })}
        />
        <label className="field inline">
          Open results in a new tab
          <input
            type="checkbox"
            checked={settings.newTab}
            onChange={(e) => update({ newTab: e.target.checked })}
          />
        </label>
      </section>

      <button
        className="reset"
        onClick={() => {
          setUrl('')
          setError('')
          onReset()
        }}
      >
        Reset to defaults
      </button>
    </aside>
  )
}
