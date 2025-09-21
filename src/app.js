// App bootstrap and router
import { loginWithImplicitGrant, buildAuthorizeUrl } from "./auth/implicitGrant.js";
import { tokenStore } from "./auth/tokenStore.js";
import { initPlayer, connectPlayer, getPlayer, getDeviceId, loadSpotifySDK, transferPlaybackToThisDevice, fetchDevices } from "./player/sdk.js";
import { Store } from "./state/store.js";
import { PlayerScreen } from "./ui/screens/PlayerScreen.js";
import { SettingsScreen } from "./ui/screens/SettingsScreen.js";
import { AboutScreen } from "./ui/screens/AboutScreen.js";
import { OfflineScreen } from "./ui/screens/OfflineScreen.js";
import { setTheme, getInitialTheme } from "./ui/theme.js";
import { el, mount, clear, text } from "./utils/dom.js";
import { logger } from "./utils/logger.js";

const BASE_PATH = "/-spotify-tablet-player/";
const SCOPES = [
  "streaming",
  "user-read-email",
  "user-read-private",
  "user-modify-playback-state",
  "user-read-playback-state",
  "user-library-read",
  "user-library-modify",
].join(" ");

const CONFIG = {
  clientId: "927fda6918514f96903e828fcd6bb576",
  redirectUri: "https://belisario-afk.github.io/-spotify-tablet-player/callback",
  basePath: BASE_PATH,
  scopes: SCOPES,
};

const store = new Store({
  online: navigator.onLine,
  theme: getInitialTheme(),
  route: getRoute(),
  deviceId: null,
  premiumError: false,
  authRequired: false,
  autoplayBlocked: true,
});

const outlet = document.getElementById("router-outlet");
const overlays = {
  start: document.getElementById("tap-to-start"),
  auth: document.getElementById("auth-overlay"),
  premium: document.getElementById("premium-overlay"),
  offline: document.getElementById("offline-overlay"),
};

const status = {
  time: document.getElementById("status-time"),
  conn: document.getElementById("status-conn"),
  device: document.getElementById("status-device"),
  orientation: document.getElementById("status-orientation"),
};

function getRoute() {
  const hash = location.hash || "#/player";
  const [path] = hash.slice(1).split("?");
  return path || "/player";
}

function navigate(to) {
  if (location.hash !== `#${to}`) location.hash = to;
  render();
}

window.addEventListener("hashchange", () => {
  store.set("route", getRoute());
  render();
});

window.addEventListener("online", () => {
  store.set("online", true);
  status.conn.textContent = "Online";
  status.conn.classList.remove("offline");
  status.conn.classList.add("online");
  hideOverlay("offline");
});
window.addEventListener("offline", () => {
  store.set("online", false);
  status.conn.textContent = "Offline";
  status.conn.classList.remove("online");
  status.conn.classList.add("offline");
  showOverlay("offline");
});

function tickClock() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  status.time.textContent = `${hh}:${mm}`;
}
setInterval(tickClock, 30_000);
tickClock();

function orientationCheck() {
  const isLandscape = window.innerWidth >= window.innerHeight;
  status.orientation.hidden = isLandscape;
}
window.addEventListener("resize", orientationCheck);
orientationCheck();

function showOverlay(key) {
  overlays[key]?.removeAttribute("hidden");
}
function hideOverlay(key) {
  overlays[key]?.setAttribute("hidden", "");
}

document.getElementById("retry-network").addEventListener("click", () => {
  window.location.reload();
});
document.getElementById("premium-dismiss").addEventListener("click", () => {
  hideOverlay("premium");
});

document.getElementById("auth-btn").addEventListener("click", () => {
  startAuthFlow();
});

