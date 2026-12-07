import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";
import "./styles/index.css";
import logoUrl from "./assets/brand/logo.svg";

import { AuthProvider } from "./store/auth.store.jsx";
import { ThemeProvider } from "./store/theme.store.jsx";

function syncFavicon(href) {
  if (typeof document === "undefined" || !href) return;
  let link = document.querySelector("link[rel~='icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  link.type = "image/svg+xml";
  link.href = href;
}

syncFavicon(logoUrl);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>
);