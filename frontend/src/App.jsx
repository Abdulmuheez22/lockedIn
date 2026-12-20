import { useEffect, useState } from "react";
import { Outlet } from "react-router";
import PulseLoader from "./components/PulseLoader";
import { wakeBackend } from "./services/api.services";

export default function App() {
  const [isWakingBackend, setIsWakingBackend] = useState(true);

  useEffect(() => {
    wakeBackend().catch((error) => {
      console.error("Unable to reach the backend.", error);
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
      {/* <Navbar /> */}
      <Outlet />  
    </>
  );
}