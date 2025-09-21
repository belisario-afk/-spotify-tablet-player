import { el } from "../../utils/dom.js";

export function AboutScreen() {
  const page = el("div", { class: "page about" });

  page.append(
    el("h2", {}, "About"),
    el(
      "p",
      {},
      "A modular, Single-DIN style Spotify player optimized for low-end Android tablets. Built as a static PWA with the Spotify Web Playback SDK.",
    ),
    el("ul", {}, 
      el("li", {}, "Two themes: Dark Neon and Stealth"),
      el("li", {}, "Large, glove-friendly controls"),
      el("li", {}, "No backend; tokens stored locally"),
    ),
    el("p", {}, "Source: ", el("a", { href: "https://github.com/belisario-afk/-spotify-tablet-player", target: "_blank", rel: "noopener" }, "GitHub Repository")),
  );

  return page;
}