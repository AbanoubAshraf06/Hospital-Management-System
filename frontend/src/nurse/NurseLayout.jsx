import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import { NURSE_NAV_SECTIONS } from "./NurseNavConfig";
import "./nurse.css";

export default function NurseLayout() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    // full reload so the route guard cannot redirect to /login first
    window.location.replace("/");
  };

  return (
    <div className="nurse-layout">
      <Navbar
        brandTitle="City Care Hospital"
        brandSubtitle="Nurse Portal"
        userInfo={{
          name: user?.fullname || user?.username || "Nurse",
          role: "Nurse",
        }}
        sections={NURSE_NAV_SECTIONS}
        onLogout={handleLogout}
      />
      <main className="nurse-main">
        <Outlet />
      </main>
    </div>
  );
}