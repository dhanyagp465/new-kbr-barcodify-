import { motion } from "framer-motion";
import { ArrowDown, ScanBarcode, ShieldCheck, Leaf, Zap } from "lucide-react";

const Hero = () => (
  <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden pt-16">
    {/* Layered background blobs */}
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full bg-primary/8 blur-[80px]" />
      <div className="absolute top-1/2 -left-48 w-[420px] h-[420px] rounded-full bg-accent/10 blur-[70px]" />
      <div className="absolute -bottom-40 right-1/4 w-[360px] h-[360px] rounded-full bg-primary/6 blur-[60px]" />
      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage:
            "linear-gradient(hsl(152 65% 32%) 1px, transparent 1px), linear-gradient(90deg, hsl(152 65% 32%) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
    </div>

    <div className="container mx-auto px-4 text-center relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="max-w-3xl mx-auto"
      >
        {/* Label badge */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 300 }}
          className="inline-flex items-center gap-2 bg-primary/12 text-primary px-5 py-2 rounded-full text-sm font-semibold mb-8 border border-primary/20 shadow-sm"
        >
          <Leaf className="w-4 h-4" />
          Smart Product Analysis
        </motion.div>

        <h1 className="font-heading text-5xl md:text-7xl font-extrabold text-foreground leading-[1.05] mb-6 tracking-tight">
          Scan. Analyze.
          <br />
          <span
            className="text-transparent bg-clip-text"
            style={{ backgroundImage: "var(--gradient-hero)" }}
          >
            Eat Smarter.
          </span>
        </h1>

        <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto mb-12 leading-relaxed">
          Instantly decode product ingredients, get health scores, and discover
          healthier alternatives with a single barcode scan.
        </p>

        {/* Big pulsing CTA */}
        <motion.a
          href="#scanner"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.96 }}
          className="animate-pulse-ring inline-flex items-center gap-3 text-primary-foreground px-10 py-5 rounded-full text-xl font-bold shadow-xl transition-shadow"
          style={{ background: "var(--gradient-hero)", boxShadow: "var(--shadow-hero)" }}
        >
          <ScanBarcode className="w-6 h-6" />
          Start Scanning
        </motion.a>

        {/* Quick stats row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="flex flex-wrap justify-center gap-3 mt-14"
        >
          {[
            { icon: ScanBarcode, label: "Barcode Scanner", color: "text-primary", bg: "bg-primary/8 border-primary/15" },
            { icon: ShieldCheck, label: "Health Analysis",  color: "text-primary", bg: "bg-primary/8 border-primary/15" },
            { icon: Leaf,        label: "Better Alternatives", color: "text-primary", bg: "bg-primary/8 border-primary/15" },
            { icon: Zap,         label: "AI Insights",     color: "text-accent-foreground", bg: "bg-accent/12 border-accent/20" },
          ].map(({ icon: Icon, label, color, bg }) => (
            <motion.div
              key={label}
              whileHover={{ y: -3, scale: 1.03 }}
              className={`flex items-center gap-2 ${bg} border px-5 py-2.5 rounded-full text-sm font-medium shadow-sm cursor-default select-none`}
            >
              <Icon className={`w-4 h-4 ${color}`} />
              <span className="text-foreground/80">{label}</span>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1 }}
        className="mt-16"
      >
        <a href="#scanner" className="group inline-flex flex-col items-center gap-1.5">
          <span className="text-xs text-muted-foreground font-medium group-hover:text-primary transition-colors">Scroll to scan</span>
          <ArrowDown className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors animate-bounce" />
        </a>
      </motion.div>
    </div>
  </section>
);

export default Hero;
