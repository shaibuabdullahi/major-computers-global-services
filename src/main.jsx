
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { AdminAuthProvider } from "./context/AdminAuthContext";
import { testSupabaseConnection } from "./lib/supabase";

import "./index.css";

// Verify the Supabase database connection.
testSupabaseConnection();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AdminAuthProvider>
        <App />
      </AdminAuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
