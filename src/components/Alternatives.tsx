import { motion } from "framer-motion";
import type { AlternativeProduct } from "@/lib/openFoodFacts";
import { TrendingUp, Sparkles } from "lucide-react";

interface AlternativesProps {
  alternatives: AlternativeProduct[];
}

const gradeColors: Record<string, string> = {
  A: "bg-safe text-primary-foreground",
  B: "bg-safe/70 text-primary-foreground",
  C: "bg-moderate text-accent-foreground",
  D: "bg-moderate/70 text-accent-foreground",
  E: "bg-harmful text-primary-foreground",
};

const Alternatives = ({ alternatives }: AlternativesProps) => {
  if (!alternatives.length) {
    return (
      <div className="bg-card rounded-2xl border border-border p-6 text-center text-sm text-muted-foreground">
        No better alternatives available for this product.
      </div>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className=""
    >
      <div className="">
        <div className="bg-card rounded-2xl border border-border p-6 shadow-lg" style={{ boxShadow: "var(--shadow-card)" }}>
          <h4 className="font-heading text-lg font-bold text-foreground mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" /> Healthier Alternatives
          </h4>
          <div className="grid gap-3">
            {alternatives.map((alt, i) => (
              <motion.div
                key={alt.code || i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-start gap-4 bg-muted/50 rounded-xl p-3 hover:bg-muted transition-colors"
              >
                {alt.imageUrl ? (
                  <img src={alt.imageUrl} alt={alt.name} className="w-16 h-16 rounded-lg object-contain bg-card flex-shrink-0" />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-card flex items-center justify-center text-muted-foreground text-xs flex-shrink-0">No img</div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground text-sm truncate">{alt.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{alt.brand}</p>
                  {alt.reasons?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {alt.reasons.map((r) => (
                        <span
                          key={r}
                          className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-safe/15 text-safe border border-safe/30"
                        >
                          <Sparkles className="w-2.5 h-2.5" />
                          {r}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex-shrink-0 ${gradeColors[alt.nutritionGrade] || "bg-muted text-muted-foreground"}`}>
                  {alt.nutritionGrade}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default Alternatives;
