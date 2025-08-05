// vite.config.ts
import { defineConfig } from "file:///D:/workspace/growloc/growloc-app/node_modules/vite/dist/node/index.js";
import path from "path";
import react from "file:///D:/workspace/growloc/growloc-app/node_modules/@vitejs/plugin-react/dist/index.mjs";
import EnvironmentPlugin from "file:///D:/workspace/growloc/growloc-app/node_modules/vite-plugin-environment/dist/index.js";
var __vite_injected_original_dirname = "D:\\workspace\\growloc\\growloc-app";
var manifestForPlugin = {
  registerType: "prompt",
  includeAssets: ["favicon.ico", "apple-touch-icon.png", "masked-icon.svg"],
  manifest: {
    name: "Growloc",
    short_name: "Growloc",
    description: "We provide Farm to Business linkage services, by using technology to enable modern controlled farms easy and customised growing according to your requirements.",
    icons: [
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png"
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png"
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
        purpose: "apple touch icon"
      },
      {
        src: "/maskable_icon.png",
        sizes: "225x225",
        type: "image/png",
        purpose: "any maskable"
      }
    ],
    theme_color: "#171717",
    background_color: "#e8ebf2",
    display: "standalone",
    scope: "/",
    start_url: "/",
    orientation: "portrait"
  },
  workbox: {
    maximumFileSizeToCacheInBytes: 10 * 1024 ** 2
  }
};
var vite_config_default = defineConfig({
  plugins: [
    react(),
    // VitePWA(manifestForPlugin),
    EnvironmentPlugin([
      "VITE_COGNITO_POOL_ID",
      "VITE_COGNITO_CLIENT_ID",
      "VITE_BASE_URL",
      "GOOGLE_MAPS_API_KEY"
    ])
  ],
  resolve: {
    alias: {
      "@": path.resolve(__vite_injected_original_dirname, "./src/")
    }
  },
  define: {
    global: {}
  },
  base: "/"
  // build: {
  //   rollupOptions: {
  //     output: {
  //       manualChunks(id: any) {
  //         if (id.includes("node_modules")) {
  //           return id
  //             .toString()
  //             .split("node_modules/")[1]
  //             .split("/")[0]
  //             .toString();
  //         }
  //       },
  //       manualChunks(id: any) {
  //         if (id.includes("node_modules")) {
  //           if (id.includes("react") || id.includes("react-dom")) {
  //             return "react";
  //           }
  //           if (id.includes("rc-util")) {
  //             return "rc-util";
  //           }
  //           return id
  //             .toString()
  //             .split("node_modules/")[1]
  //             .split("/")[0]
  //             .toString();
  //         }
  //       },
  //     },
  //   },
  // },
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJEOlxcXFx3b3Jrc3BhY2VcXFxcZ3Jvd2xvY1xcXFxncm93bG9jLWFwcFwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiRDpcXFxcd29ya3NwYWNlXFxcXGdyb3dsb2NcXFxcZ3Jvd2xvYy1hcHBcXFxcdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL0Q6L3dvcmtzcGFjZS9ncm93bG9jL2dyb3dsb2MtYXBwL3ZpdGUuY29uZmlnLnRzXCI7LyogZXNsaW50LWRpc2FibGUgQHR5cGVzY3JpcHQtZXNsaW50L25vLXVudXNlZC12YXJzICovXHJcbmltcG9ydCB7IGRlZmluZUNvbmZpZyB9IGZyb20gXCJ2aXRlXCI7XHJcbmltcG9ydCBwYXRoIGZyb20gXCJwYXRoXCI7XHJcbmltcG9ydCByZWFjdCBmcm9tIFwiQHZpdGVqcy9wbHVnaW4tcmVhY3RcIjtcclxuaW1wb3J0IHsgVml0ZVBXQSwgVml0ZVBXQU9wdGlvbnMgfSBmcm9tIFwidml0ZS1wbHVnaW4tcHdhXCI7XHJcbmltcG9ydCBFbnZpcm9ubWVudFBsdWdpbiBmcm9tIFwidml0ZS1wbHVnaW4tZW52aXJvbm1lbnRcIjtcclxuXHJcbmNvbnN0IG1hbmlmZXN0Rm9yUGx1Z2luOiBQYXJ0aWFsPFZpdGVQV0FPcHRpb25zPiA9IHtcclxuICByZWdpc3RlclR5cGU6IFwicHJvbXB0XCIsXHJcbiAgaW5jbHVkZUFzc2V0czogW1wiZmF2aWNvbi5pY29cIiwgXCJhcHBsZS10b3VjaC1pY29uLnBuZ1wiLCBcIm1hc2tlZC1pY29uLnN2Z1wiXSxcclxuICBtYW5pZmVzdDoge1xyXG4gICAgbmFtZTogXCJHcm93bG9jXCIsXHJcbiAgICBzaG9ydF9uYW1lOiBcIkdyb3dsb2NcIixcclxuICAgIGRlc2NyaXB0aW9uOlxyXG4gICAgICBcIldlIHByb3ZpZGUgRmFybSB0byBCdXNpbmVzcyBsaW5rYWdlIHNlcnZpY2VzLCBieSB1c2luZyB0ZWNobm9sb2d5IHRvIGVuYWJsZSBtb2Rlcm4gY29udHJvbGxlZCBmYXJtcyBlYXN5IGFuZCBjdXN0b21pc2VkIGdyb3dpbmcgYWNjb3JkaW5nIHRvIHlvdXIgcmVxdWlyZW1lbnRzLlwiLFxyXG4gICAgaWNvbnM6IFtcclxuICAgICAge1xyXG4gICAgICAgIHNyYzogXCIvYW5kcm9pZC1jaHJvbWUtMTkyeDE5Mi5wbmdcIixcclxuICAgICAgICBzaXplczogXCIxOTJ4MTkyXCIsXHJcbiAgICAgICAgdHlwZTogXCJpbWFnZS9wbmdcIixcclxuICAgICAgfSxcclxuICAgICAge1xyXG4gICAgICAgIHNyYzogXCIvYW5kcm9pZC1jaHJvbWUtNTEyeDUxMi5wbmdcIixcclxuICAgICAgICBzaXplczogXCI1MTJ4NTEyXCIsXHJcbiAgICAgICAgdHlwZTogXCJpbWFnZS9wbmdcIixcclxuICAgICAgfSxcclxuICAgICAge1xyXG4gICAgICAgIHNyYzogXCIvYXBwbGUtdG91Y2gtaWNvbi5wbmdcIixcclxuICAgICAgICBzaXplczogXCIxODB4MTgwXCIsXHJcbiAgICAgICAgdHlwZTogXCJpbWFnZS9wbmdcIixcclxuICAgICAgICBwdXJwb3NlOiBcImFwcGxlIHRvdWNoIGljb25cIixcclxuICAgICAgfSxcclxuICAgICAge1xyXG4gICAgICAgIHNyYzogXCIvbWFza2FibGVfaWNvbi5wbmdcIixcclxuICAgICAgICBzaXplczogXCIyMjV4MjI1XCIsXHJcbiAgICAgICAgdHlwZTogXCJpbWFnZS9wbmdcIixcclxuICAgICAgICBwdXJwb3NlOiBcImFueSBtYXNrYWJsZVwiLFxyXG4gICAgICB9LFxyXG4gICAgXSxcclxuICAgIHRoZW1lX2NvbG9yOiBcIiMxNzE3MTdcIixcclxuICAgIGJhY2tncm91bmRfY29sb3I6IFwiI2U4ZWJmMlwiLFxyXG4gICAgZGlzcGxheTogXCJzdGFuZGFsb25lXCIsXHJcbiAgICBzY29wZTogXCIvXCIsXHJcbiAgICBzdGFydF91cmw6IFwiL1wiLFxyXG4gICAgb3JpZW50YXRpb246IFwicG9ydHJhaXRcIixcclxuICB9LFxyXG4gIHdvcmtib3g6IHtcclxuICAgIG1heGltdW1GaWxlU2l6ZVRvQ2FjaGVJbkJ5dGVzOiAxMCAqIDEwMjQgKiogMixcclxuICB9LFxyXG59O1xyXG5cclxuLy8gaHR0cHM6Ly92aXRlanMuZGV2L2NvbmZpZy9cclxuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKHtcclxuICBwbHVnaW5zOiBbXHJcbiAgICByZWFjdCgpLFxyXG4gICAgLy8gVml0ZVBXQShtYW5pZmVzdEZvclBsdWdpbiksXHJcbiAgICBFbnZpcm9ubWVudFBsdWdpbihbXHJcbiAgICAgIFwiVklURV9DT0dOSVRPX1BPT0xfSURcIixcclxuICAgICAgXCJWSVRFX0NPR05JVE9fQ0xJRU5UX0lEXCIsXHJcbiAgICAgIFwiVklURV9CQVNFX1VSTFwiLFxyXG4gICAgICBcIkdPT0dMRV9NQVBTX0FQSV9LRVlcIixcclxuICAgIF0pLFxyXG4gIF0sXHJcbiAgcmVzb2x2ZToge1xyXG4gICAgYWxpYXM6IHtcclxuICAgICAgXCJAXCI6IHBhdGgucmVzb2x2ZShfX2Rpcm5hbWUsIFwiLi9zcmMvXCIpLFxyXG4gICAgfSxcclxuICB9LFxyXG4gIGRlZmluZToge1xyXG4gICAgZ2xvYmFsOiB7fSxcclxuICB9LFxyXG5cclxuICBiYXNlOiBcIi9cIixcclxuICAvLyBidWlsZDoge1xyXG4gIC8vICAgcm9sbHVwT3B0aW9uczoge1xyXG4gIC8vICAgICBvdXRwdXQ6IHtcclxuICAvLyAgICAgICBtYW51YWxDaHVua3MoaWQ6IGFueSkge1xyXG4gIC8vICAgICAgICAgaWYgKGlkLmluY2x1ZGVzKFwibm9kZV9tb2R1bGVzXCIpKSB7XHJcbiAgLy8gICAgICAgICAgIHJldHVybiBpZFxyXG4gIC8vICAgICAgICAgICAgIC50b1N0cmluZygpXHJcbiAgLy8gICAgICAgICAgICAgLnNwbGl0KFwibm9kZV9tb2R1bGVzL1wiKVsxXVxyXG4gIC8vICAgICAgICAgICAgIC5zcGxpdChcIi9cIilbMF1cclxuICAvLyAgICAgICAgICAgICAudG9TdHJpbmcoKTtcclxuICAvLyAgICAgICAgIH1cclxuICAvLyAgICAgICB9LFxyXG5cclxuICAvLyAgICAgICBtYW51YWxDaHVua3MoaWQ6IGFueSkge1xyXG4gIC8vICAgICAgICAgaWYgKGlkLmluY2x1ZGVzKFwibm9kZV9tb2R1bGVzXCIpKSB7XHJcbiAgLy8gICAgICAgICAgIGlmIChpZC5pbmNsdWRlcyhcInJlYWN0XCIpIHx8IGlkLmluY2x1ZGVzKFwicmVhY3QtZG9tXCIpKSB7XHJcbiAgLy8gICAgICAgICAgICAgcmV0dXJuIFwicmVhY3RcIjtcclxuICAvLyAgICAgICAgICAgfVxyXG4gIC8vICAgICAgICAgICBpZiAoaWQuaW5jbHVkZXMoXCJyYy11dGlsXCIpKSB7XHJcbiAgLy8gICAgICAgICAgICAgcmV0dXJuIFwicmMtdXRpbFwiO1xyXG4gIC8vICAgICAgICAgICB9XHJcbiAgLy8gICAgICAgICAgIHJldHVybiBpZFxyXG4gIC8vICAgICAgICAgICAgIC50b1N0cmluZygpXHJcbiAgLy8gICAgICAgICAgICAgLnNwbGl0KFwibm9kZV9tb2R1bGVzL1wiKVsxXVxyXG4gIC8vICAgICAgICAgICAgIC5zcGxpdChcIi9cIilbMF1cclxuICAvLyAgICAgICAgICAgICAudG9TdHJpbmcoKTtcclxuICAvLyAgICAgICAgIH1cclxuICAvLyAgICAgICB9LFxyXG4gIC8vICAgICB9LFxyXG4gIC8vICAgfSxcclxuICAvLyB9LFxyXG59KTtcclxuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUNBLFNBQVMsb0JBQW9CO0FBQzdCLE9BQU8sVUFBVTtBQUNqQixPQUFPLFdBQVc7QUFFbEIsT0FBTyx1QkFBdUI7QUFMOUIsSUFBTSxtQ0FBbUM7QUFPekMsSUFBTSxvQkFBNkM7QUFBQSxFQUNqRCxjQUFjO0FBQUEsRUFDZCxlQUFlLENBQUMsZUFBZSx3QkFBd0IsaUJBQWlCO0FBQUEsRUFDeEUsVUFBVTtBQUFBLElBQ1IsTUFBTTtBQUFBLElBQ04sWUFBWTtBQUFBLElBQ1osYUFDRTtBQUFBLElBQ0YsT0FBTztBQUFBLE1BQ0w7QUFBQSxRQUNFLEtBQUs7QUFBQSxRQUNMLE9BQU87QUFBQSxRQUNQLE1BQU07QUFBQSxNQUNSO0FBQUEsTUFDQTtBQUFBLFFBQ0UsS0FBSztBQUFBLFFBQ0wsT0FBTztBQUFBLFFBQ1AsTUFBTTtBQUFBLE1BQ1I7QUFBQSxNQUNBO0FBQUEsUUFDRSxLQUFLO0FBQUEsUUFDTCxPQUFPO0FBQUEsUUFDUCxNQUFNO0FBQUEsUUFDTixTQUFTO0FBQUEsTUFDWDtBQUFBLE1BQ0E7QUFBQSxRQUNFLEtBQUs7QUFBQSxRQUNMLE9BQU87QUFBQSxRQUNQLE1BQU07QUFBQSxRQUNOLFNBQVM7QUFBQSxNQUNYO0FBQUEsSUFDRjtBQUFBLElBQ0EsYUFBYTtBQUFBLElBQ2Isa0JBQWtCO0FBQUEsSUFDbEIsU0FBUztBQUFBLElBQ1QsT0FBTztBQUFBLElBQ1AsV0FBVztBQUFBLElBQ1gsYUFBYTtBQUFBLEVBQ2Y7QUFBQSxFQUNBLFNBQVM7QUFBQSxJQUNQLCtCQUErQixLQUFLLFFBQVE7QUFBQSxFQUM5QztBQUNGO0FBR0EsSUFBTyxzQkFBUSxhQUFhO0FBQUEsRUFDMUIsU0FBUztBQUFBLElBQ1AsTUFBTTtBQUFBO0FBQUEsSUFFTixrQkFBa0I7QUFBQSxNQUNoQjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLElBQ0YsQ0FBQztBQUFBLEVBQ0g7QUFBQSxFQUNBLFNBQVM7QUFBQSxJQUNQLE9BQU87QUFBQSxNQUNMLEtBQUssS0FBSyxRQUFRLGtDQUFXLFFBQVE7QUFBQSxJQUN2QztBQUFBLEVBQ0Y7QUFBQSxFQUNBLFFBQVE7QUFBQSxJQUNOLFFBQVEsQ0FBQztBQUFBLEVBQ1g7QUFBQSxFQUVBLE1BQU07QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFnQ1IsQ0FBQzsiLAogICJuYW1lcyI6IFtdCn0K
