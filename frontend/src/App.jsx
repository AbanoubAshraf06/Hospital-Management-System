import './App.css'
import { Routes, Route, Navigate } from 'react-router-dom'
import Form from './components/Form'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Form mode="login" />} />
      <Route path="/register" element={<Form mode="register" />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
