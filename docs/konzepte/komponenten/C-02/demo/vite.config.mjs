// The demo page of VersuchAnzeige, without an app: npx vite --config komponenten/versuch-anzeige/vite.config.mjs
import vue from "@vitejs/plugin-vue";
import { fileURLToPath } from "node:url";

export default {
  root: fileURLToPath(new URL(".", import.meta.url)),
  plugins: [vue()],
  server: { fs: { allow: [fileURLToPath(new URL("../..", import.meta.url))] } },
};
