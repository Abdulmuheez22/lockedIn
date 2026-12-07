import { useEffect, useState } from "react";
import axios from "axios";
import { fetchUserData } from "../services/api.services.js";
import AdminDashboard from "./dashboards/AdminDashboard.jsx";
import MemberDashboard from "./dashboards/MemberDashboard.jsx";
import PulseLoader from "./PulseLoader.jsx";

export default function Dashboard() {
  const [role, setRole] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadRole = async () => {
      try {
        const response = await fetchUserData();
        const userRole = response?.userData?.role;

        if (userRole !== "admin" && userRole !== "member") {
          throw new Error("Unable to determine your account role.");
        }

        if (active) setRole(userRole);
      } catch (err) {
        if (!active) return;

        if (axios.isAxiosError(err)) {
          // server replied with an error, or the request never got a reply
          setError(
            err.response?.data?.message ||
              (err.request ? "Network error. Check your connection." : err.message),
          );
        } else {
          setError(err.message || "Unable to load your dashboard.");
        }
      }
    };

    loadRole();

    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <div
        role="alert"
        className="grid min-h-screen place-items-center bg-[#fafafa] px-4 text-center text-sm text-red-700"
      >
        {error}
      </div>
    );
  }

  if (!role) return <PulseLoader message="Loading your dashboard..." />;

  return role === "admin" ? <AdminDashboard /> : <MemberDashboard />;
}