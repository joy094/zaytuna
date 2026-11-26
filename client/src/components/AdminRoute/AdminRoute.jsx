// src/components/AdminRoute/AdminRoute.jsx

import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/auth";
import axios from "axios";
import { Outlet } from "react-router-dom";
import Redirect from "../Redirect";

const AdminRoute = () => {
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(true);
  const [auth] = useAuth();

  useEffect(() => {
    let isMounted = true;

    const authCheck = async () => {
      try {
        setLoading(true);
        const token = auth?.token;

        if (!token) {
          if (isMounted) {
            setOk(false);
            setLoading(false);
          }
          return;
        }

        // axios ডিফল্ট হেডার নিশ্চিত করা এবং রিকোয়েস্টেও হেডার পাঠানো
        axios.defaults.headers.common["Authorization"] = token;

        const res = await axios.get("/api/v1/auth/admin-auth", {
          headers: {
            Authorization: token,
          },
        });

        if (isMounted) {
          setOk(Boolean(res.data?.ok));
        }
      } catch (error) {
        if (isMounted) {
          setOk(false);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    authCheck();

    return () => {
      isMounted = false;
    };
  }, [auth?.token]);

  if (loading) {
    return (
      <div
        style={{
          minHeight: "60vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "12px",
          color: "#064e3b",
          fontWeight: 500,
        }}
      >
        <div
          style={{
            width: "36px",
            height: "36px",
            border: "4px solid #d1fae5",
            borderTopColor: "#059669",
            borderRadius: "50%",
            animation: "spin 0.8s linear infinite",
          }}
        />
        <span>অ্যাডমিন যাচাই করা হচ্ছে...</span>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return ok ? <Outlet /> : <Redirect path="/login" />;
};

export default AdminRoute;
