# Hospital Management System — API Endpoints

Total Endpoints: **120**

---

## 1. Auth / Public (All Users) — 4 endpoints

Base path: `/api/auth`

- `POST /api/auth/login`
- `POST /api/auth/register`
- `POST /api/auth/logout`
- `POST /api/auth/refresh`

---

## 2. Patient — 28 endpoints

Base path: `/api/patient`

### Profile & Medical Record
- `GET /api/patient/profile`
- `PATCH /api/patient/profile`
- `PATCH /api/patient/profile/password`
- `GET /api/patient/insurance`
- `GET /api/patient/medical-record`

### Medicines & Medicine Orders
- `GET /api/patient/medicines`
- `GET /api/patient/medicine-orders`
- `POST /api/patient/medicine-orders`
- `DELETE /api/patient/medicine-orders/:medicineId/:orderTime`

### Health Packages & Package Orders
- `GET /api/patient/health-packages`
- `POST /api/patient/health-packages/:packageId/purchase`
- `GET /api/patient/package-orders`
- `DELETE /api/patient/package-orders/:packageId/:orderTime`

### ICU Admissions
- `GET /api/patient/icu-admissions`
- `GET /api/patient/icu-admissions/:admitId`

### Payments & Discounts
- `GET /api/patient/payments`
- `GET /api/patient/payments/summary`
- `GET /api/patient/discounts`
- `GET /api/patient/discounts/settings`

### Sessions, Prescriptions & Feedback
- `GET /api/patient/sessions`
- `GET /api/patient/sessions/available`
- `POST /api/patient/sessions/:doctorId/:startTime/book`
- `DELETE /api/patient/sessions/:doctorId/:startTime`
- `GET /api/patient/sessions/:doctorId/:startTime/prescription`
- `GET /api/patient/sessions/:doctorId/:startTime/feedback`
- `POST /api/patient/sessions/:doctorId/:startTime/feedback`
- `PATCH /api/patient/sessions/:doctorId/:startTime/feedback`
- `DELETE /api/patient/sessions/:doctorId/:startTime/feedback`

---

## 3. Doctor — 17 endpoints

Base path: `/api/doctor`

### Profile
- `GET /api/doctor/profile`
- `PATCH /api/doctor/profile`
- `PATCH /api/doctor/profile/password`

### Sessions, Patient Medical Records, Prescriptions & Feedback
- `GET /api/doctor/sessions`
- `GET /api/doctor/sessions/:startTime/patient`
- `PATCH /api/doctor/sessions/:startTime/patient`
- `GET /api/doctor/sessions/:startTime/feedback`
- `GET /api/doctor/sessions/:startTime/prescription`
- `PUT /api/doctor/sessions/:startTime/prescription`

### Medicines
- `GET /api/doctor/medicines`

### ICU Rooms & Admissions
- `GET /api/doctor/icu-rooms`
- `POST /api/doctor/sessions/:startTime/icu-admissions`
- `GET /api/doctor/icu-admissions`
- `GET /api/doctor/icu-admissions/:admitId`
- `PATCH /api/doctor/icu-admissions/:admitId/severity`

### Blood Requests
- `POST /api/doctor/icu-admissions/:admitId/blood-requests`
- `PATCH /api/doctor/blood-requests/:requestId/cancel`

---

## 4. Nurse — 13 endpoints

Base path: `/api/nurse`

### Profile
- `GET /api/nurse/profile`
- `PATCH /api/nurse/profile`
- `PATCH /api/nurse/profile/password`

### Blood Bank
- `GET /api/nurse/blood-bags`
- `POST /api/nurse/blood-bags`

### ICU Admissions
- `GET /api/nurse/admissions`
- `PATCH /api/nurse/admissions/:admitId/discharge`

### Vital Signs
- `GET /api/nurse/admissions/:admitId/vital-signs`
- `POST /api/nurse/admissions/:admitId/vital-signs`
- `GET /api/nurse/admissions/:admitId/vital-signs/:readingTime`
- `PATCH /api/nurse/admissions/:admitId/vital-signs/:readingTime`

### Blood Requests
- `GET /api/nurse/blood-requests`
- `PATCH /api/nurse/blood-requests/:requestId/fulfill`

---

## 5. Admin — 58 endpoints

Base path: `/api/admin`

### Statistics
- `GET /api/admin/statistics`

### Profile
- `GET /api/admin/profile`
- `PATCH /api/admin/profile`
- `PATCH /api/admin/profile/password`

### Accounts Management
- `GET /api/admin/accounts`
- `POST /api/admin/accounts`
- `PATCH /api/admin/accounts/:userId/password`
- `DELETE /api/admin/accounts/:userId`

### Patients Management
- `GET /api/admin/patients`
- `GET /api/admin/patients/:patientId`
- `PUT /api/admin/patients/:patientId/insurance`
- `DELETE /api/admin/patients/:patientId/insurance`

### Insurance Management
- `GET /api/admin/insurance`
- `POST /api/admin/insurance`
- `PATCH /api/admin/insurance/:insuranceId`
- `DELETE /api/admin/insurance/:insuranceId`

### Doctors Management
- `GET /api/admin/doctors`
- `GET /api/admin/doctors/:doctorId`
- `PATCH /api/admin/doctors/:doctorId`

### Departments Management
- `GET /api/admin/departments`
- `POST /api/admin/departments`
- `GET /api/admin/departments/:departmentId/doctors`
- `PATCH /api/admin/departments/:departmentId`
- `DELETE /api/admin/departments/:departmentId`

### Medicines & Medicine Orders Management
- `GET /api/admin/medicines`
- `POST /api/admin/medicines`
- `PATCH /api/admin/medicines/:medicineId`
- `GET /api/admin/medicine-orders/unpaid`
- `PATCH /api/admin/medicine-orders/:patientId/:medicineId/:orderTime/pay`

### Nurses Management
- `GET /api/admin/nurses`
- `GET /api/admin/nurses/:nurseId`
- `PATCH /api/admin/nurses/:nurseId`

### ICU Rooms & Admissions
- `GET /api/admin/icu-rooms`
- `POST /api/admin/icu-rooms`
- `PATCH /api/admin/icu-rooms/:roomId`
- `DELETE /api/admin/icu-rooms/:roomId`
- `GET /api/admin/icu-admissions`
- `GET /api/admin/icu-admissions/:admitId`

### Clinics Management
- `GET /api/admin/clinics`
- `GET /api/admin/clinics/available-doctors`
- `POST /api/admin/clinics`
- `PATCH /api/admin/clinics/:clinicId`
- `DELETE /api/admin/clinics/:clinicId`

### Sessions Management
- `GET /api/admin/sessions`
- `POST /api/admin/sessions`
- `PATCH /api/admin/sessions/:doctorId/:startTime`
- `DELETE /api/admin/sessions/:doctorId/:startTime`
- `PATCH /api/admin/sessions/:doctorId/:startTime/pay`

### Health Packages & Package Orders Management
- `GET /api/admin/health-packages`
- `POST /api/admin/health-packages`
- `PATCH /api/admin/health-packages/:packageId`
- `DELETE /api/admin/health-packages/:packageId`
- `GET /api/admin/package-orders/unpaid`
- `PATCH /api/admin/package-orders/:patientId/:packageId/:orderTime/pay`

### Payments & Discounts
- `GET /api/admin/payments`
- `GET /api/admin/discounts`
- `GET /api/admin/discounts/:type`
- `PATCH /api/admin/discounts/:type`
