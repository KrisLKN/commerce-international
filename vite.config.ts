import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Le site est publié sur https://krislkn.github.io/commerce-international/
export default defineConfig({ plugins: [react()], base: "/commerce-international/" });
