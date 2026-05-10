import ManagerNavbar from "@/Compopents/ManagerNavbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ManagerNavbar />
      <main style={{ padding: "20px" }}>{children}</main>
    </>
  );
}
