import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Info, ShieldCheck, AlertTriangle, LayoutGrid, FlaskConical, Repeat2 } from "lucide-react";
import ResultCard from "./ResultCard";
import Alternatives from "./Alternatives";
import PersonalAdvice from "./PersonalAdvice";
import ProductAnalysisGraphs from "./ProductAnalysisGraphs";
import type { ProductData, AlternativeProduct } from "@/lib/openFoodFacts";
import type { AnalysisResult } from "@/lib/ingredientAnalysis";
import type { PersonalAdvice as Advice } from "@/lib/healthProfile";

interface Props {
  product: ProductData;
  analysis: AnalysisResult;
  alternatives: AlternativeProduct[];
  advice?: Advice | null;
  hasProfile?: boolean;
}

const categoryLabels: Record<string, string> = {
  food: "Food",
  cosmetics: "Cosmetics",
  medicine: "Medicine (OTC)",
  household: "Household",
  personal_care: "Personal Care",
  other: "General",
};

const safetyColors: Record<string, string> = {
  Safe:     "bg-safe/10     text-safe     border-safe/20",
  Moderate: "bg-moderate/10 text-moderate border-moderate/20",
  Caution:  "bg-harmful/10  text-harmful  border-harmful/20",
};

const ProductView = ({ product, analysis, alternatives, advice, hasProfile }: Props) => {
  const isFood = (product.categoryType || "food") === "food";
  const catLabel = categoryLabels[product.categoryType || "other"] || "General";
  const limitedData = !product.ingredients && !product.description;

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="py-12 relative"
    >
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Category / safety badges */}
        <div className="flex flex-wrap items-center gap-2 mb-8 reveal">
          <Badge variant="secondary" className="text-[10px] uppercase tracking-widest font-black px-4 py-1.5 rounded-xl glass border-border/50">
            <Info className="w-3.5 h-3.5 mr-2 text-primary" /> {catLabel}
          </Badge>
          {product.safetyRating && (
            <Badge className={`border ${safetyColors[product.safetyRating] || ""} text-[10px] uppercase tracking-widest font-black px-4 py-1.5 rounded-xl`} variant="outline">
              <ShieldCheck className="w-3.5 h-3.5 mr-2" />
              {product.safetyRating}
            </Badge>
          )}
          {limitedData && (
            <Badge variant="outline" className="text-muted-foreground text-[10px] uppercase tracking-widest font-black px-4 py-1.5 rounded-xl glass border-border/50">
              <AlertTriangle className="w-3.5 h-3.5 mr-2" /> Limited data
            </Badge>
          )}
        </div>

        {/* ── Modern Tab Navigation ── */}
        <Tabs defaultValue="info" className="w-full reveal" style={{ animationDelay: "0.1s" }}>
          <TabsList className="grid w-full grid-cols-3 rounded-[2rem] p-1.5 glass border border-border/50 h-auto mb-10 gap-1.5">
            {[
              { value: "info",         icon: LayoutGrid,    label: "Product Info" },
              { value: "analysis",     icon: FlaskConical,  label: "Analysis" },
              { value: "alternatives", icon: Repeat2,       label: "Alternatives" },
            ].map(({ value, icon: Icon, label }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="rounded-[1.5rem] py-4 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-2xl data-[state=active]:shadow-primary/30 transition-all duration-300"
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
                <span className="sm:hidden">{label.split(" ")[0]}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Product Info tab */}
          <TabsContent value="info" className="mt-0 focus-visible:outline-none">
            {advice && (
              <div className="mb-6">
                <PersonalAdvice advice={advice} hasProfile={Boolean(hasProfile)} />
              </div>
            )}
            <ResultCard product={product} analysis={analysis} />
            {product.description && (
              <Card className="p-8 mt-6 rounded-[2.5rem] glass border-border/50 shadow-xl">
                <h4 className="font-heading text-xl font-black mb-4 tracking-tight">About Product</h4>
                <p className="text-muted-foreground leading-relaxed font-medium">{product.description}</p>
              </Card>
            )}
          </TabsContent>

          {/* Analysis tab */}
          <TabsContent value="analysis" className="mt-0 space-y-6 focus-visible:outline-none">
            {product.insights && (
              <Card className="p-8 rounded-[2.5rem] glass border-border/50 shadow-xl overflow-hidden relative group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl transition-transform group-hover:scale-150 duration-700" />
                <h4 className="font-heading text-xl font-black mb-4 flex items-center gap-2 tracking-tight">
                  <Sparkles className="w-6 h-6 text-primary" /> AI Insights
                </h4>
                <p className="text-foreground/80 leading-relaxed font-medium relative z-10">{product.insights}</p>
              </Card>
            )}

            {isFood ? (
              <ProductAnalysisGraphs product={product} analysis={analysis} />
            ) : (
              <Card className="p-8 rounded-[2.5rem] glass border-border/50 shadow-xl">
                <h4 className="font-heading text-2xl font-black mb-6 flex items-center gap-3 tracking-tight">
                  <FlaskConical className="w-7 h-7 text-primary" /> Component Analysis
                </h4>
                <div className="space-y-6">
                  <p className="text-sm text-foreground/80 leading-relaxed bg-muted/20 p-6 rounded-[2rem] border border-border/30 font-medium">
                    {product.ingredients || "No ingredient list available for this product."}
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="glass p-6 rounded-[2rem] text-center border border-border/30 shadow-inner">
                      <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em] mb-2">Safety Rating</p>
                      <p className={`text-xl font-black ${product.safetyRating === 'Safe' ? 'text-safe' : 'text-foreground'}`}>{product.safetyRating || "Unknown"}</p>
                    </div>
                    <div className="glass p-6 rounded-[2rem] text-center border border-border/30 shadow-inner">
                      <p className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em] mb-2">Category</p>
                      <p className="text-xl font-black text-foreground">{catLabel}</p>
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Alternatives tab */}
          <TabsContent value="alternatives" className="mt-0 focus-visible:outline-none">
            {alternatives.length > 0 ? (
              <Alternatives alternatives={alternatives} />
            ) : (
              <Card className="p-16 text-center rounded-[2.5rem] glass border-border/50 shadow-xl">
                <div className="w-20 h-20 rounded-[2rem] bg-muted/30 flex items-center justify-center mx-auto mb-6">
                  <Repeat2 className="w-10 h-10 text-muted-foreground/50" />
                </div>
                <h4 className="font-heading text-xl font-black mb-2 tracking-tight">No Alternatives Yet</h4>
                <p className="text-muted-foreground font-medium">We couldn't find any healthier alternatives for this product right now.</p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </motion.section>
  );
};

export default ProductView;