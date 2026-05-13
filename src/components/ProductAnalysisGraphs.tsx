import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import { motion } from "framer-motion";
import type { ProductData } from "@/lib/openFoodFacts";
import type { AnalysisResult } from "@/lib/ingredientAnalysis";
import { Activity, Droplets, Zap, Flame, ShieldAlert, List, Scale, Beaker, Leaf } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ProductAnalysisGraphsProps {
  product: ProductData;
  analysis: AnalysisResult;
}

const PIE_COLORS = [
  "hsl(152, 65%, 45%)", // Safe Green
  "hsl(217, 91%, 60%)", // Info Blue
  "hsl(271, 91%, 65%)", // Purple
  "hsl(43, 96%, 52%)",  // Warning Amber
  "hsl(0, 84%, 60%)",   // Danger Red
  "hsl(187, 85%, 45%)", // Cyan
];

const ProductAnalysisGraphs = ({ product, analysis }: ProductAnalysisGraphsProps) => {
  if (!product || !analysis) {
    return null;
  }

  const n: any = product.nutriments || {};

  // 1. Health Profile Pie Data
  const pieData = [
    { name: 'Health Score', value: Number(analysis.healthScore) || 0 },
    { name: 'Protein', value: Math.max(0, Math.min(10, (Number(n.proteins) || 0) / 2)) },
    { name: 'Fiber', value: Math.max(0, Math.min(10, (Number(n.fiber) || 0) * 2)) },
    { name: 'Low Sugar', value: Math.max(0, Math.max(0, 10 - (Number(n.sugars) || 0) / 2)) },
    { name: 'Low Fat', value: Math.max(0, Math.max(0, 10 - (Number(n.fat) || 0) / 2)) },
    { name: 'Low Salt', value: Math.max(0, Math.max(0, 10 - (Number(n.salt) || 0) * 5)) },
  ];

  // 2. Macro Breakdown (Actual values)
  const macroBreakdown = [
    { name: 'Fat', value: Number(n.fat) || 0, color: "hsl(var(--harmful))" },
    { name: 'Protein', value: Number(n.proteins) || 0, color: "hsl(var(--safe))" },
    { name: 'Carbs', value: Number(n.carbohydrates) || 0, color: "hsl(var(--moderate))" },
  ];

  const totalMacros = macroBreakdown.reduce((sum, item) => sum + item.value, 0) || 1;

  // 3. Detailed Nutrient List for Table
  const nutrientList = [
    { label: "Energy", value: n.energy, unit: "kcal", dv: 2000, icon: Flame, color: "text-amber-500" },
    { label: "Total Fat", value: n.fat, unit: "g", dv: 70, icon: Droplets, color: "text-blue-500" },
    { label: "Saturated Fat", value: n.saturatedFat, unit: "g", dv: 20, icon: ShieldAlert, color: "text-red-500" },
    { label: "Carbohydrates", value: n.carbohydrates, unit: "g", dv: 260, icon: Zap, color: "text-orange-500" },
    { label: "Sugars", value: n.sugars, unit: "g", dv: 50, icon: Droplets, color: "text-pink-500" },
    { label: "Fiber", value: n.fiber, unit: "g", dv: 30, icon: Leaf, color: "text-emerald-500" },
    { label: "Proteins", value: n.proteins, unit: "g", dv: 50, icon: Activity, color: "text-safe" },
    { label: "Salt", value: n.salt, unit: "g", dv: 6, icon: Beaker, color: "text-indigo-500" },
  ].filter(item => item.value !== undefined && item.value !== null);

  // 4. Risk Percent calculation
  const harmfulCount = analysis.ingredients.filter(ing => ing.status === 'harmful').length;
  const totalCount = analysis.ingredients.length || 1;
  const riskPercent = (harmfulCount / totalCount) * 100;

  return (
    <div className="space-y-8 pb-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Health Spectrum Pie */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-[2.5rem] border border-border/50 p-8 shadow-2xl"
        >
          <h4 className="font-heading text-xl font-black text-foreground mb-6 flex items-center gap-3">
            <Activity className="w-6 h-6 text-primary" /> Health Spectrum
          </h4>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', borderRadius: '15px', border: 'none' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
             {pieData.map((item, i) => (
               <div key={item.name} className="flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                 <span className="text-[10px] font-black uppercase text-muted-foreground">{item.name}</span>
               </div>
             ))}
          </div>
        </motion.div>

        {/* Macro Composition Bar */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-[2.5rem] border border-border/50 p-8 shadow-2xl"
        >
          <h4 className="font-heading text-xl font-black text-foreground mb-8 flex items-center gap-3">
            <Scale className="w-6 h-6 text-primary" /> Macro Composition
          </h4>
          <div className="space-y-6">
            {macroBreakdown.map((macro) => {
              const percent = ((macro.value / totalMacros) * 100).toFixed(1);
              return (
                <div key={macro.name} className="space-y-2">
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">{macro.name}</span>
                    <span className="text-sm font-black text-foreground">{macro.value}g <span className="text-[10px] text-muted-foreground ml-1">({percent}%)</span></span>
                  </div>
                  <div className="h-3 w-full bg-muted/30 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: macro.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Detailed Nutrition Table */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass rounded-[2.5rem] border border-border/50 p-8 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between mb-8">
          <h4 className="font-heading text-xl font-black text-foreground flex items-center gap-3">
            <List className="w-6 h-6 text-primary" /> Detailed Nutrients
          </h4>
          <Badge variant="outline" className="rounded-xl px-4 py-1.5 font-black uppercase tracking-widest text-[10px] glass border-border/50">
            Per 100g/ml
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
          {nutrientList.map((nut) => {
            const dvPercent = Math.min(100, Math.round((Number(nut.value) / nut.dv) * 100));
            return (
              <div key={nut.label} className="group hover:bg-white/5 p-4 rounded-3xl transition-all border border-transparent hover:border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-2xl bg-white/5 ${nut.color}`}>
                      <nut.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{nut.label}</p>
                      <p className="text-lg font-black text-foreground">
                        {Number(nut.value).toFixed(1)}<span className="text-xs font-bold ml-1 opacity-60 uppercase">{nut.unit}</span>
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Daily Value</p>
                    <p className="text-sm font-black text-primary">{dvPercent}%</p>
                  </div>
                </div>
                <div className="h-2 w-full bg-muted/30 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${dvPercent}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-full bg-primary rounded-full shadow-[0_0_10px_rgba(var(--primary),0.5)]"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Risk Meter */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass rounded-[2.5rem] border border-border/50 p-8 shadow-2xl relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:scale-150 transition-transform duration-700" />
        <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
          <div className="w-24 h-24 rounded-full border-4 border-muted/20 flex items-center justify-center relative">
            <ShieldAlert className={`w-10 h-10 ${riskPercent > 50 ? 'text-harmful' : riskPercent > 20 ? 'text-moderate' : 'text-safe'}`} />
          </div>
          <div className="flex-1 space-y-4">
            <div className="flex justify-between items-end">
              <h4 className="font-heading text-xl font-black text-foreground tracking-tight">Ingredient Risk Index</h4>
              <span className={`text-lg font-black ${riskPercent > 50 ? 'text-harmful' : riskPercent > 20 ? 'text-moderate' : 'text-safe'}`}>{riskPercent.toFixed(0)}%</span>
            </div>
            <div className="h-4 w-full bg-muted/20 rounded-full overflow-hidden border border-border/30 relative">
               <div className="absolute inset-0 flex">
                <div className="h-full bg-safe/10 w-[30%]" />
                <div className="h-full bg-moderate/10 w-[40%]" />
                <div className="h-full bg-harmful/10 w-[30%]" />
              </div>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${riskPercent}%` }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className={`h-full rounded-full ${riskPercent > 50 ? 'bg-harmful' : riskPercent > 20 ? 'bg-moderate' : 'bg-safe'} shadow-[0_0_15px_rgba(0,0,0,0.3)]`}
              />
            </div>
            <p className="text-xs font-medium text-muted-foreground leading-relaxed">
              Based on {harmfulCount} concerning ingredients detected. {riskPercent > 20 ? "Caution advised." : "Generally clean composition."}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ProductAnalysisGraphs;
