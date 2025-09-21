import { Controls } from "../../player/controls.js";
import { fetchTrackMeta, fetchIsSaved, toggleSave } from "../../player/metadata.js";
import { el } from "../../utils/dom.js";
import { formatTime } from "../../utils/format.js";
import { SeekBar, VolumeSlider } from "../components/Slider.js";
import { TrackCard } from "../components/TrackCard.js";
import { DeviceSelector } from "../components/DeviceSelector.js";
import { showToast } from "../components/Toasts.js";
import { throttle } from "../../utils/throttle.js";

export function PlayerScreen({ store, onAuth }) {
  const page = el("div", { class: "page player" });

  // Top section: Track card
  const cardWrap = el("section", { class: "player-layout" });
  const left = el("div", { class: "player-left" });
  const right = el("div", { class: "player-right" });

  let meta = {
    id: null,
    title: "—",
    artists: "",
    album: "",
    explicit: false,
    durationMs: 0,
    progressMs: 0,
    image: "assets/images/placeholder-album.svg",
    isPlaying: false,
  };

  const trackCard = TrackCard(meta);
  left.append(trackCard);

  // Seekbar
  const seek = SeekBar({
    initial: 0,
    max: 1000,
    onInput: () => {},
    onChange: (v) => {
      if (meta.durationMs) {
        const ms = Math.floor((v / 1000) * meta.durationMs);
        Controls.seekTo(ms);
      }
    },
  });
  seek.setCurrentLabel("--:--");
  seek.setTotalLabel("--:--");

  // Transport controls
  const transport = el("div", { class: "transport" });
  const btnPrev = el("button", { class: "btn", "aria-label": "Previous" }, "⏮");
  const btnPlay = el("button", { class: "btn play", "aria-label": "Play/Pause" }, "⏯");
  const btnNext = el("button", { class: "btn", "aria-label": "Next" }, "⏭");

  btnPrev.addEventListener("click", () => Controls.prev());
  btnPlay.addEventListener("click", () => Controls.playPause());
  btnNext.addEventListener("click", () => Controls.next());

  transport.append(btnPrev, btnPlay, btnNext);

  // Volume
  const volume = VolumeSlider({
    initial: 50,
    onChange: (v) => Controls.setVolume(v / 100),
  });

  // Secondary row
  const secondary = el("div", { class: "secondary-controls" });
  const btnShuffle = el("button", { class: "btn", "aria-label": "Shuffle", disabled: "" }, "🔀");
  const btnRepeat = el("button", { class: "btn", "aria-label": "Repeat", disabled: "" }, "🔁");
  let liked = false;
  const btnLike = el("button", { class: "btn", "aria-label": "Save", disabled: "" }, "♡");
  btnLike.addEventListener("click", async () => {
    if (!meta.id) return;
    const ok = await toggleSave(meta.id, !liked);
    if (ok) {
      liked = !liked;
      btnLike.textContent = liked ? "♥" : "♡";
      showToast(liked ? "Saved to Library" : "Removed from Library", "success");
    } else {
      showToast("Unable to update Library", "error");
    }
  });

  const deviceSelector = DeviceSelector({ activeDeviceId: store.get("deviceId") });

  secondary.append(btnShuffle, btnRepeat, btnLike, deviceSelector);

  right.append(seek.el, transport, volume.el, secondary);
  cardWrap.append(left, right);

  page.append(cardWrap);

  // Periodic state sync
  let rafId = 0;
  async function refreshMeta() {
    const data = await fetchTrackMeta();
    if (!data) return;
    meta = data;
    // Rebuild track card
    const newCard = TrackCard(meta);
    trackCard.replaceWith(newCard);

    // Update seekbar
    seek.setMax(1000);
    seek.setValue(Math.floor((meta.progressMs / meta.durationMs) * 1000));
    seek.setCurrentLabel(formatTime(meta.progressMs));
    seek.setTotalLabel(formatTime(meta.durationMs));

    // Like button
    btnLike.removeAttribute("disabled");
    liked = await fetchIsSaved(meta.id);
    btnLike.textContent = liked ? "♥" : "♡";
  }

  const tick = throttle(async () => {
    const state = await Controls.getState();
    if (state && state.duration) {
      const pos = state.position;
      const dur = state.duration;
      seek.setValue(Math.floor((pos / dur) * 1000));
      seek.setCurrentLabel(formatTime(pos));
      seek.setTotalLabel(formatTime(dur));
    }
  }, 300, { leading: false });

  async function loop() {
    await tick();
    rafId = requestAnimationFrame(loop);
  }

  // Start
  refreshMeta();
  loop();

  // React to device changes
  store.on("deviceId", (id) => {
    // replace device selector
  });

  return page;
}