document.getElementById("start-btn").addEventListener("click", async () => {
  hideOverlay("start");
  try {
    await loadSpotifySDK();
    const token = tokenStore.get();
    if (!token) {
      store.set("authRequired", true);
      showOverlay("auth");
      return;
    }
    await bootstrapPlayer(token.access_token);
  } catch (e) {
    toast("Failed to load Spotify SDK. Retrying...", "error");
    logger.error("SDK load failed", e);
    setTimeout(async () => {
      try {
        await loadSpotifySDK();
        const token = tokenStore.get();
        if (!token) {
          store.set("authRequired", true);
          showOverlay("auth");
          return;
        }
        await bootstrapPlayer(token.access_token);
      } catch (err) {
        toast("Spotify SDK failed to load. Please check your connection.", "error");
      }
    }, 1500);
  }
});

function startAuthFlow() {
  // Save desired redirect
  sessionStorage.setItem("post_auth_redirect", BASE_PATH + "#/player");
  const url = buildAuthorizeUrl({
    clientId: CONFIG.clientId,
    redirectUri: CONFIG.redirectUri,
    scope: CONFIG.scopes,
  });
  window.location.assign(url);
}

async function bootstrapPlayer(accessToken) {
  const player = await initPlayer({
    name: "Tablet Player",
    getOAuthToken: (cb) => cb(tokenStore.get()?.access_token || accessToken),
    volume: 0.5,
    onReady: async (deviceId) => {
      store.set("deviceId", deviceId);
      status.device.textContent = `Device: ${deviceId.slice(0, 6)}…`;
      try {
        await player.activateElement(); // unlock audio
      } catch (e) {
        logger.warn("activateElement failed", e);
      }
      try {
        await transferPlaybackToThisDevice(deviceId);
        toast("Playback device ready", "success");
      } catch (e) {
        logger.warn("Transfer playback failed", e);
      }
      await connectPlayer();
    },
    onAccountError: () => {
      store.set("premiumError", true);
      showOverlay("premium");
    },
  });

  // Bind network device refresh if needed
  setTimeout(async () => {
    try {
      await fetchDevices();
    } catch {}
  }, 2000);
}

function toast(message, level = "info") {
  const toasts = document.getElementById("toasts");
  const t = el("div", { class: `toast ${level}` }, text(message));
  toasts.appendChild(t);
  setTimeout(() => t.remove(), 4000);
}

function render() {
  document.body.classList.toggle("theme-stealth", store.get("theme") === "stealth");
  document.body.classList.toggle("theme-dark-neon", store.get("theme") === "dark-neon");

  clear(outlet);

  const route = store.get("route");
  if (!store.get("online")) {
    mount(outlet, OfflineScreen({ onRetry: () => location.reload() }));
    return;
  }

  switch (route) {
    case "/player":
    default: {
      mount(
        outlet,
        PlayerScreen({
          store,
          onAuth: startAuthFlow,
        }),
      );
      break;
    }
    case "/settings": {
      mount(
        outlet,
        SettingsScreen({
          store,
          onThemeChange: (theme) => {
            setTheme(theme);
            store.set("theme", theme);
          },
          onLogs: (enabled) => logger.setEnabled(!!enabled),
          onStoragePref: (pref) => tokenStore.setStoragePreference(pref),
          onDevSimulate: (what) => store.emit("dev:simulate", what),
        }),
      );
      break;
    }
    case "/about": {
      mount(outlet, AboutScreen());
      break;
    }
  }

  // Show overlays based on state
  const token = tokenStore.get();
  if (!token) {
    showOverlay("auth");
  } else {
    hideOverlay("auth");
  }

  // Tap-to-start overlay only if SDK not ready yet
  const player = getPlayer();
  if (!player) {
    showOverlay("start");
  } else {
    hideOverlay("start");
  }
}

// Initial theme
setTheme(getInitialTheme());

// If returning from callback with token present, try to init player w/o extra tap (user already tapped before auth likely)
(function autoStartIfPossible() {
  if (!navigator.onLine) return;
  const token = tokenStore.get();
  if (!token) return;
  // Defer to first user gesture; if they've already tapped, the start overlay is gone; if not, they must tap.
  // We won't auto-load SDK to respect autoplay policies. User taps "Tap to Start" to proceed.
})();

// Kick off first render
render();