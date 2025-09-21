import { el } from "../../utils/dom.js";

export function SettingsScreen({ store, onThemeChange, onLogs, onStoragePref, onDevSimulate }) {
  const page = el("div", { class: "page settings" });

  const themeGroup = el("section", { class: "group" });
  themeGroup.append(el("h3", {}, "Theme"));
  const row = el("div", { class: "row" });
  const btnDark = el("button", { class: "btn" }, "Dark Neon");
  const btnStealth = el("button", { class: "btn" }, "Stealth");
  btnDark.addEventListener("click", () => onThemeChange("dark-neon"));
  btnStealth.addEventListener("click", () => onThemeChange("stealth"));
  row.append(btnDark, btnStealth);
  themeGroup.append(row);

  const logGroup = el("section", { class: "group" });
  logGroup.append(el("h3", {}, "Diagnostics"));
  const logToggle = el("button", { class: "btn" }, "Enable Verbose Logs");
  let logsEnabled = false;
  logToggle.addEventListener("click", () => {
    logsEnabled = !logsEnabled;
    onLogs(logsEnabled);
    logToggle.textContent = logsEnabled ? "Disable Verbose Logs" : "Enable Verbose Logs";
  });
  logGroup.append(logToggle);

  const storageGroup = el("section", { class: "group" });
  storageGroup.append(el("h3", {}, "Token Storage"));
  const warn = el("p", {}, "By default, tokens are stored in session only. You can opt-in to persistent storage (less secure).");
  const btnSession = el("button", { class: "btn" }, "Use Session Storage");
  const btnLocal = el("button", { class: "btn" }, "Use Local Storage");
  btnSession.addEventListener("click", () => onStoragePref("session"));
  btnLocal.addEventListener("click", () => onStoragePref("local"));
  storageGroup.append(warn, el("div", { class: "row" }, btnSession, btnLocal));

  const devGroup = el("section", { class: "group" });
  devGroup.append(el("h3", {}, "Dev Tools"));
  const r1 = el("div", { class: "row" });
  const b1 = el("button", { class: "btn" }, "Simulate Offline");
  const b2 = el("button", { class: "btn" }, "Simulate Non-Premium");
  const b3 = el("button", { class: "btn" }, "Simulate No Device");
  const b4 = el("button", { class: "btn" }, "Simulate Token Expiry");
  b1.addEventListener("click", () => onDevSimulate("offline"));
  b2.addEventListener("click", () => onDevSimulate("non-premium"));
  b3.addEventListener("click", () => onDevSimulate("no-device"));
  b4.addEventListener("click", () => onDevSimulate("token-expiry"));
  r1.append(b1, b2, b3, b4);
  devGroup.append(r1);

  page.append(themeGroup, logGroup, storageGroup, devGroup);
  return page;
}