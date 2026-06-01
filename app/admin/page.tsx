"use client";

import { useState } from "react";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = () => {
    if (password.trim() === "luxury25!") {
      localStorage.setItem("luxury_admin", "true");

      // Direkt yönlendirme
      window.location.assign("/admin/cars");
    } else {
      setError("Hatalı şifre");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#07101d] px-4">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#111a28] p-8">
        <h1 className="mb-2 text-3xl font-black text-white">
          Admin Girişi
        </h1>

        <p className="mb-6 text-white/60">
          Luxury Car Rental Yönetim Paneli
        </p>

        <input
          type="password"
          placeholder="Şifre"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleLogin();
            }
          }}
          className="w-full rounded-xl border border-white/10 bg-[#0b111b] px-4 py-3 text-white outline-none"
        />

        {error && (
          <p className="mt-3 text-sm text-red-500">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleLogin}
          className="mt-5 w-full rounded-xl bg-[#d7a84f] py-3 font-bold text-black transition hover:opacity-90"
        >
          Giriş Yap
        </button>
      </div>
    </main>
  );
}