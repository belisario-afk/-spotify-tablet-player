import { el } from "../../utils/dom.js";

export function TrackCard({ image, title, artists, explicit, album }) {
  const wrap = el("div", { class: "track-card" });
  const art = el("div", { class: "art" });
  const img = new Image();
  img.alt = `${title} cover art`;
  img.loading = "lazy";
  img.src = image || "assets/images/placeholder-album.svg";
  art.append(img);

  const meta = el("div", { class: "meta" });
  const titleEl = el("div", { class: "title" }, title || "—");
  if (explicit) titleEl.append(el("span", { class: "badge", title: "Explicit" }, "E"));
  const artistsEl = el("div", { class: "artists" }, artists || "");
  const albumEl = el("div", { class: "album" }, album || "");

  meta.append(titleEl, artistsEl, albumEl);
  wrap.append(art, meta);
  return wrap;
}