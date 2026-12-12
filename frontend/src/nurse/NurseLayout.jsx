import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import { NURSE_NAV_SECTIONS } from "./NurseNavConfig";
import "./nurse.css";

export default function NurseLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="nurse-layout">
      <Navbar
        brandTitle="Hospital System"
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