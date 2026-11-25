import { defineConfig } from "vite";
import preact from "@preact/preset-vite";

export default defineConfig({
  plugins: [preact()],
  server: {
    // Mantém tudo na mesma origem em dev: o cookie de sessão funciona sem CORS.
    proxy: { "/api": process.env.API_URL ?? "http://localhost:8787" },
    // Libera o import de ../shared, que fica fora da pasta do Vite.
    fs: { allow: [".."] }
  }
});
