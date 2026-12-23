// The demo page of TeilchenAnzeige, without an app: npx vp dev --config komponenten/teilchen-anzeige/vite.config.mjs
import vue from "@vitejs/plugin-vue";
import { fileURLToPath } from "node:url";

export default {
  root: fileURLToPath(new URL(".", import.meta.url)),
  plugins: [vue()],
  server: { fs: { allow: [fileURLToPath(new URL("../..", import.meta.url))] } },
};
