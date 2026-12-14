import { Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import { ADMIN_NAV_SECTIONS } from "./adminNavConfig";
import "./admin.css";
import "../App.css";

export default function AdminLayout() {
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    // full reload so the route guard cannot redirect to /login first
    window.location.replace("/");
  };

  return (
    <div className="admin-layout">
      <Navbar
        brandTitle="City Care Hospital"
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