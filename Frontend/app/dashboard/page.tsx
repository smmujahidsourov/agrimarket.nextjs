"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "@/lib/axios";

enum AgentStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
}

interface ManagerProfile {
  id?: string;
  fullName: string;
  username: string;
  email: string;
  phone?: string;
  region?: string;
}

interface Agent {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  status: AgentStatus;
  products?: any[];
  managerId?: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ManagerProfile | null>(null);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const profileRes = await axios.get("/manager/me/profile");

      const agentsRes = await axios.get("/manager/me/myagents");

      console.log("Profile data:", profileRes.data);
      console.log("Agents data:", agentsRes.data);

      setProfile(profileRes.data);
      setAgents(agentsRes.data || []);
    } catch (err: any) {
      console.error("Dashboard error:", err);
      console.error("Error response:", err.response?.data);
      setError("Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg">{error}</p>
        </div>
      </div>
    );
  }

  const activeAgents = agents.filter(a => a.status === AgentStatus.ACTIVE).length;
  const inactiveAgents = agents.length - activeAgents;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">

        <div className="bg-gradient-to-r from-green-600 to-green-800 text-white rounded-lg p-8 mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, {profile?.fullName}!
          </h1>
        </div>

        
        <div className="grid md:grid-cols-4 gap-6 mb-8">

          <StatCard title="Total Agents" value={agents.length} color="green" />
          <StatCard title="Active Agents" value={activeAgents} color="blue" />
          <StatCard title="Inactive Agents" value={inactiveAgents} color="yellow" />
          <StatCard title="Region" value={profile?.region || "N/A"} color="purple" />

        </div>

        
        <div className="grid lg:grid-cols-3 gap-8">

          
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-6">Manager Profile</h2>
            <div className="space-y-4">
              <Info label="Full Name" value={profile?.fullName || "N/A"} />
              <Info label="Username" value={profile?.username || "N/A"} />
              <Info label="Email" value={profile?.email || "N/A"} />
              <Info label="Phone" value={profile?.phone || "N/A"} />
              <Info label="Region" value={profile?.region || "N/A"} />
            </div>

            <Link
              href="/dashboard/profile/edit"
              className="mt-6 block w-full text-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-700"
            >
              Change Phone or Name
            </Link>
          </div>

         
          <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">My Agents</h2>
              <Link
                href="/dashboard/createagents"
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Add Agent
              </Link>
            </div>

            {agents.length === 0 ? (
              <p className="text-gray-600 text-center py-10">No agents yet</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table border={1} cellPadding={8} cellSpacing={0} style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f5f5f5' }}>
                      <th align="left" style={{ padding: '10px', borderBottom: '2px solid #ddd' }}>ID</th>
                      <th align="left" style={{ padding: '10px', borderBottom: '2px solid #ddd' }}>Name</th>
                      <th align="left" style={{ padding: '10px', borderBottom: '2px solid #ddd' }}>Email</th>
                      <th align="left" style={{ padding: '10px', borderBottom: '2px solid #ddd' }}>Phone</th>
                      <th align="left" style={{ padding: '10px', borderBottom: '2px solid #ddd' }}>Products</th>
                      <th align="left" style={{ padding: '10px', borderBottom: '2px solid #ddd' }}>Status</th>
                      <th align="center" style={{ padding: '10px', borderBottom: '2px solid #ddd' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agents.map(agent => (
                      <tr key={agent.id} style={{ borderBottom: '1px solid #ddd' }}>
                        <td style={{ padding: '10px' }}>{agent.id}</td>
                        <td style={{ padding: '10px' }}>{agent.fullName}</td>
                        <td style={{ padding: '10px' }}>{agent.email}</td>
                        <td style={{ padding: '10px' }}>{agent.phone}</td>
                        <td style={{ padding: '10px' }}>{agent.products?.length || 0}</td>
                        <td style={{ padding: '10px' }}>
                          <span style={{
                            padding: '4px 8px',
                            backgroundColor: agent.status === 'active' ? '#d4edda' : '#fff3cd',
                            color: agent.status === 'active' ? '#155724' : '#856404',
                            border: `1px solid ${agent.status === 'active' ? '#c3e6cb' : '#ffeeba'}`,
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 'bold'
                          }}>
                            {agent.status || 'inactive'}
                          </span>
                        </td>
                        <td align="center" style={{ padding: '10px' }}>
                          <Link
                            href={"/dashboard/agents/update/" + agent.id}
                            style={{
                              padding: '6px 12px',
                              backgroundColor: '#007bff',
                              color: 'white',
                              textDecoration: 'none',
                              borderRadius: '4px',
                              fontSize: '12px',
                              display: 'inline-block'
                            }}
                          >
                            Edit
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold mb-6">Quick Actions</h2>

          <div className="grid md:grid-cols-3 gap-4">

            <QuickLink href="/dashboard/createagents" label="Add Agent" />
            <QuickLink href="/dashboard/agents" label="View Agents" />
            <QuickLink href="/dashboard/profile/edit" label="Edit Profile" />
            

          </div>
        </div>

      </div>
    </div>
  );
}



function StatCard({ title, value, color }: any) {
  const colors:any = {
    green: "bg-green-100 text-green-700",
    blue: "bg-blue-100 text-blue-700",
    yellow: "bg-yellow-100 text-yellow-700",
    purple: "bg-purple-100 text-purple-700",
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <p className="text-sm text-gray-600">{title}</p>
      <p className={`text-3xl font-bold`}>{value}</p>
    </div>
  );
}

function Info({ label, value }: any) {
  return (
    <div>
      <p className="text-sm text-gray-600">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}

function QuickLink({ href, label }: any) {
  return (
    <Link
      href={href}
      className="flex items-center justify-center p-4 border rounded-lg hover:border-green-600 hover:shadow-md transition"
    >
      {label}
    </Link>
  );
}
