// Token storage utility. Defaults to sessionStorage; optional localStorage with warning.
const KEY = "spotify_token";
let storagePref = "session"; // "session" or "local"

function getStorage() {
  return storagePref === "local" ? window.localStorage : window.sessionStorage;
}

export const tokenStore = {
  get() {
    try {
      const raw = (sessionStorage.getItem(KEY) || localStorage.getItem(KEY));
      if (!raw) return null;
      const tok = JSON.parse(raw);
      // Prefer the storage preference indicated by tok.storage
      storagePref = tok.storage === "local" ? "local" : "session";
      if (tok.expires_at && Date.now() > tok.expires_at) {
        this.clear();
        return null;
      }
      return tok;
    } catch {
      return null;
    }
  },
  set(token, pref = "session") {
    this.clear();
    storagePref = pref === "local" ? "local" : "session";
    const st = getStorage();
    const payload = { ...token, storage: storagePref };
    st.setItem(KEY, JSON.stringify(payload));
  },
  clear() {
    sessionStorage.removeItem(KEY);
    localStorage.removeItem(KEY);
  },
  setStoragePreference(pref) {
    const tok = this.get();
    storagePref = pref === "local" ? "local" : "session";
    if (tok) this.set(tok, storagePref);
  },
};