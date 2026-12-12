import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import { PATIENT_NAV_SECTIONS } from "./PatientNavConfig";
import "./patient.css";

export default function PatientLayout() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="patient-layout">
      <Navbar
        brandTitle="Hospital System"
        brandSubtitle="Patient Portal"
        userInfo={{ name: "Ahmed Mohamed", role: "Patient" }}
        sections={PATIENT_NAV_SECTIONS}
        onLogout={handleLogout}
      />
      <main className="patient-main">
        <Outlet />
      </main>
    </div>
  );
}