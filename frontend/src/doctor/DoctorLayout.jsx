import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import { DOCTOR_NAV_SECTIONS } from "./DoctorNavConfig";
import "./doctor.css";

export default function DoctorLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="doctor-layout">
      <Navbar
        brandTitle="Hospital System"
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