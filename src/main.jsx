
import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";
import "./styles/index.css";

import { AuthProvider } from "./store/auth.store.jsx";
import { ThemeProvider } from "./store/theme.store.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ThemeProvider>
  </React.StrictMode>
);
