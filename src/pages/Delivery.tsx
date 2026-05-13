import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  CreditCard, 
  CheckCircle2, 
  ChevronRight, 
  Zap, 
  ShieldCheck, 
  Leaf, 
  ArrowRight,
  Sparkles,
  Timer,
  Wallet
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useSubscription, type MealSubscription } from "@/lib/subscriptionStore";
import Navbar from "@/components/Navbar";

const MEAL_PLANS = [
  {
    id: "wellness",
    name: "Premium Wellness",
    desc: "Optimized nutrition for high-performance lifestyle.",
    pricePerDay: 499,
    benefits: ["Organic ingredients", "Customized menu", "4 meals + snacks", "Nutritionist consultation"],
    accent: "from-emerald-500 to-teal-600",
  },
  {
    id: "muscle",
    name: "Muscle Builder",
    desc: "High protein meals focused on strength and recovery.",
    pricePerDay: 599,
    benefits: ["Extra lean protein", "Performance macros", "Pre-workout snacks", "Recovery analysis"],
    accent: "from-blue-500 to-indigo-600",
  },
  {
    id: "keto",
    name: "Keto Advanced",
    desc: "Healthy fats and low-carb precision for fat loss.",
    pricePerDay: 549,
    benefits: ["BHB enriched snacks", "Ketosis tracking", "Avocado & MCT base", "Weekly fat-loss report"],
    accent: "from-purple-500 to-pink-600",
  }
];

const DURATIONS = [
  { label: "1 Month", value: 1, discount: 0 },
  { label: "3 Months", value: 3, discount: 10 },
  { label: "6 Months", value: 6, discount: 20 },
  { label: "12 Months", value: 12, discount: 35 },
];

const SCHEDULES = [3, 5, 7];

