import { el } from "../../utils/dom.js";

export function SeekBar({ initial = 0, max = 100, onInput, onChange }) {
  const wrap = el("div", { class: "seekbar" });
  const current = el("span", {}, "0:00");
  const total = el("span", {}, "0:00");
  const track = el("div", { class: "track" });
  const fill = el("div", { class: "fill" });
  const input = el("input", { type: "range", min: "0", max: String(max), value: String(initial), step: "1", "aria-label": "Seek position" });
  track.append(fill, input);
  wrap.append(current, track, total);

  input.addEventListener("input", (e) => {
    const v = Number(input.value);
    const pct = (v / max) * 100;
    fill.style.width = `${pct}%`;
    onInput?.(v);
  });
  input.addEventListener("change", () => onChange?.(Number(input.value)));

  return {
    el: wrap,
    setCurrentLabel: (txt) => (current.textContent = txt),
    setTotalLabel: (txt) => (total.textContent = txt),
    setValue: (v) => {
      input.value = String(v);
      const pct = (v / max) * 100;
      fill.style.width = `${pct}%`;
    },
    setMax: (m) => {
      input.max = String(m);
    },
  };
}

export function VolumeSlider({ initial = 50, onInput, onChange }) {
  const wrap = el("div", { class: "volume" });
  const label = el("div", { class: "label" }, "Volume");
  const slider = el("div", { class: "slider" });
  const fill = el("div", { class: "fill" });
  const input = el("input", { type: "range", min: "0", max: "100", value: String(initial), step: "1", "aria-label": "Volume" });
  slider.append(fill, input);
  wrap.append(label, slider);

  function set(v) {
    v = Math.max(0, Math.min(100, v));
    input.value = String(v);
    fill.style.width = `${v}%`;
  }

  set(initial);

  input.addEventListener("input", () => {
    const v = Number(input.value);
    set(v);
    onInput?.(v);
  });
  input.addEventListener("change", () => onChange?.(Number(input.value)));

  return { el: wrap, set };
}