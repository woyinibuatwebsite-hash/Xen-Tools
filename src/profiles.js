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
  const key = await passwordKey(password, record);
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

async function passwordKey(password, record, exportable = false) {
  const material = await crypto.subtle.importKey(
    "raw",
    utf8.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      iterations: 600000,
      salt: decode(record.salt),
    },
    material,
    { name: "AES-GCM", length: 256 },
    exportable,
    ["encrypt", "decrypt"],
  );
}
const binding = (id) => "xen-passkey:" + id;
export const enrolled = () =>
  !!current && !!localStorage.getItem(binding(current.id));
async function wrappingKey(b) {
  const credential = await navigator.credentials.get({
    publicKey: {
      challenge: bytes(32),
      allowCredentials: [{ id: decode(b.credential), type: "public-key" }],
      userVerification: "required",
      timeout: 60000,
      extensions: { prf: { eval: { first: decode(b.salt) } } },
    },
  });
  const secret = credential?.getClientExtensionResults().prf?.results?.first;
  if (!secret)
    throw Error("Passkey ini tidak mendukung PRF. Gunakan sandi lokal.");
  return crypto.subtle.importKey("raw", secret, "AES-KW", false, [
    "wrapKey",
    "unwrapKey",
  ]);
}
export async function enablePasskey(password) {
  const { id } = current;
  const record = JSON.parse(localStorage.getItem(id));
  const key = await passwordKey(password, record, true);
  try {
    await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: decode(record.iv) },
      key,
      decode(record.box),
    );
  } catch {
    throw Error("Sandi profil salah.");
  }
  const name = id.slice("xen-vault-".length);
  const cred = await navigator.credentials.create({
    publicKey: {
      challenge: bytes(32),
      rp: { name: "Xen-Apk" },
      user: { id: bytes(32), name, displayName: name },
      pubKeyCredParams: [-7, -257].map((alg) => ({ type: "public-key", alg })),
      authenticatorSelection: {
        authenticatorAttachment: "platform",
        residentKey: "preferred",
        userVerification: "required",
      },
      timeout: 60000,
      extensions: { prf: {} },
    },
  });
  if (!cred?.getClientExtensionResults().prf?.enabled)
    throw Error("Penyedia passkey tidak mendukung PRF. Tetap gunakan sandi.");
  const b = {
    credential: encode(new Uint8Array(cred.rawId)),
    salt: encode(bytes(32)),
  };
  const wrapped = await crypto.subtle.wrapKey(
    "raw",
    key,
    await wrappingKey(b),
    "AES-KW",
  );
  b.wrapped = encode(new Uint8Array(wrapped));
  localStorage.setItem(binding(id), JSON.stringify(b));
}
export function disablePasskey() {
  localStorage.removeItem(binding(current.id));
}
export async function fingerprint(name) {
  const id = "xen-vault-" + name.toLowerCase();
  const b = JSON.parse(localStorage.getItem(binding(id)));
  const record = JSON.parse(localStorage.getItem(id));
  if (!b || !record)
    throw Error("Masuk dengan sandi dan aktifkan passkey lewat Profil dulu.");
  const key = await crypto.subtle.unwrapKey(
    "raw",
    decode(b.wrapped),
    await wrappingKey(b),
    "AES-KW",
    "AES-GCM",
    false,
    ["encrypt", "decrypt"],
  );
  const data = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: decode(record.iv) },
    key,
    decode(record.box),
  );
  current = {
    id,
    key,
    salt: record.salt,
    values: JSON.parse(new TextDecoder().decode(data)),
  };
}
export async function backup() {
  const p = current;
  await finishWrites();
  await write(p, JSON.stringify(p.values));
  return JSON.parse(localStorage.getItem(p.id));
}
export async function restore(name, password, record) {
  if (!/^[A-Za-z0-9_.-]{2,24}$/.test(name))
    throw Error("Nama lokal harus 2–24 karakter.");
  const id = "xen-vault-" + name.toLowerCase();
  const key = await passwordKey(password, record);
  try {
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: decode(record.iv) },
      key,
      decode(record.box),
    );
    JSON.parse(new TextDecoder().decode(plain));
  } catch {
    throw Error("Sandi profil asal salah atau cadangan rusak.");
  }
  if (localStorage.getItem(id))
    throw Error("Nama sudah dipakai. Pilih nama lokal baru.");
  localStorage.setItem(
    id,
    JSON.stringify({ salt: record.salt, iv: record.iv, box: record.box }),
  );
}
