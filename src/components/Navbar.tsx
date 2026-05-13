import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Scan } from "lucide-react";
import HealthProfileDialog from "./HealthProfileDialog";
import CoinsBadge from "./CoinsBadge";

const Navbar = () => (
  <motion.nav
    initial={{ y: -20, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    className="fixed top-0 left-0 right-0 z-50 backdrop-blur-lg bg-card/80 border-b border-border"
  >
    <div className="container mx-auto flex items-center justify-between h-16 px-4">
      <Link to="/" className="flex items-center gap-2">
        <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
          <Scan className="w-5 h-5 text-primary-foreground" />
        </div>
        <span className="font-heading font-bold text-xl text-foreground">Barcodeify</span>
      </Link>
      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
          <a href="#scanner" className="hover:text-primary transition-colors">Scanner</a>
          <a href="#how-it-works" className="hover:text-primary transition-colors">How It Works</a>
        </div>
        <CoinsBadge />
        <HealthProfileDialog />
      </div>
    </div>
  </motion.nav>
);

export default Navbar;
