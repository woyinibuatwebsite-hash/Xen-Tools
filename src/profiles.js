const bytes = (n) => crypto.getRandomValues(new Uint8Array(n));
const encode = (a) => {
  let s = "";
  for (let i = 0; i < a.length; i += 8192)
    s += String.fromCharCode(...a.subarray(i, i + 8192));
  return btoa(s);
};
const decode = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const utf8 = new TextEncoder();
let current,
  pending = Promise.resolve();
export const profile = () => current;
export const finishWrites = () => pending;
async function write(p, text) {
  const iv = bytes(12);
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    p.key,
    utf8.encode(text),
  );
  localStorage.setItem(
    p.id,
    JSON.stringify({
      salt: p.salt,
      iv: encode(iv),
      box: encode(new Uint8Array(data)),
    }),
  );
}
export async function unlock(name, password, create) {
  if (!crypto.subtle)
    throw Error("Profil terkunci memerlukan HTTPS. Mode tamu tetap tersedia.");
  const id = "xen-vault-" + name.toLowerCase();
  const raw = localStorage.getItem(id);
  if (create && raw) throw Error("Nama sudah dipakai di sini. Pilih Masuk.");
  if (!create && !raw)
    throw Error("Profil belum ada di browser ini. Pilih Buat profil.");
  const record = raw ? JSON.parse(raw) : { salt: encode(bytes(16)) };
  const material = await crypto.subtle.importKey(
    "raw",
    utf8.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      iterations: 600000,
      salt: decode(record.salt),
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
  const p = { id, key, salt: record.salt, values: { name } };
  if (create) {
    if (localStorage.getItem(id)) throw Error("Nama sudah terpakai.");
    await write(p, JSON.stringify(p.values));
  } else {
    try {
      const decoded = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: decode(record.iv) },
        key,
        decode(record.box),
      );
      p.values = JSON.parse(new TextDecoder().decode(decoded));
    } catch {
      throw Error("Kata sandi salah atau data lokal tidak bisa dibuka.");
    }
  }
  current = p;
}
export function remember(k, v, onError) {
  current.values[k] = v;
  const p = current,
    text = JSON.stringify(p.values);
  pending = pending.then(() => write(p, text)).catch(onError);
}
