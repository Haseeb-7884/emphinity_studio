// A key made on this phone that the browser will not export. It ties check-in to
// the one registered phone, even if the passkey syncs to the owner's other devices.
const DB = 'attendance';
const STORE = 'keys';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function store(mode, run) {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = run(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export const getDeviceKey = () => store('readonly', (s) => s.get('device'));

export async function getOrCreateDeviceKey() {
  const existing = await getDeviceKey();
  if (existing) return existing;
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
  await store('readwrite', (s) => s.put(pair, 'device'));
  await navigator.storage?.persist?.().catch(() => {});
  return pair;
}

export const publicJwk = (pair) => crypto.subtle.exportKey('jwk', pair.publicKey);

export async function signWithDevice(pair, message) {
  const sig = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' }, pair.privateKey, new TextEncoder().encode(message),
  );
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
