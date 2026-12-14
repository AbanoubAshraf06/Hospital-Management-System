import './App.css'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Form from './components/Form'
import Landing from './components/Landing'
import Patient, {
  PatientProfile,
  PatientSessions,
  PatientHealthPackages,
  PatientMyPackages,
  PatientMySessions,
  PatientPharmacy,
  PatientMyMedicines,
  PatientIcu,
  PatientDiscountsPayments,
} from './patient'
import Doctor, {
  DoctorProfile,
  DoctorSessions,
  DoctorBookedPatients,
  DoctorIcuSupervise,
} from './doctor'
import Nurse, {
  NurseProfile,
  NurseAdmissions,
  NurseBloodBank,
} from './nurse'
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
} from './admin'

function ProtectedRoute({ allowedRoles, children }) {
  const { user, isAuthenticated, isCheckingAuth } = useAuth()

  if (isCheckingAuth) {
    return null
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const roleHome = {
      admin: '/admin/profile',
      patient: '/patient/profile',
      doctor: '/doctor/profile',
      nurse: '/nurse/profile',
    }
    return <Navigate to={roleHome[user.role] || '/login'} replace />
  }

  return children
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Form mode="login" />} />
      <Route path="/register" element={<Form mode="register" />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Admin />
          </ProtectedRoute>
        }
      >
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

      <Route
        path="/patient"
        element={
          <ProtectedRoute allowedRoles={['patient']}>
            <Patient />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="profile" replace />} />
        <Route path="profile" element={<PatientProfile />} />
        <Route path="sessions" element={<PatientSessions />} />
        <Route path="health-packages" element={<PatientHealthPackages />} />
        <Route path="my-packages" element={<PatientMyPackages />} />
        <Route path="my-sessions" element={<PatientMySessions />} />
        <Route path="pharmacy" element={<PatientPharmacy />} />
        <Route path="my-medicines" element={<PatientMyMedicines />} />
        <Route path="icu" element={<PatientIcu />} />
        <Route path="discounts-payments" element={<PatientDiscountsPayments />} />
      </Route>

      <Route
        path="/doctor"
        element={
          <ProtectedRoute allowedRoles={['doctor']}>
            <Doctor />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="profile" replace />} />
        <Route path="profile" element={<DoctorProfile />} />
        <Route path="sessions" element={<DoctorSessions />} />
        <Route path="booked-patients" element={<DoctorBookedPatients />} />
        <Route path="icu-supervise" element={<DoctorIcuSupervise />} />
      </Route>

      <Route
        path="/nurse"
        element={
          <ProtectedRoute allowedRoles={['nurse']}>
            <Nurse />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="profile" replace />} />
        <Route path="profile" element={<NurseProfile />} />
        <Route path="admissions" element={<NurseAdmissions />} />
        <Route path="blood-bank" element={<NurseBloodBank />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
