import Link from "next/link";
import Image from "next/image";

export default function Header({ logo }: { logo: string }) {
  return (
    <nav
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "15px 30px",
        background: "linear-gradient(90deg, #0f172a, #1e293b)",
        color: "white",
        boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
      }}
    >
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <Image src={logo} alt="Logo" width={45} height={45} />
        <span style={{ fontSize: "22px", fontWeight: "bold", color: "#38bdf8" }}>
          AgriMarket
        </span>
      </div>

      {/* Menu */}
      <ul style={{ listStyle: "none", display: "flex", gap: "25px", margin: 0 }}>
        <li>
          <Link href="/" style={{ color: "white", textDecoration: "none" }}>
            Home
          </Link>
        </li>
        <li>
          <Link href="/login" style={{ color: "white", textDecoration: "none" }}>
            Login
          </Link>
        </li>
        <li>
          <Link
            href="/register"
            style={{ color: "white", textDecoration: "none" }}
          >
            Register
          </Link>
        </li>
      </ul>

      {/* Button */}
      <Link href="/login">
        <button
          style={{
            backgroundColor: "#22c55e",
            color: "white",
            border: "none",
            padding: "8px 18px",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Get Started
        </button>
      </Link>
    </nav>
  );
}
