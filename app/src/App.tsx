import { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import "video.js/dist/video-js.css";

import "@/assets/styles/global.scss";
import { store } from "@/redux/store";
import "@/translation/i18n";
import ThemeConfig from "./components/layout/ThemeConfig";
import AppRoutes from "./routes";
import { useEffect } from "react";

function App() {
  useEffect(() => {
    const lastRefreshTime = localStorage.getItem("isHardRefresh");
    const currentTime = new Date().getTime();
    const tenMinutes = 10 * 60 * 1000;

    const performHardRefresh = async () => {
      localStorage.setItem("isHardRefresh", currentTime.toString());

      try {
        // Clear browser caches
        if ("caches" in window) {
          const cacheNames = await caches.keys();
          await Promise.all(cacheNames.map((name) => caches.delete(name)));
        }

        // Clear session storage
        sessionStorage.clear();

        console.log("Performing hard refresh...");
        window.location.reload();
      } catch (error) {
        console.log("Cache clear failed, doing regular reload");
        window.location.reload();
      }
    };

    if (!lastRefreshTime) {
      performHardRefresh();
    } else {
      const timeDifference = currentTime - parseInt(lastRefreshTime);
      if (timeDifference >= tenMinutes) {
        performHardRefresh();
      }
    }
  }, []);

  return (
    <Provider store={store}>
      <ThemeConfig>
        <AppRoutes />
        <Toaster position="top-right" reverseOrder={true} />
      </ThemeConfig>
    </Provider>
  );
}

export default App;
