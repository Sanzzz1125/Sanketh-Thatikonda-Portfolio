import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [react(), tailwindcss()],
    build: {
        rollupOptions: {
            output: {
                // Keep the heavy 3D stack in its own cached chunk.
                manualChunks: {
                    three: ["three", "@react-three/fiber", "@react-three/drei"],
                },
            },
        },
    },
});
