import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import "./index.css";
import App from "./App.jsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SignupForm from "./components/SignupForm.jsx"
import OtpVerification from "./components/OtpVerification.jsx";
import SignIn from "./components/SignIn.jsx";
import ForgotPassword from "./components/ForgotPassword.jsx";
import Dashboard from "./components/Dashboard.jsx";
import PulseLoader from "./components/PulseLoader.jsx";
import NotFoundPage from "./components/NotFoundPage.jsx";
import AdminDashboard from "./components/dashboards/AdminDashboard.jsx";

if (import.meta.env.DEV) {
  import("eruda").then(({ default: eruda }) => eruda.init());
}



setTimeout(() => {
  console.log(
    "%cStop!",
    "color: red; font-size: 48px; font-weight: bold; -webkit-text-stroke: 1px black;"
  );
  console.log(
    "%cThis console is not appropriate for you to use, please close it.",
    "font-size: 12px;"
  );
}, 5000);

const queryClient = new QueryClient();

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <SignIn /> },
      { path: "register", element: <SignupForm /> },
      { path: "signin", element: <SignIn /> },
      { path: "login", element: <SignIn />  },
      { path: "forgot-password", element: <ForgotPassword /> },
      { path: "OtpVerification", element: <OtpVerification /> },
      { path: "otp-verification", element: <OtpVerification /> },
      { path: "dashboard", element: <Dashboard /> },
      { path: "adminDashboard", element: <AdminDashboard /> },
      { path: "loading", element: <PulseLoader /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);



