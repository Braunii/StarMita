const DB = 'starmita'
const STORE = 'images'
const KEY = 'wallpaper'

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function run(mode, action) {
  const db = await open()
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode)
      const req = action(tx.objectStore(STORE))
      tx.oncomplete = () => resolve(req.result)
      tx.onerror = tx.onabort = () => reject(tx.error)
    })
  } finally {
    db.close()
  }
}

export const loadImage = () => run('readonly', (s) => s.get(KEY))
export const saveImage = (blob) => run('readwrite', (s) => s.put(blob, KEY))
export const deleteImage = () => run('readwrite', (s) => s.delete(KEY))
