import { useEffect } from "react";
import { Outlet } from "react-router";
import { wakeBackend } from "./services/api.services";

export default function App() {
  useEffect(() => {
    wakeBackend().catch((error) => {
      console.error("Unable to reach the backend.", error);
    });
  }, []);

  return (
    <>
      {/* <Navbar /> */}
      <Outlet />  
    </>
  );
}