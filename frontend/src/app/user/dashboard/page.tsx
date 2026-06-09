"use client";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import DigitalTicket from "@/components/DigitalTicket";
import BookingWizard from "@/components/BookingWizard";
import Cookies from "js-cookie";
import { Search, SlidersHorizontal } from "lucide-react";

export default function UserDashboard() {
  const [activeTab, setActiveTab] = useState<"tickets" | "orders">("tickets");
  const [ticketSubTab, setTicketSubTab] = useState<"active" | "used" | "expired">("active");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  
  const [tickets, setTickets] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = Cookies.get("token");
        if (!token) return;

        const [ticketsRes, ordersRes] = await Promise.all([
          fetch("http://localhost:5000/api/bookings/my-tickets", { headers: { "Authorization": `Bearer ${token}` } }),
          fetch("http://localhost:5000/api/bookings/my-bookings", { headers: { "Authorization": `Bearer ${token}` } })
        ]);

        if (ticketsRes.ok) setTickets(await ticketsRes.json());
        if (ordersRes.ok) setOrders(await ordersRes.json());
      } catch (err) {
        console.error("Failed to fetch dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getComputedStatus = (ticket: any) => {
    if (ticket.status === 'USED') return 'Used';
    const expiryDate = new Date(ticket.createdAt);
    expiryDate.setDate(expiryDate.getDate() + 7);
    if (new Date() > expiryDate) return 'Expired';
    return 'Active';
  };

  const processedTickets = useMemo(() => {
    return tickets.map(t => ({ ...t, computedStatus: getComputedStatus(t) }))
      .filter(t => t.computedStatus.toLowerCase() === ticketSubTab)
      .filter(t => t.ticketId.toLowerCase().includes(searchQuery.toLowerCase()) || t.ticketType.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
      });
  }, [tickets, ticketSubTab, searchQuery, sortOrder]);

  return (
    <main className="flex-grow bg-slate-900 min-h-screen pt-24 pb-12">
      <Header onBookNow={() => setIsBookingOpen(true)} />
      {isBookingOpen && <BookingWizard onClose={() => setIsBookingOpen(false)} />}
      
      <div className="container mx-auto px-6 max-w-5xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">My Dashboard</h1>
            <p className="text-slate-400">Manage your bookings and digital tickets</p>
          </div>
          <button onClick={() => {
            document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
            window.location.href = "/";
          }} className="btn-outline px-4 py-2 border-red-500/50 text-red-400 hover:bg-red-500/10 hover:border-red-500">
            Logout
          </button>
        </div>

        {/* Main Tabs */}
        <div className="flex gap-2 border-b border-slate-700 mb-8">
          <button 
            onClick={() => setActiveTab("tickets")}
            className={`px-6 py-3 font-medium transition-colors border-b-2 ${activeTab === "tickets" ? "border-cyan-400 text-cyan-400" : "border-transparent text-slate-400 hover:text-slate-200"}`}
          >
            My Tickets
          </button>
          <button 
            onClick={() => setActiveTab("orders")}
            className={`px-6 py-3 font-medium transition-colors border-b-2 ${activeTab === "orders" ? "border-cyan-400 text-cyan-400" : "border-transparent text-slate-400 hover:text-slate-200"}`}
          >
            Order History
          </button>
        </div>

        {/* Content */}
        {activeTab === "tickets" ? (
          <div className="space-y-6">
            
            {/* Tickets Toolbar */}
            <div className="flex flex-col md:flex-row justify-between gap-4 bg-slate-800/50 p-4 rounded-2xl border border-slate-700">
              
              {/* Sub Tabs */}
              <div className="flex gap-2 bg-slate-900/50 p-1 rounded-lg">
                {(['active', 'used', 'expired'] as const).map((tab) => (
                  <button 
                    key={tab}
                    onClick={() => setTicketSubTab(tab)}
                    className={`px-4 py-2 rounded-md text-sm font-semibold capitalize transition-all ${ticketSubTab === tab ? 'bg-cyan-500/20 text-cyan-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Filters & Search */}
              <div className="flex gap-3">
                <div className="relative relative w-full md:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input 
                    type="text" 
                    placeholder="Search ID or Type..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2 pl-9 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div className="relative">
                  <select 
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value as any)}
                    className="appearance-none bg-slate-900 border border-slate-700 rounded-lg py-2 pl-4 pr-10 text-sm text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                  >
                    <option value="newest">Latest Booking</option>
                    <option value="oldest">Oldest Booking</option>
                  </select>
                  <SlidersHorizontal className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={14} />
                </div>
              </div>
            </div>

            {/* Ticket Grid */}
            <div className="grid md:grid-cols-2 gap-8">
              {loading ? (
                <div className="text-slate-400 py-10 w-full col-span-2 text-center">Loading your passes...</div>
              ) : processedTickets.map(ticket => (
                <DigitalTicket key={ticket.id} ticket={{
                  id: ticket.id,
                  ticketId: ticket.ticketId,
                  type: ticket.ticketType,
                  visitDate: ticket.visitDate,
                  status: ticket.computedStatus,
                  totalPersons: ticket.totalPersons,
                  userName: ticket.booking?.user?.fullName,
                  bookingDate: ticket.createdAt,
                  paymentStatus: ticket.paymentStatus
                }} />
              ))}
            </div>
            
            {!loading && processedTickets.length === 0 && (
              <div className="text-center py-24 bg-slate-800/30 rounded-3xl border border-slate-700/50 flex flex-col items-center">
                <div className="w-20 h-20 bg-slate-700/30 rounded-full flex items-center justify-center mb-4">
                  <Search size={32} className="text-slate-500" />
                </div>
                <h3 className="text-xl font-bold text-slate-300 mb-2">No {ticketSubTab} tickets found</h3>
                <p className="text-slate-500 mb-6 max-w-md">You don't have any tickets that match this category or search criteria.</p>
                {ticketSubTab === 'active' && !searchQuery && (
                  <Link href="/" className="btn-primary shadow-[0_0_15px_rgba(6,182,212,0.3)]">Book a New Pass</Link>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-900/50 text-slate-400 text-sm uppercase tracking-wider">
                  <tr>
                    <th className="p-4 font-medium">Order ID</th>
                    <th className="p-4 font-medium">Date</th>
                    <th className="p-4 font-medium">Tickets</th>
                    <th className="p-4 font-medium">Amount</th>
                    <th className="p-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50 text-slate-300">
                  {loading ? (
                    <tr><td colSpan={5} className="p-4 text-center text-slate-500">Loading orders...</td></tr>
                  ) : orders.map(order => (
                    <tr key={order.id} className="hover:bg-slate-700/20 transition-colors">
                      <td className="p-4 font-mono text-cyan-400">{order.bookingId}</td>
                      <td className="p-4">{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td className="p-4">{order.totalPersons}</td>
                      <td className="p-4 font-medium">₹{order.amount}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider border ${
                          order.paymentStatus === 'SUCCESS' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 
                          order.paymentStatus === 'FAILED' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                          'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                        }`}>
                          {order.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
