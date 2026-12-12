import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import { ADMIN_NAV_SECTIONS } from "./adminNavConfig";
import "./admin.css";
import "../App.css";

export default function AdminLayout() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="admin-layout">
      <Navbar
        brandTitle="Hospital System"
        brandSubtitle="Admin Portal"
        userInfo={{ name: "Admin", role: "Administrator" }}
        sections={ADMIN_NAV_SECTIONS}
        onLogout={handleLogout}
      />
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}