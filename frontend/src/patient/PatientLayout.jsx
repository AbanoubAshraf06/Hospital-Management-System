import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import { PATIENT_NAV_SECTIONS } from "./PatientNavConfig";
import "./patient.css";

export default function PatientLayout() {
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    // full reload so the route guard cannot redirect to /login first
    window.location.replace("/");
  };

  return (
    <div className="patient-layout">
      <Navbar
        brandTitle="City Care Hospital"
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