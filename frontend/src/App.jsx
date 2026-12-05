import './App.css'
import { Routes, Route, Navigate } from 'react-router-dom'
import Form from './components/Form'
import Admin, {
  AdminProfile,
  AdminStatistics,
  AdminAccounts,
  AdminPatients,
  AdminDoctors,
  AdminNurses,
  AdminDepartments,
  AdminClinics,
  AdminSessions,
  AdminMedicines,
  AdminInsurance,
  AdminHealthPackages,
  AdminIcuRooms,
  AdminIcuAdmissions,
  AdminPayments,
  AdminDiscounts,
} from './components/admin'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/profile" replace />} />
      <Route path="/login" element={<Form mode="login" />} />
      <Route path="/register" element={<Form mode="register" />} />

      <Route path="/admin" element={<Admin />}>
        <Route index element={<Navigate to="profile" replace />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="statistics" element={<AdminStatistics />} />
        <Route path="accounts" element={<AdminAccounts />} />
        <Route path="patients" element={<AdminPatients />} />
        <Route path="doctors" element={<AdminDoctors />} />
        <Route path="nurses" element={<AdminNurses />} />
        <Route path="departments" element={<AdminDepartments />} />
        <Route path="clinics" element={<AdminClinics />} />
        <Route path="sessions" element={<AdminSessions />} />
        <Route path="medicines" element={<AdminMedicines />} />
        <Route path="insurance" element={<AdminInsurance />} />
        <Route path="health-packages" element={<AdminHealthPackages />} />
        <Route path="icu-rooms" element={<AdminIcuRooms />} />
        <Route path="icu-admissions" element={<AdminIcuAdmissions />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="discounts" element={<AdminDiscounts />} />
      </Route>

      <Route path="*" element={<Navigate to="/admin/profile" replace />} />
    </Routes>
  )
}

export default App
