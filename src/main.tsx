import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

// Force cursor visible on frameless window (WebView2 workaround)
document.documentElement.style.cursor = 'default';
document.body.style.cursor = 'default';

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
