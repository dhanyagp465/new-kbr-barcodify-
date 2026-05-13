import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Scan, Truck, Home, User, PieChart } from "lucide-react";

const BottomTab = () => {
  const location = useLocation();
  
  const tabs = [
    { name: "Home", icon: Home, path: "/" },
    { name: "Scan", icon: Scan, path: "/" },
    { name: "Delivery", icon: Truck, path: "/delivery" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[60] p-4 flex justify-center pointer-events-none">
      <motion.div 
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-zinc-900/90 backdrop-blur-xl border border-white/10 px-8 py-3 rounded-full flex items-center gap-10 shadow-2xl pointer-events-auto"
      >
        {tabs.map((tab) => {
          const isActive = location.pathname === tab.path;
          return (
            <Link 
              key={tab.name} 
              to={tab.path}
              className="relative group flex flex-col items-center gap-1"
            >
              <div className={`p-2 rounded-xl transition-all duration-300 ${
                isActive ? "bg-emerald-500 text-black" : "text-gray-500 hover:text-white"
              }`}>
                <tab.icon className="w-5 h-5" />
              </div>
              <span className={`text-[10px] font-black uppercase tracking-tighter ${
                isActive ? "text-emerald-500" : "text-gray-600"
              }`}>
                {tab.name}
              </span>
              {isActive && (
                <motion.div 
                  layoutId="tab-active"
                  className="absolute -top-1 w-1 h-1 bg-emerald-500 rounded-full"
                />
              )}
            </Link>
          );
        })}
      </motion.div>
    </div>
  );
};

export default BottomTab;
