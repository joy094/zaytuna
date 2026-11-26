// client/src/components/pages/LoginPage.jsx

import React, { useState } from "react";
import Layout from "./Layout";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/auth";
import { GoogleLogin } from "@react-oauth/google";
// import "./LoginPage.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const [auth, setAuth] = useAuth();

  // আগের পেজের পাথ সঠিকভাবে বের করা
  const redirectTarget =
    typeof location.state === "string"
      ? location.state
      : location.state?.from || "/";

  const isFromAdmission =
    typeof redirectTarget === "string" && redirectTarget.includes("/admission");

  // ১. ম্যানুয়াল (ইমেইল ও পাসওয়ার্ড) লগইন হ্যান্ডলার
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("/api/v1/auth/login", {
        email,
        password,
      });
      if (res.data?.success) {
        toast.success("Login successful");
        setAuth({ ...auth, user: res.data.user, token: res.data.token });
        localStorage.setItem("auth", JSON.stringify(res.data));
        setTimeout(() => navigate(redirectTarget, { replace: true }), 800);
      } else {
        toast.error(res.data?.message || "Login failed");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Something went wrong");
    }
  };

  // ২. গুগল অথেন্টিকেশন হ্যান্ডলার (Google Auth Login Logic)
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res = await axios.post("/api/v1/auth/google-login", {
        idToken: credentialResponse.credential,
      });

      if (res.data?.success) {
        toast.success("Google Login successful!");
        setAuth({ ...auth, user: res.data.user, token: res.data.token });
        localStorage.setItem("auth", JSON.stringify(res.data));
        navigate(redirectTarget, { replace: true });
      } else {
        toast.error(res.data?.message || "Google Login failed");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Google Login failed");
    }
  };

  return (
    <Layout title="Login - Madrasatuz Zaytuna">
      <div className="auth-container">
        <form className="auth-form" onSubmit={handleSubmit}>
          <h1>Login</h1>

          {/* অ্যাপ্লিকেশন থেকে রিডাইরেক্ট হয়ে এলে স্পষ্ট সতর্কবার্তা */}
          {isFromAdmission && (
            <div
              role="alert"
              style={{
                backgroundColor: "#fef3c7",
                color: "#92400e",
                border: "1px solid #f59e0b",
                borderRadius: "8px",
                padding: "10px 14px",
                marginBottom: "16px",
                fontSize: "14px",
                fontWeight: "500",
                textAlign: "center",
              }}
            >
              অ্যাপ্লিকেশনের জন্য লগইন করতে হবে অবশ্যই।
            </div>
          )}

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" className="btn-primary">
            Login
          </button>

          <button
            type="button"
            className="btn-link"
            onClick={() => navigate("/fogot-password")}
          >
            Forgot Password?
          </button>

          {/* OR Divider */}
          <div className="login-divider">
            <span>OR</span>
          </div>

          {/* =========================================
              Google Login Component
          ========================================= */}
          <div
            className="google-btn-wrapper"
            style={{ display: "flex", justifyContent: "center", width: "100%" }}
          >
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => toast.error("Google Sign-In was unsuccessful")}
              useOneTap
            />
          </div>
          {/* ========================================= */}

          {/* রেজিস্ট্রেশন লিংক */}
          <div style={{ marginTop: "20px", textAlign: "center" }}>
            <p style={{ fontSize: "14px", color: "#666", marginBottom: "0" }}>
              Don't have an account?{" "}
              <span
                onClick={() => navigate("/register")}
                style={{
                  color: "#059669",
                  fontWeight: "bold",
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                Register Here
              </span>
            </p>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default Login;
