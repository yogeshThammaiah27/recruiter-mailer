import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

// Runs the files in /api inside the Vite dev server, so `npm run dev` is all you
// need locally. On Vercel the same files run as serverless functions.
function localApi() {
  return {
    name: "local-api",
    configureServer(server) {
      server.middlewares.use("/api", async (req, res) => {
        const reply = (status, payload) => {
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(payload));
        };

        const url = new URL(req.url, "http://localhost");
        const name = url.pathname.replace(/^\/+|\/+$/g, "");
        const file = `/api/${name}.js`;
        if (!/^[a-z0-9-]+$/.test(name) || !existsSync(resolve(server.config.root, `.${file}`))) {
          return reply(404, { error: `No API route /api/${name}` });
        }

        let raw = "";
        for await (const chunk of req) raw += chunk;
        let body = {};
        if (raw) {
          try {
            body = JSON.parse(raw);
          } catch {
            return reply(400, { error: "Invalid JSON." });
          }
        }

        let handler;
        try {
          ({ default: handler } = await server.ssrLoadModule(file));
        } catch (e) {
          return reply(500, { error: `API failed to load: ${e.message}. Did you run npm install?` });
        }

        const shim = {
          status: (code) => ({ json: (payload) => reply(code, payload) }),
        };
        await handler(
          {
            method: req.method,
            headers: req.headers,
            query: Object.fromEntries(url.searchParams),
            body,
          },
          shim
        );
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  // Make .env values available to the /api files during local dev
  const env = loadEnv(mode, process.cwd(), "");
  for (const [k, v] of Object.entries(env)) if (process.env[k] === undefined) process.env[k] = v;

  return { plugins: [react(), localApi()] };
});
