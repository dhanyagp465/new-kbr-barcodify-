import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Info, ShieldCheck, AlertTriangle, LayoutGrid, FlaskConical, Repeat2 } from "lucide-react";
import ResultCard from "./ResultCard";
import Alternatives from "./Alternatives";
import PersonalAdvice from "./PersonalAdvice";
import type { ProductData, AlternativeProduct } from "@/lib/openFoodFacts";
import type { AnalysisResult } from "@/lib/ingredientAnalysis";
import type { PersonalAdvice as Advice } from "@/lib/healthProfile";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
} from "recharts";
import type { TooltipProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";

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
  Safe:     "bg-[hsl(var(--safe-light))]     text-[hsl(var(--safe))]     border-[hsl(var(--safe)/0.3)]",
  Moderate: "bg-[hsl(var(--moderate-light))] text-[hsl(var(--moderate))] border-[hsl(var(--moderate)/0.3)]",
  Caution:  "bg-[hsl(var(--harmful-light))]  text-[hsl(var(--harmful))]  border-[hsl(var(--harmful)/0.3)]",
};

const BAR_COLORS = ["hsl(152 65% 38%)", "hsl(43 96% 52%)", "hsl(0 72% 58%)", "hsl(200 70% 50%)", "hsl(280 60% 55%)", "hsl(160 55% 45%)"];

const NutritionTooltip = ({ active, payload, label }: TooltipProps<ValueType, NameType>) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-xl px-3 py-2 shadow-lg text-sm">
      <p className="font-semibold text-foreground">{label}</p>
      <p className="text-muted-foreground">{Number(payload[0].value).toFixed(2)} g</p>
    </div>
  );
};

const ProductView = ({ product, analysis, alternatives, advice, hasProfile }: Props) => {
  const isFood = (product.categoryType || "food") === "food";
  const catLabel = categoryLabels[product.categoryType || "other"] || "General";
  const limitedData = !product.ingredients && !product.description;

  const n = product.nutriments;
  const barData = [
    { name: "Energy",   value: Number(n.energy) || 0,        unit: "kcal" },
    { name: "Protein",  value: Number(n.proteins) || 0,      unit: "g" },
    { name: "Carbs",    value: Number(n.carbohydrates) || 0, unit: "g" },
    { name: "Sugars",   value: Number(n.sugars) || 0,        unit: "g" },
    { name: "Fat",      value: Number(n.fat) || 0,           unit: "g" },
    { name: "Fiber",    value: Number(n.fiber) || 0,         unit: "g" },
  ].filter(d => d.value > 0);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="py-8"
    >
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Category / safety badges */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          <Badge variant="secondary" className="text-sm px-3 py-1">
            <Info className="w-3.5 h-3.5 mr-1.5" /> {catLabel}
          </Badge>
          {product.safetyRating && (
            <Badge className={`border ${safetyColors[product.safetyRating] || ""} text-sm px-3 py-1`} variant="outline">
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
              {product.safetyRating}
            </Badge>
          )}
          {limitedData && (
            <Badge variant="outline" className="text-muted-foreground text-sm px-3 py-1">
              <AlertTriangle className="w-3.5 h-3.5 mr-1.5" /> Limited data
            </Badge>
          )}
        </div>

        {/* ── Smooth Tab Navigation ── */}
        <Tabs defaultValue="info" className="w-full">
          <TabsList className="grid w-full grid-cols-3 rounded-2xl p-1 bg-muted/80 border border-border h-auto mb-5 gap-1">
            {[
              { value: "info",         icon: LayoutGrid,    label: "Product Info" },
              { value: "analysis",     icon: FlaskConical,  label: "Analysis" },
              { value: "alternatives", icon: Repeat2,       label: "Alternatives" },
            ].map(({ value, icon: Icon, label }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="rounded-xl py-2.5 text-sm font-semibold flex items-center gap-1.5 data-[state=active]:bg-card data-[state=active]:text-primary data-[state=active]:shadow-md transition-all"
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
                <span className="sm:hidden">{label.split(" ")[0]}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Product Info tab */}
          <TabsContent value="info" className="mt-0">
            {advice && (
              <div className="mb-4">
                <PersonalAdvice advice={advice} hasProfile={Boolean(hasProfile)} />
              </div>
            )}
            <ResultCard product={product} analysis={analysis} />
            {product.description && (
              <Card className="p-5 mt-4 rounded-3xl border-border">
                <h4 className="font-heading text-lg font-bold mb-2">About</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
              </Card>
            )}
          </TabsContent>

          {/* Analysis tab */}
          <TabsContent value="analysis" className="mt-0 space-y-4">
            {product.insights && (
              <Card className="p-5 rounded-3xl border-border">
                <h4 className="font-heading text-lg font-bold mb-2 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" /> AI Insights
                </h4>
                <p className="text-sm text-foreground/90 leading-relaxed">{product.insights}</p>
              </Card>
            )}

            {isFood ? (
              <Card className="p-5 rounded-3xl border-border overflow-hidden">
                <h4 className="font-heading text-lg font-bold mb-4">Nutrition Breakdown</h4>
                {barData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={barData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(140 18% 88%)" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: "hsl(150 8% 42%)" }} />
                      <YAxis tick={{ fontSize: 11, fill: "hsl(150 8% 42%)" }} />
                      <Tooltip content={<NutritionTooltip />} />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={48}>
                        {barData.map((_, i) => (
                          <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-sm text-muted-foreground">No detailed nutrition data available.</p>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4 text-sm">
                  {[
                    { label: "Energy",    val: `${n.energy ?? "–"} kcal` },
                    { label: "Sugars",    val: `${n.sugars ?? "–"} g` },
                    { label: "Fat",       val: `${n.fat ?? "–"} g` },
                    { label: "Salt",      val: `${n.salt ?? "–"} g` },
                    { label: "Proteins",  val: `${n.proteins ?? "–"} g` },
                    { label: "Fiber",     val: `${n.fiber ?? "–"} g` },
                  ].map(r => (
                    <div key={r.label} className="bg-muted/60 rounded-xl px-3 py-2.5">
                      <p className="text-xs text-muted-foreground">{r.label}</p>
                      <p className="font-bold text-foreground mt-0.5">{r.val}</p>
                    </div>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mt-3">
                  Health score:{" "}
                  <span className="font-bold text-foreground">{analysis.healthScore}/10</span> — {analysis.summary}
                </p>
              </Card>
            ) : (
              <Card className="p-5 rounded-3xl border-border">
                <h4 className="font-heading text-lg font-bold mb-2">Ingredient Safety</h4>
                <p className="text-sm text-muted-foreground">
                  {product.ingredients ?? "No ingredient list available for this product."}
                </p>
              </Card>
            )}
          </TabsContent>

          {/* Alternatives tab */}
          <TabsContent value="alternatives" className="mt-0">
            {alternatives.length > 0 ? (
              <Alternatives alternatives={alternatives} />
            ) : (
              <Card className="p-8 text-center text-sm text-muted-foreground rounded-3xl border-border">
                <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
                  <Repeat2 className="w-6 h-6 text-muted-foreground" />
                </div>
                No alternatives found for this product yet.
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </motion.section>
  );
};

export default ProductView;