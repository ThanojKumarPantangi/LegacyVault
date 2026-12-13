import React from "react";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { MotionConfig } from "framer-motion";
import { store } from "./app/store.js";
import AppRoutes from "./routes/AppRoutes.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased font-sans transition-colors duration-200">
              <AppRoutes />
            </div>
          </BrowserRouter>
        </MotionConfig>
      </ThemeProvider>
    </Provider>
  );
}

export default App;
