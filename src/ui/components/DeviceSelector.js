import { el } from "../../utils/dom.js";
import { Pill } from "./Buttons.js";
import { fetchDevices, transferPlaybackToThisDevice } from "../../player/sdk.js";

export function DeviceSelector({ activeDeviceId }) {
  const wrap = el("div", { class: "device-switcher", role: "group", "aria-label": "Available playback devices" });
  wrap.append(el("span", {}, "Devices:"));
  refresh();
  async function refresh() {
    try {
      const data = await fetchDevices();
      wrap.innerHTML = "";
      wrap.append(el("span", {}, "Devices:"));
      data.devices.forEach((d) => {
        const pill = Pill({
          text: `${d.name}${d.type ? ` (${d.type})` : ""}`,
          active: d.id === activeDeviceId,
          onClick: async () => {
            await transferPlaybackToThisDevice(d.id, false);
          },
        });
        wrap.append(pill);
      });
    } catch (e) {
      // ignore
    }
  }
  return wrap;
}