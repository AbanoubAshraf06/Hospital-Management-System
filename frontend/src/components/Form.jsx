import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Form.css";

const INITIAL_LOGIN_DATA = {
  username: "",
  password: "",
};

const INITIAL_REGISTER_DATA = {
  username: "",
  password: "",
  fname: "",
  lname: "",
  email: "",
  phone: "",
  bdate: "",
  gender: "M",
  blood_type: "O+",
  governorate: "",
  city: "",
  street: "",
  emergency_phone: "",
};

function getDate() {
  const date = new Date();
  return date.toLocaleDateString("en-CA");
}

const REGISTER_FIELDS = [
  {
    name: "username",
    label: "Username",
    type: "text",
    required: true,
    maxLength: 30,
  },
  { name: "password", label: "Password", type: "password", required: true },
  {
    name: "fname",
    label: "First Name",
    type: "text",
    required: true,
    maxLength: 30,
  },
  {
    name: "lname",
    label: "Last Name",
    type: "text",
    required: true,
    maxLength: 30,
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    required: false,
    maxLength: 50,
  },
  {
    name: "phone",
    label: "Phone",
    type: "tel",
    required: true,
    maxLength: 11,
    pattern: "01[0125][0-9]{8}",
    title: "Enter a valid Egyptian phone number",
    inputMode: "numeric",
  },
  {
    name: "bdate",
    label: "Birth Date",
    type: "date",
    required: true,
    max: getDate(),
  },
  {
    name: "gender",
    label: "Gender",
    type: "select",
    required: true,
    options: [
      { value: "M", label: "Male" },
      { value: "F", label: "Female" },
    ],
  },
  {
    name: "blood_type",
    label: "Blood Type",
    type: "select",
    required: false,
    options: ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((bt) => ({
      value: bt,
      label: bt,
    })),
  },
  {
    name: "governorate",
    label: "Governorate",
    type: "text",
    required: true,
    maxLength: 50,
  },
  { name: "city", label: "City", type: "text", required: true, maxLength: 50 },
  {
    name: "street",
    label: "Street",
    type: "text",
    required: true,
    maxLength: 50,
  },
  {
    name: "emergency_phone",
    label: "Emergency Phone",
    type: "tel",
    required: false,
    maxLength: 11,
    pattern: "01[0125][0-9]{8}",
    title: "Enter a valid Egyptian phone number",
    inputMode: "numeric",
  },
];

const LOGIN_FIELDS = [
  {
    name: "username",
    label: "Username",
    type: "text",
    required: true,
    maxLength: 30,
  },
  { name: "password", label: "Password", type: "password", required: true },
];

function trimFormData(data, fields) {
  const trimmed = { ...data };
  for (const field of fields) {
    if (field.type !== "password" && typeof trimmed[field.name] === "string") {
      trimmed[field.name] = trimmed[field.name].trim();
    }
  }
  return trimmed;
}

/**
 * Reusable authentication form card supporting 'login' and 'register' modes.
 */
function Form({ mode = "login" }) {
  const isRegister = mode === "register";
  const fields = isRegister ? REGISTER_FIELDS : LOGIN_FIELDS;

  const [loginData, setLoginData] = useState(INITIAL_LOGIN_DATA);
  const [registerData, setRegisterData] = useState(INITIAL_REGISTER_DATA);

  const formData = isRegister ? registerData : loginData;
  const setFormData = isRegister ? setRegisterData : setLoginData;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleBlur = (event) => {
    const { name, type, value, tagName } = event.target;
    if (type === "password" || tagName === "SELECT") return;
    const trimmedValue = value.trim();
    if (trimmedValue !== value) {
      setFormData((prev) => ({
        ...prev,
        [name]: trimmedValue,
      }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isRegister) return;
    const trimmedData = trimFormData(formData, fields);
    setFormData(trimmedData);
    setLoading(true);
    setError("");
    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          username: trimmedData.username,
          password: trimmedData.password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Login failed");
      }
      const accessToken = result.data.access_token;
      const user = result.data.user;
      localStorage.setItem("access_token", accessToken);
      localStorage.setItem("user", JSON.stringify(user));
      console.log("Login successful!");
      console.log("User:", user);
      if (user.role === "admin") {
        navigate("/admin");
      } else if (user.role === "patient") {
        navigate("/patient");
      } else {
        setError("Unknown user role");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div
        className={`auth-card ${isRegister ? "auth-card--register" : "auth-card--login"}`}
      >
        <header className="auth-header">
          <svg
            className="auth-logo"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 12h4l2.5-7 5 14 2.5-7H22" />
          </svg>
          <div>
            <h1 className="auth-title">Hospital Management System</h1>
            <p className="auth-subtitle">Sign in or register as a patient</p>
          </div>
        </header>

        <nav className="auth-tabs" aria-label="Authentication mode">
          <Link
            to="/login"
            className={`auth-tab ${!isRegister ? "auth-tab--active" : ""}`}
            onClick={() => {
              setError("");
            }}
          >
            Login
          </Link>
          <Link
            to="/register"
            className={`auth-tab ${isRegister ? "auth-tab--active" : ""}`}
            onClick={() => {
              setError("");
            }}
          >
            Patient Register
          </Link>
        </nav>

        <form
          className={`auth-form ${isRegister ? "auth-form--grid" : "auth-form--stack"}`}
          onSubmit={handleSubmit}
        >
          {fields.map((field) => (
            <div className="auth-field" key={field.name}>
              <label className="auth-label" htmlFor={field.name}>
                {field.label}
              </label>

              {field.type === "select" ? (
                <select
                  id={field.name}
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  required={field.required}
                  className="auth-input"
                >
                  {field.options.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  value={formData[field.name]}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required={field.required}
                  maxLength={field.maxLength}
                  max={field.max}
                  pattern={field.pattern}
                  title={field.title}
                  inputMode={field.inputMode}
                  className="auth-input"
                />
              )}
            </div>
          ))}
          {!isRegister && <p className="error-message">{error}</p>}
          <button type="submit" className="auth-submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create Patient Account"
                : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Form;
