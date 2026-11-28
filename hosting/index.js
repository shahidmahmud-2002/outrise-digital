import { Buffer } from "node:buffer";
import next from "../.open-next/worker.js";
import manifest from "../.open-next/sites-assets.json";

const worker = {
  fetch(request, env, ctx) {
    const url = new URL(request.url);
    const asset = manifest.files[url.pathname];
    if (asset && (request.method === "GET" || request.method === "HEAD")) {
      const [contentType, base64] = asset;
      const headers = new Headers({
        "Content-Type": contentType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": url.pathname.startsWith("/_next/static/")
          ? "public, max-age=31536000, immutable"
          : "private, no-cache",
      });
      if (url.pathname === "/outrise-digital-source.zip") {
        headers.set("Content-Disposition", 'attachment; filename="outrise-digital-source.zip"');
        headers.set("Cache-Control", "private, no-store");
      }
      return new Response(request.method === "HEAD" ? null : Buffer.from(base64, "base64"), { headers });
    }
    return next.fetch(request, { ...env, SITE_URL: env.SITE_URL || manifest.origin || url.origin }, ctx);
  },
};

export default worker;
