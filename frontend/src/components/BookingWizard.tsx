"use client";
import { useState, useEffect } from "react";
import { X, Calendar, Users, Ticket, CreditCard, Tag } from "lucide-react";
import { toast } from "react-toastify";
import Cookies from "js-cookie";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function BookingWizard({ onClose }: { onClose: () => void }) {
  const [ticketTypes, setTicketTypes] = useState<any[]>([]);
  const [maxBookingDays, setMaxBookingDays] = useState(30);
  
  const [step, setStep] = useState(1);
  const [ticketType, setTicketType] = useState<any>(null);
  const [date, setDate] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isFetchingData, setIsFetchingData] = useState(true);

  // Coupon State
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/bookings/settings");
        if (res.ok) {
          const data = await res.json();
          setTicketTypes(data.ticketTypes);
          setMaxBookingDays(data.maxBookingDays);
          if (data.ticketTypes.length > 0) setTicketType(data.ticketTypes[0]);
        }
      } catch (err) {
        console.error("Failed to fetch settings");
      } finally {
        setIsFetchingData(false);
      }
    };
    fetchSettings();
  }, []);

  // Set min/max dates
  const today = new Date().toISOString().split("T")[0];
  const maxDateObj = new Date();
  maxDateObj.setDate(maxDateObj.getDate() + maxBookingDays);
  const maxDate = maxDateObj.toISOString().split("T")[0];

  const subtotal = ticketType ? ticketType.price * quantity : 0;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const finalAmount = subtotal - discountAmount;

  const handleNext = () => {
    if (step === 2 && !date) return toast.error("Please select a visit date");
    setStep(step + 1);
  };

  const applyCoupon = async () => {
    if (!couponCode) return;
    setCouponLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/bookings/verify-coupon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: couponCode,
          quantity,
          subtotal,
          ticketTypeName: ticketType.name
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      setAppliedCoupon(data);
      toast.success("Coupon applied successfully!");
    } catch (err: any) {
      toast.error(err.message);
      setAppliedCoupon(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
  };

  // If user goes back and changes quantity or ticket type, revalidate or drop coupon
  useEffect(() => {
    if (appliedCoupon && step < 3) {
      setAppliedCoupon(null);
      setCouponCode("");
      toast.info("Coupon removed. Please re-apply on the payment step.");
    }
  }, [quantity, ticketType, step]);

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    setLoading(true);
    try {
      const token = Cookies.get("token");
      if (!token) {
        toast.error("Please login to book tickets");
        return;
      }

      const createRes = await fetch("http://localhost:5000/api/bookings/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          ticketType: ticketType.name,
          visitDate: date,
          quantity: quantity,
          totalAmount: finalAmount,
          couponId: appliedCoupon ? appliedCoupon.couponId : null
        })
      });
      
      const orderData = await createRes.json();
      if (!createRes.ok) throw new Error(orderData.error || "Failed to create order");

      if (orderData.mockMode) {
        // Direct booking bypass while awaiting live Razorpay keys
        await verifyPayment({
          razorpay_order_id: orderData.orderId,
          razorpay_payment_id: "direct_booking_bypass",
          razorpay_signature: "direct_booking_bypass"
        }, orderData.bookingId, token);
        return;
      }

      const res = await loadRazorpay();
      if (!res) throw new Error("Razorpay SDK failed to load. Check your connection.");

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "paste_key_here", 
        amount: orderData.amount,
        currency: "INR",
        name: "Aquaxa Water Park",
        description: `Booking for ${ticketType.name}`,
        image: "/assets/wp-content/uploads/2024/04/cropped-Aquatica_Transparent_Logo-1-192x192.png",
        order_id: orderData.orderId,
        handler: async function (response: any) {
          await verifyPayment(response, orderData.bookingId, token);
        },
        prefill: { name: "Guest", email: "guest@example.com", contact: "9999999999" },
        theme: { color: "#06b6d4" }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on("payment.failed", function (response: any) {
        toast.error("Payment Failed: " + response.error.description);
        setLoading(false);
      });
      paymentObject.open();

    } catch (error: any) {
      toast.error(error.message || "Payment initiation failed");
      setLoading(false);
    }
  };

  const verifyPayment = async (response: any, bookingId: string, token: string) => {
    try {
      const verifyRes = await fetch("http://localhost:5000/api/bookings/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ ...response, bookingId })
      });

      const verifyData = await verifyRes.json();
      if (verifyRes.ok) {
        toast.success("Payment Successful! Tickets Generated.");
        onClose();
        window.location.href = "/user/dashboard";
      } else {
        throw new Error(verifyData.error || "Verification Failed");
      }
    } catch (err: any) {
      toast.error(err.message || "Payment verification failed");
      setLoading(false);
    }
  };

  if (isFetchingData) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white/60 backdrop-blur-md">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white/90 backdrop-blur-xl border border-white/60 rounded-3xl max-w-4xl w-full relative shadow-2xl overflow-hidden flex flex-col md:flex-row my-auto max-h-[90vh]">
        <button onClick={onClose} className="absolute top-4 right-4 z-20 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full p-2 transition-colors">
          <X size={20} />
        </button>
        
        {/* Progress Sidebar */}
        <div className="bg-gradient-to-br from-cyan-50 to-teal-100 p-6 md:p-8 md:w-1/3 flex flex-row md:flex-col justify-between md:justify-center border-b md:border-b-0 md:border-r border-cyan-200/50">
          <h2 className="hidden md:block text-3xl font-heading font-bold text-slate-800 mb-8">Book Tickets</h2>
          <div className="flex md:flex-col w-full md:w-auto justify-between md:justify-start gap-2 md:gap-6">
            {[
              { num: 1, label: "Pass", icon: Ticket },
              { num: 2, label: "Date", icon: Calendar },
              { num: 3, label: "Pay", icon: CreditCard }
            ].map((s) => (
              <div key={s.num} className={`flex items-center gap-2 md:gap-4 ${step >= s.num ? "text-cyan-600" : "text-slate-400"}`}>
                <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center border-2 ${step >= s.num ? "border-cyan-500 bg-white shadow-md shadow-cyan-500/20" : "border-slate-300 bg-white/50"}`}>
                  <s.icon size={16} className="md:w-[18px] md:h-[18px]" />
                </div>
                <span className={`font-bold text-sm md:text-base ${step === s.num ? "block" : "hidden md:block"}`}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6 md:p-10 md:w-2/3 flex flex-col justify-between overflow-y-auto flex-1">
          
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
              <h3 className="text-2xl font-heading font-bold text-slate-800 mb-6">Choose Your Pass</h3>
              {ticketTypes.map(t => (
                <div 
                  key={t.id}
                  onClick={() => setTicketType(t)}
                  className={`p-5 rounded-2xl border-2 cursor-pointer transition-all ${ticketType?.id === t.id ? "border-cyan-500 bg-cyan-50 shadow-md" : "border-slate-200 hover:border-cyan-300 hover:bg-slate-50"}`}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold text-lg text-slate-800">{t.name}</span>
                    <span className="text-cyan-600 font-black text-xl">₹{t.price}</span>
                  </div>
                  {t.description && <p className="text-sm text-slate-500">{t.description}</p>}
                </div>
              ))}
              {ticketTypes.length === 0 && <p className="text-slate-500 text-center py-8">No tickets available.</p>}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <h3 className="text-2xl font-heading font-bold text-slate-800 mb-6">When are you visiting?</h3>
              
              <div>
                <label className="block text-slate-600 font-bold text-sm mb-2">Select Date (Max {maxBookingDays} days advance)</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-3.5 text-cyan-500" size={20} />
                  <input 
                    type="date" 
                    min={today}
                    max={maxDate}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 outline-none shadow-sm transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold text-sm mb-2">Number of People</label>
                <div className="relative">
                  <Users className="absolute left-4 top-3.5 text-cyan-500" size={20} />
                  <input 
                    type="number" 
                    min="1"
                    max="50"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 text-slate-800 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 outline-none shadow-sm transition-all font-bold text-lg"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <h3 className="text-2xl font-heading font-bold text-slate-800 mb-2">Order Summary</h3>
              
              {/* Coupon Section */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                {!appliedCoupon ? (
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-3.5 text-slate-400" size={18} />
                      <input 
                        type="text" 
                        value={couponCode}
                        onChange={e => setCouponCode(e.target.value.toUpperCase())}
                        placeholder="Enter Coupon Code"
                        className="w-full bg-white border border-slate-200 text-slate-800 rounded-xl py-3 pl-10 pr-4 outline-none font-mono focus:border-cyan-500 focus:ring-2 focus:ring-cyan-200 transition-all shadow-sm"
                      />
                    </div>
                    <button 
                      onClick={applyCoupon}
                      disabled={couponLoading || !couponCode}
                      className="bg-slate-800 hover:bg-slate-700 text-white px-5 rounded-xl font-bold disabled:opacity-50 transition-colors shadow-md"
                    >
                      Apply
                    </button>
                  </div>
                ) : (
                  <div className="flex justify-between items-center bg-green-50 border border-green-200 p-4 rounded-xl">
                    <div>
                      <span className="text-green-700 font-bold font-mono block text-lg">{appliedCoupon.code}</span>
                      <span className="text-sm text-green-600 font-medium">Coupon applied successfully!</span>
                    </div>
                    <button onClick={removeCoupon} className="text-red-500 hover:text-red-600 text-sm font-bold bg-white px-3 py-1.5 rounded-lg border border-red-100 shadow-sm">Remove</button>
                  </div>
                )}
              </div>

              {/* Receipt */}
              <div className="bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl p-6 space-y-4 shadow-xl shadow-cyan-500/20 text-white">
                <div className="flex justify-between text-base font-medium text-cyan-50">
                  <span>Ticket ({quantity}x {ticketType.name})</span>
                  <span>₹{subtotal}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-base font-bold text-green-300">
                    <span>Discount</span>
                    <span>- ₹{discountAmount}</span>
                  </div>
                )}
                <hr className="border-cyan-400/50 my-2" />
                <div className="flex justify-between text-2xl">
                  <span className="font-bold">Total Amount</span>
                  <span className="font-black">₹{finalAmount}</span>
                </div>
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="flex justify-between mt-8 pt-6 border-t border-slate-100">
            {step > 1 ? (
              <button onClick={() => setStep(step - 1)} className="px-6 py-3 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors font-bold">Back</button>
            ) : <div></div>}
            
            {step < 3 ? (
              <button onClick={handleNext} disabled={!ticketType} className="btn-primary w-full max-w-[200px] ml-auto disabled:opacity-50">
                Continue
              </button>
            ) : (
              <button onClick={handlePayment} disabled={loading} className="btn-accent w-full ml-4 font-bold text-lg">
                {loading ? "Processing..." : `Confirm Booking`}
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
