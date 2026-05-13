import { motion } from "framer-motion";
import { ArrowDown, ScanBarcode, ShieldCheck, Leaf, Zap } from "lucide-react";

const Hero = () => (
  <section className="relative min-h-[95vh] flex items-center justify-center overflow-hidden pt-20 pb-10">
    {/* Dynamic Background */}
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <motion.div 
        animate={{ 
          scale: [1, 1.1, 1],
          opacity: [0.08, 0.12, 0.08],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full bg-primary/20 blur-[100px]" 
      />
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.1, 0.15, 0.1],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute top-1/2 -left-48 w-[500px] h-[500px] rounded-full bg-accent/20 blur-[90px]" 
      />
      <motion.div 
        animate={{ 
          scale: [1, 1.15, 1],
          opacity: [0.05, 0.08, 0.05],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        className="absolute -bottom-40 right-1/4 w-[450px] h-[450px] rounded-full bg-primary/10 blur-[80px]" 
      />
      
      {/* Refined Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
        style={{
          backgroundImage:
            "radial-gradient(circle, hsl(152 65% 32%) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
    </div>

    <div className="container mx-auto px-4 text-center relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-4xl mx-auto"
      >
        {/* Modern Label Badge */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center gap-2 glass px-6 py-2.5 rounded-full text-sm font-bold mb-10 border border-primary/20 text-primary shadow-xl shadow-primary/5"
        >
          <Leaf className="w-4 h-4 fill-primary/20" />
          <span className="tracking-wide uppercase text-[10px]">Smart Grocery Analysis</span>
        </motion.div>

        <h1 className="font-heading text-6xl md:text-8xl font-black text-foreground leading-[0.95] mb-8 tracking-tighter">
          Scan. Analyze.
          <br />
          <span
            className="text-transparent bg-clip-text pb-2 inline-block"
            style={{ backgroundImage: "var(--gradient-hero)" }}
          >
            Eat Smarter.
          </span>
        </h1>

        <p className="text-xl md:text-2xl text-muted-foreground/80 max-w-2xl mx-auto mb-14 leading-relaxed font-medium">
          Instantly decode product ingredients, get health scores, and discover
          healthier alternatives with a single barcode scan.
        </p>

        {/* Big Premium CTA */}
        <div className="relative inline-block group">
          <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-125 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <motion.a
            href="#scanner"
            whileHover={{ scale: 1.05, y: -4 }}
            whileTap={{ scale: 0.95 }}
            className="animate-pulse-ring relative inline-flex items-center gap-4 text-primary-foreground px-12 py-6 rounded-2xl text-2xl font-black shadow-2xl transition-all hover:shadow-primary/40 overflow-hidden"
            style={{ background: "var(--gradient-hero)" }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
            <ScanBarcode className="w-8 h-8" />
            Start Scanning
          </motion.a>
        </div>

        {/* Feature Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-wrap justify-center gap-4 mt-20"
        >
          {[
            { icon: ScanBarcode, label: "Barcode Scanner", color: "text-primary" },
            { icon: ShieldCheck, label: "Health Analysis",  color: "text-primary" },
            { icon: Leaf,        label: "Better Alternatives", color: "text-primary" },
            { icon: Zap,         label: "AI Insights",     color: "text-accent" },
          ].map(({ icon: Icon, label, color }) => (
            <motion.div
              key={label}
              whileHover={{ y: -5, scale: 1.05 }}
              className="flex items-center gap-3 glass border border-border/50 px-6 py-3.5 rounded-2xl text-sm font-bold shadow-lg hover:shadow-primary/10 transition-all cursor-default select-none"
            >
              <Icon className={`w-5 h-5 ${color}`} />
              <span className="text-foreground/90">{label}</span>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* Modern Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="mt-20"
      >
        <a href="#scanner" className="group inline-flex flex-col items-center gap-3">
          <div className="w-6 h-10 border-2 border-muted-foreground/30 rounded-full flex justify-center p-1 group-hover:border-primary/50 transition-colors">
            <motion.div 
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="w-1.5 h-1.5 bg-muted-foreground group-hover:bg-primary rounded-full" 
            />
          </div>
          <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground/60 group-hover:text-primary transition-colors">Scroll to scan</span>
        </a>
      </motion.div>
    </div>
  </section>
);

export default Hero;
