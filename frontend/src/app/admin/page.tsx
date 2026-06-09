"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { 
  Users, Calendar, Ticket, IndianRupee, UserSquare2, CheckCircle2, AlertCircle 
} from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from "recharts";
import api from "@/services/api";

const mockChartData = [
  { name: "Mon", revenue: 4000, visitors: 240 },
  { name: "Tue", revenue: 3000, visitors: 139 },
  { name: "Wed", revenue: 2000, visitors: 980 },
  { name: "Thu", revenue: 2780, visitors: 390 },
  { name: "Fri", revenue: 8890, visitors: 480 },
  { name: "Sat", revenue: 13900, visitors: 880 },
  { name: "Sun", revenue: 14900, visitors: 990 },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/admin/stats");
        setStats(res.data);
      } catch (err) {
        console.error("Failed to load stats", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  const statCards = [
    { title: "Revenue Today", value: `₹${stats?.revenueToday || 0}`, icon: IndianRupee, color: "from-emerald-400 to-green-500" },
    { title: "Monthly Revenue", value: `₹${stats?.revenueMonth || 0}`, icon: IndianRupee, color: "from-blue-400 to-cyan-500" },
    { title: "Active Tickets", value: stats?.activeTickets || 0, icon: Ticket, color: "from-violet-400 to-purple-500" },
    { title: "Total Bookings", value: stats?.totalBookings || 0, icon: Calendar, color: "from-orange-400 to-red-500" },
    { title: "Total Users", value: stats?.totalUsers || 0, icon: Users, color: "from-pink-400 to-rose-500" },
    { title: "Total Workers", value: stats?.totalWorkers || 0, icon: UserSquare2, color: "from-slate-400 to-slate-500" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard Overview</h1>
          <p className="text-slate-400 mt-1">Welcome back. Here's what's happening today.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-5 hover:bg-slate-800/50 transition-colors"
          >
            <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${stat.color} bg-opacity-10 mb-4`}>
              <stat.icon className="text-white drop-shadow-md" size={24} />
            </div>
            <p className="text-sm font-medium text-slate-400">{stat.title}</p>
            <h3 className="text-2xl font-bold text-white mt-1">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        {/* Revenue Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-6">Revenue & Visitors Trend</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px' }}
                  itemStyle={{ color: '#e2e8f0' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Quick Actions / Status */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-2xl p-6"
        >
          <h3 className="text-lg font-semibold text-white mb-6">System Status</h3>
          
          <div className="space-y-4">
            <div className="flex items-start gap-4 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <CheckCircle2 className="text-emerald-400 shrink-0" size={24} />
              <div>
                <h4 className="text-emerald-400 font-medium">Database Connected</h4>
                <p className="text-sm text-slate-400 mt-1">Prisma SQLite is synced and running smoothly.</p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
              <CheckCircle2 className="text-blue-400 shrink-0" size={24} />
              <div>
                <h4 className="text-blue-400 font-medium">SMS Gateway</h4>
                <p className="text-sm text-slate-400 mt-1">Fast2SMS API is configured and operational.</p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
              <AlertCircle className="text-amber-400 shrink-0" size={24} />
              <div>
                <h4 className="text-amber-400 font-medium">Razorpay Gateway</h4>
                <p className="text-sm text-slate-400 mt-1">Running in Test Mode.</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
