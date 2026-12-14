import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import { DOCTOR_NAV_SECTIONS } from "./DoctorNavConfig";
import "./doctor.css";

export default function DoctorLayout() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    // full reload so the route guard cannot redirect to /login first
    window.location.replace("/");
  };

  return (
    <div className="doctor-layout">
      <Navbar
        brandTitle="City Care Hospital"
        brandSubtitle="Doctor Portal"
        userInfo={{
          name: user?.fullname || user?.username || "Doctor",
          role: "Doctor",
        }}
        sections={DOCTOR_NAV_SECTIONS}
        onLogout={handleLogout}
      />
      <main className="doctor-main">
        <Outlet />
      </main>
    </div>
  );
}