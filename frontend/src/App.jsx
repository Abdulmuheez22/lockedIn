import { useEffect, useState } from "react";
import { Outlet } from "react-router";
import PulseLoader from "./components/PulseLoader";
import { wakeBackend } from "./services/api.services";

export default function App() {
  const [isWakingBackend, setIsWakingBackend] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    wakeBackend().catch((error) => {
      console.error("Unable to reach the backend.", error);
      setError(error instanceof Error ? error.message : "Unable to reach the backend.");
    }).finally(() => {
      setIsWakingBackend(false);
    });
  }, []);

  if (isWakingBackend) {
    return (
      <PulseLoader
        message="Setting up backend services..."
        subtext="Waiting for the backend health check..."
        pendingLabel="Checking backend health..."
        showSteps={false}
      />
    );
  }

  return (
    <>
      {error && (
        <p
          role="alert"
          className="fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700 shadow"
        >
          {error}
        </p>
      )}
      {/* <Navbar /> */}
      <Outlet />  
    </>
  );
}