"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "@/lib/axios";
import { AxiosError } from "axios";
import Loading from "@/app/loading";

interface Agent {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  address?: string;
  age?: number;
  nidNumber?: string;
  experience?: string;
  bio?: string;
  status: "active" | "inactive";
  products?: any[];
  manager?: {
    id: number;
    fullName: string;
    username: string;
    email: string;
  };
  managerId?: string;
}

export default function ViewAgentsPage() {
  const router = useRouter();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  useEffect(() => {
    async function fetchAgents() {
      try {
        const response = await axios.get<Agent[]>("/manager/me/myagents");
        console.log("Agents data:", response.data);
        setAgents(response.data || []);
      } catch (err) {
        setError((err as AxiosError).message);
      } finally {
        setLoading(false);
      }
    }

    fetchAgents();
  }, [router]);

  const filteredAgents = useMemo(() => {
    let filtered = agents;

    if (searchTerm) {
      filtered = filtered.filter(agent =>
        agent.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        agent.phone.includes(searchTerm)
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(agent => agent.status === statusFilter);
    }

    return filtered;
  }, [agents, searchTerm, statusFilter]);

  const stats = useMemo(() => ({
    total: agents.length,
    active: agents.filter(a => a.status === "active").length,
    inactive: agents.filter(a => a.status === "inactive").length
  }), [agents]);

  const handleDelete = async (agentId: number) => {
    if (!confirm("Are you sure you want to delete this agent?")) {
      return;
    }

    try {
      await axios.delete("/agent/deleteagent/" + agentId);

      setAgents(agents.filter(a => a.id !== agentId));
      alert("Agent deleted successfully!");
    } catch (err: any) {
      console.error("Error deleting agent:", err);
      alert("Failed to delete agent");
    }
  };

  const handleStatusToggle = async (agentId: number, currentStatus: string) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";

    try {
      await axios.patch("/agent/updateagent?id=" + agentId, { status: newStatus });

      setAgents(agents.map(a =>
        a.id === agentId ? { ...a, status: newStatus as "active" | "inactive" } : a
      ));

      alert(`Agent ${newStatus === "active" ? "activated" : "deactivated"} successfully!`);
    } catch (err: any) {
      console.error("Error updating agent status:", err);
      alert("Failed to update agent status");
    }
  };

  if (loading) {
    return (
      <Loading />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
         
        <div className="mb-6">
          <Link href="/dashboard" className="text-green-600 hover:text-green-700 flex items-center gap-2 mb-4">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </Link>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">All Agents</h1>
            </div>
            <Link
              href="/dashboard/createagents"
              className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add New Agent
            </Link>
          </div>
        </div>

         
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
                Search Agents
              </label>
              <div className="relative">
                <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  id="search"
                  type="text"
                  placeholder="Search by name, email, or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-gray-900"
                />
              </div>
            </div>

            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                Filter by Status
              </label>
              <select
                id="status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-gray-900"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          
          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-blue-600 font-medium">Total Agents</p>
              <p className="text-2xl font-bold text-blue-700">{stats.total}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-sm text-green-600 font-medium">Active</p>
              <p className="text-2xl font-bold text-green-700">{stats.active}</p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4">
              <p className="text-sm text-yellow-600 font-medium">Inactive</p>
              <p className="text-2xl font-bold text-yellow-700">{stats.inactive}</p>
            </div>
          </div>
        </div>

        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        
        {filteredAgents.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <p className="text-gray-600 text-lg">No agents found</p>
            <p className="text-gray-500 text-sm mt-2">
              {searchTerm ? "Try adjusting your search criteria" : "Create your first agent to get started"}
            </p>
          </div>
        ) : (
          <div style={{ backgroundColor: 'white', padding: '20px', border: '1px solid #ddd' }}>
            <table border={1} cellPadding={10} cellSpacing={0} style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f5f5f5' }}>
                  <th align="left" style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>ID</th>
                  <th align="left" style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Name</th>
                  <th align="left" style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Email</th>
                  <th align="left" style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Phone</th>
                  <th align="left" style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Address</th>
                  <th align="left" style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Age</th>
                  <th align="left" style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Products</th>
                  <th align="left" style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Status</th>
                  <th align="center" style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAgents.map((agent) => (
                  <tr key={agent.id} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '12px' }}>{agent.id}</td>
                    <td style={{ padding: '12px' }}>{agent.fullName}</td>
                    <td style={{ padding: '12px' }}>{agent.email}</td>
                    <td style={{ padding: '12px' }}>{agent.phone}</td>
                    <td style={{ padding: '12px' }}>{agent.address || 'N/A'}</td>
                    <td style={{ padding: '12px' }}>{agent.age || 'N/A'}</td>
                    <td style={{ padding: '12px' }}>{agent.products?.length || 0}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{
                        padding: '4px 8px',
                        backgroundColor: agent.status === 'active' ? '#d4edda' : '#fff3cd',
                        color: agent.status === 'active' ? '#155724' : '#856404',
                        border: `1px solid ${agent.status === 'active' ? '#c3e6cb' : '#ffeeba'}`,
                        borderRadius: '4px',
                        fontSize: '12px',
                        fontWeight: 'bold'
                      }}>
                        {agent.status?.toUpperCase() || 'INACTIVE'}
                      </span>
                    </td>
                    <td align="center" style={{ padding: '12px' }}>
                      <Link
                        href={`/dashboard/agents/update/${agent.id}`}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: '#007bff',
                          color: 'white',
                          textDecoration: 'none',
                          borderRadius: '4px',
                          fontSize: '12px',
                          marginRight: '5px',
                          display: 'inline-block'
                        }}
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleStatusToggle(agent.id, agent.status)}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: agent.status === 'active' ? '#ffc107' : '#28a745',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          fontSize: '12px',
                          cursor: 'pointer',
                          marginRight: '5px'
                        }}
                      >
                        {agent.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => handleDelete(agent.id)}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: '#dc3545',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          fontSize: '12px',
                          cursor: 'pointer'
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
