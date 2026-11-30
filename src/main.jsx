import "@fontsource/nunito-sans/400.css";
import "@fontsource/nunito-sans/700.css";
import "@fontsource/nunito-sans/800.css";
import "@fontsource/nunito-sans/900.css";
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./style.css";
import "./features/journal-home/brand.css";
createRoot(document.getElementById("root")).render(<App />);

import "./features/decision-calendar/calendar.css";
