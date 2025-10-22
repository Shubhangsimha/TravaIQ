import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import Createtrip from "./create-trip/index.jsx";
import TripCreationWizard from "./components/TripCreationWizard.jsx";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import Header from "./components/ui/Header.jsx";
import { Toaster } from "./components/ui/sonner.jsx";
import { GoogleOAuthProvider } from "@react-oauth/google";
import Viewtrip from "./view-trip/[tripId]/index.jsx";
import MyTrips from "./my-trips/[email]/index.jsx";
import Profile from "./profile/index.jsx";
import AdminDashboard from "./admin/AdminDashboard.jsx";
import SessionProvider from "./components/SessionProvider.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
  },
  {
    path: "/create-trip",
    element: <TripCreationWizard />,
  },
  {
    path: "/view-trip/:tripId",
    element: <Viewtrip />,
  },
  {
    path: "/my-trips/:email",
    element: <MyTrips />,
  },
  {
    path: "/profile",
    element: <Profile />,
  },
  {
    path: "/admin",
    element: <AdminDashboard />,
  },
]);

// Optional: auto-clear prior session in dev if VITE_DEV_RESET_SESSION=true
try {
  if (import.meta.env.VITE_DEV_RESET_SESSION === "true") {
    localStorage.removeItem("user");
  }
} catch {}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <>
      <GoogleOAuthProvider clientId={import.meta.env.VITE_APP_GOOGLE_CLIENT_ID}>
        <SessionProvider>
          <Toaster />
          <RouterProvider router={router} />
        </SessionProvider>
      </GoogleOAuthProvider>
    </>
  </StrictMode>
);
