// Configuração mínima do Vite para interpretar JSX e executar o React em desenvolvimento.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()]
});
