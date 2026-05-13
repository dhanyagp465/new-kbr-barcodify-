import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Scan, Sun, Moon, ShoppingCart } from "lucide-react";
import { useTheme } from "next-themes";
import HealthProfileDialog from "./HealthProfileDialog";
import CoinsBadge from "./CoinsBadge";
import { Button } from "./ui/button";

import CartDrawer from "./CartDrawer";

const Navbar = () => {
  const { theme, setTheme } = useTheme();

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 glass border-b border-border"
    >
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
            <Scan className="w-6 h-6 text-primary-foreground" />
          </div>
          <span className="font-heading font-bold text-xl text-foreground tracking-tight">Barcodeify</span>
        </Link>
        <div className="flex items-center gap-2 md:gap-4">
          <div className="hidden md:flex items-center gap-6 text-sm font-semibold text-muted-foreground mr-4">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <Link to="/delivery" className="hover:text-primary transition-colors">Delivery</Link>
            <a href="#scanner" className="hover:text-primary transition-colors">Scanner</a>
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="rounded-xl"
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          <CartDrawer />

          <CoinsBadge />
          <HealthProfileDialog />
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
