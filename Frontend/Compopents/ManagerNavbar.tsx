"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ManagerNavbar() {
  const router = useRouter();

  const logout = () => {
    localStorage.clear();
    router.push("/login");
  };

  return (
    <nav
      style={{
        backgroundColor: "#0f172a",
        color: "white",
        padding: "15px 30px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      {/* Left */}
      <h3 style={{ color: "#38bdf8" }}>Manager Dashboard</h3>

      {/* Center Menu */}
      <div style={{ display: "flex", gap: "20px" }}>
        <Link href="/dashboard" style={{ color: "white" }}>Dashboard</Link>
        <Link href="/dashboard/profile" style={{ color: "white" }}>Profile</Link>
        <Link href="/dashboard/agents" style={{ color: "white" }}>Agents</Link>
        <Link href="/dashboard/products" style={{ color: "white" }}>Products</Link>
      </div>

      {/* Right Logout */}
      <button
        onClick={logout}
        style={{
          backgroundColor: "#ef4444",
          color: "white",
          border: "none",
          padding: "8px 15px",
          borderRadius: "6px",
          cursor: "pointer",
        }}
      >
        Logout
      </button>
    </nav>
  );
}
