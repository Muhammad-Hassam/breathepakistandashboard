"use client";
import { useEffect, useState } from "react";
import LoginPage from "@/components/Login";
import Dashboard from "@/components/Dashboard";

export default function Page() {
  const [user, setUser] = useState(null);
  useEffect(() => {
    const savedUser = localStorage.getItem("bp_user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("bp_user");
    setUser(null);
  };

  return (
    <>
      <style>{`
        @keyframes fadeIn  { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in  { animation: fadeIn  0.15s ease; }
        .animate-slide-up { animation: slideUp 0.22s ease; }
      `}</style>
      {user ? (
        <Dashboard handleLogout={handleLogout} />
      ) : (
        <LoginPage onLogin={() => setUser(true)} />
      )}
    </>
  );
}
