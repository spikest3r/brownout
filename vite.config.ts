import vinext from "vinext";
import { defineConfig } from "vite";

// The Cloudflare plugin reads the root wrangler.jsonc (Worker entry, D1 binding).
export default defineConfig(async () => {
  // Wrangler snapshots its log path while the Cloudflare plugin is imported.
  const { cloudflare } = await import("@cloudflare/vite-plugin");

  return {
    plugins: [
      vinext(),
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        inspectorPort: false,
      }),
    ],
  };
});