const Delivery = () => {
  const [selectedPlan, setSelectedPlan] = useState(MEAL_PLANS[0]);
  const [daysPerWeek, setDaysPerWeek] = useState<3 | 5 | 7>(5);
  const [duration, setDuration] = useState(1);
  const [deliveryTime, setDeliveryTime] = useState("08:00");
  const [address, setAddress] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  const { setSubscription, addToHistory } = useSubscription();

  const totalPrice = Math.round(
    selectedPlan.pricePerDay * daysPerWeek * 4 * duration * (1 - (DURATIONS.find(d => d.value === duration)?.discount || 0) / 100)
  );

  const handlePayment = async () => {
    if (!address || address.length < 10) {
      toast.error("Please enter a valid delivery address");
      return;
    }

    setIsProcessing(true);
    // Simulate payment gateway (Razorpay/UPI)
    setTimeout(() => {
      const sub: MealSubscription = {
        id: `SUB-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        planName: selectedPlan.name,
        daysPerWeek,
        durationMonths: duration as any,
        deliveryTime,
        address,
        totalPrice,
        paymentStatus: 'paid',
        createdAt: new Date().toISOString(),
      };
      
      setSubscription(sub);
      addToHistory(sub);
      setIsProcessing(false);
      setShowSuccess(true);
      toast.success("Subscription Activated Successfully!");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white pb-32">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-6 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold uppercase tracking-wider mb-4">
            <Timer className="w-3 h-3" />
            Healthy Deliveries
          </div>
          <h1 className="text-4xl md:text-5xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-500">
            Premium Meal <br />Subscriptions.
          </h1>
          <p className="text-gray-400 text-lg">Curated by nutritionists, delivered to your door.</p>
        </motion.div>

        {/* 1. Meal Plans */}
        <section className="mb-12">
          <h2 className="text-sm font-black uppercase tracking-widest text-gray-500 mb-6 flex items-center gap-2">
            <Sparkles className="w-4 h-4" /> Select Your Plan
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MEAL_PLANS.map((plan) => (
              <motion.div
                key={plan.id}
                whileHover={{ y: -5 }}
                onClick={() => setSelectedPlan(plan)}
                className={`relative group cursor-pointer rounded-3xl p-6 transition-all duration-500 ${
                  selectedPlan.id === plan.id 
                  ? "bg-zinc-900 border-emerald-500/50 shadow-[0_0_40px_-10px_rgba(16,185,129,0.2)]" 
                  : "bg-zinc-900/40 border-white/5 hover:border-white/10"
                } border`}
              >
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${plan.accent} opacity-10 blur-3xl rounded-full group-hover:opacity-20 transition-opacity`} />
                
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <p className="text-xs text-gray-400 mb-6 line-clamp-2">{plan.desc}</p>
                
                <div className="space-y-3 mb-8">
                  {plan.benefits.map((b) => (
                    <div key={b} className="flex items-center gap-3 text-[11px] text-gray-300">
                      <div className="p-1 rounded-full bg-emerald-500/20 text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" />
                      </div>
                      {b}
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-white/5">
                  <div className="text-2xl font-black">₹{plan.pricePerDay}<span className="text-xs font-normal text-gray-500">/day</span></div>
                </div>

                {selectedPlan.id === plan.id && (
                  <motion.div layoutId="plan-active" className="absolute -top-1 -right-1">
                    <div className="bg-emerald-500 p-1.5 rounded-full">
                      <CheckCircle2 className="w-4 h-4 text-black" />
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </section>

        {/* 2. Schedule & Duration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-12">
          {/* Days per week */}
          <section>
            <h2 className="text-sm font-black uppercase tracking-widest text-gray-500 mb-6 flex items-center gap-2">
              <Calendar className="w-4 h-4" /> Days per week
            </h2>
            <div className="flex gap-4">
              {SCHEDULES.map((s) => (
                <button
                  key={s}
                  onClick={() => setDaysPerWeek(s as any)}
                  className={`flex-1 py-4 rounded-2xl border text-sm font-bold transition-all ${
                    daysPerWeek === s 
                    ? "bg-emerald-500 text-black border-emerald-500" 
                    : "bg-white/5 border-white/5 hover:border-white/20"
                  }`}
                >
                  {s} Days
                </button>
              ))}
            </div>
          </section>

          {/* Duration */}
          <section>
            <h2 className="text-sm font-black uppercase tracking-widest text-gray-500 mb-6 flex items-center gap-2">
              <Zap className="w-4 h-4" /> Duration
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {DURATIONS.map((d) => (
                <button
                  key={d.value}
                  onClick={() => setDuration(d.value)}
                  className={`relative p-4 rounded-2xl border transition-all text-left overflow-hidden group ${
                    duration === d.value 
                    ? "bg-zinc-900 border-emerald-500/50" 
                    : "bg-white/5 border-white/5 hover:border-white/10"
                  }`}
                >
                  <div className="text-xs font-bold text-gray-400">{d.label}</div>
                  {d.discount > 0 && (
                    <div className="absolute top-2 right-2 text-[8px] font-black uppercase bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded">
                      -{d.discount}%
                    </div>
                  )}
                  <div className={`w-full h-1 mt-2 rounded-full bg-white/10 overflow-hidden`}>
                    <motion.div 
                      className="h-full bg-emerald-500" 
                      initial={false}
                      animate={{ width: duration === d.value ? "100%" : "0%" }}
                    />
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* 3. Delivery Details */}
        <section className="mb-12">
          <h2 className="text-sm font-black uppercase tracking-widest text-gray-500 mb-6 flex items-center gap-2">
            <MapPin className="w-4 h-4" /> Delivery Logistics
          </h2>
          <div className="bg-zinc-900/60 border border-white/5 rounded-3xl p-8 space-y-8">
            <div className="flex flex-col md:flex-row gap-8">
              <div className="flex-1">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 block">Prefered Delivery Time</label>
                <div className="relative group">
                  <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 group-focus-within:text-emerald-500 transition-colors" />
                  <input 
                    type="time" 
                    value={deliveryTime}
                    onChange={(e) => setDeliveryTime(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-emerald-500/50 transition-all text-sm font-bold"
                  />
                </div>
              </div>
              <div className="flex-[2]">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 block flex items-center justify-between">
                  Delivery Address
                  <button onClick={() => toast.info("GPS Location selected")} className="text-emerald-500 flex items-center gap-1 hover:underline">
                    <MapPin className="w-3 h-3" /> Auto-detect
                  </button>
                </label>
                <div className="relative">
                  <textarea 
                    placeholder="House No, Building, Street, Landmark..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 min-h-[100px] focus:outline-none focus:border-emerald-500/50 transition-all text-sm font-medium placeholder:text-gray-700"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Payment Summary Sticky Footer */}
        <div className="fixed bottom-0 left-0 right-0 p-6 z-50">
          <div className="max-w-4xl mx-auto">
            <div className="bg-zinc-900/90 backdrop-blur-2xl border border-white/10 rounded-[32px] p-6 shadow-[0_-20px_50px_-10px_rgba(0,0,0,0.5)]">
              <div className="flex items-center justify-between gap-8">
                <div className="hidden md:block">
                  <div className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">Total Subscription Value</div>
                  <div className="text-3xl font-black">₹{totalPrice.toLocaleString()}</div>
                </div>
                <div className="flex-1 flex gap-3">
                  <Button 
                    onClick={handlePayment}
                    disabled={isProcessing}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-black font-black py-8 rounded-2xl text-lg relative overflow-hidden group"
                  >
                    {isProcessing ? (
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <Timer className="w-6 h-6" />
                      </motion.div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <CreditCard className="w-5 h-5" />
                        Proceed to Payment
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    )}
                  </Button>
                  <Button variant="outline" className="hidden md:flex bg-white/5 border-white/10 py-8 px-6 rounded-2xl">
                    <Wallet className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Success Modal Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-zinc-900 border border-white/10 rounded-[40px] p-12 max-w-sm w-full text-center"
            >
              <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_50px_-10px_rgba(16,185,129,0.5)]">
                <CheckCircle2 className="w-12 h-12 text-black" strokeWidth={3} />
              </div>
              <h2 className="text-3xl font-black mb-4">You're Subscribed!</h2>
              <p className="text-gray-400 mb-8 text-sm">Your premium health meals will start arriving from tomorrow at {deliveryTime} AM.</p>
              <div className="bg-black/40 rounded-2xl p-4 mb-8 text-left border border-white/5">
                <div className="text-[10px] font-black uppercase text-gray-500 mb-1">Subscription ID</div>
                <div className="font-mono text-emerald-500">#SUB-XJ8291K</div>
              </div>
              <Button 
                onClick={() => setShowSuccess(false)}
                className="w-full bg-white text-black font-black py-6 rounded-2xl"
              >
                Go to Dashboard
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Delivery;
