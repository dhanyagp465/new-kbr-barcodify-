import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import { motion } from "framer-motion";
import type { ProductData } from "@/lib/openFoodFacts";
import type { AnalysisResult } from "@/lib/ingredientAnalysis";
import { Activity, Droplets, Zap, Flame, ShieldAlert } from "lucide-react";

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
  if (!product || !product.nutriments || !analysis) {
    return null;
  }

  const n = product.nutriments;

  // 1. Health Profile Pie Data - Ensure no NaN or undefined
  const pieData = [
    { name: 'Health Score', value: Number(analysis.healthScore) || 0 },
    { name: 'Protein', value: Math.max(0, Math.min(10, (Number(n.proteins) || 0) / 2)) },
    { name: 'Fiber', value: Math.max(0, Math.min(10, (Number(n.fiber) || 0) * 2)) },
    { name: 'Low Sugar', value: Math.max(0, Math.max(0, 10 - (Number(n.sugars) || 0) / 2)) },
    { name: 'Low Fat', value: Math.max(0, Math.max(0, 10 - (Number(n.fat) || 0) / 2)) },
    { name: 'Low Salt', value: Math.max(0, Math.max(0, 10 - (Number(n.salt) || 0) * 5)) },
  ];

  // 3. Fat vs Protein Comparison
  const macroComparison = [
    { name: 'Fat', amount: Number(n.fat) || 0, fill: "hsl(var(--harmful))" },
    { name: 'Protein', amount: Number(n.proteins) || 0, fill: "hsl(var(--safe))" },
    { name: 'Carbs', amount: Number(n.carbohydrates) || 0, fill: "hsl(var(--moderate))" },
  ];

  // 4. Ingredient Risk Meter
  const harmfulCount = analysis.ingredients.filter(ing => ing.status === 'harmful').length;
  const totalCount = analysis.ingredients.length || 1;
  const riskPercent = (harmfulCount / totalCount) * 100;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Pie Chart - Overall Health Profile */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass rounded-[2.5rem] border border-border/50 p-8 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl" />
          <h4 className="font-heading text-xl font-black text-foreground mb-6 flex items-center gap-3 tracking-tight">
            <Activity className="w-6 h-6 text-primary" /> Health Spectrum
          </h4>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  strokeWidth={0}
                  animationBegin={200}
                  animationDuration={1500}
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} className="hover:opacity-80 transition-opacity cursor-pointer" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(12px)',
                    borderRadius: '20px',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
                  }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                  formatter={(value: number) => [`${value.toFixed(1)} / 10`, 'Strength']}
                />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  iconSize={10}
                  wrapperStyle={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em', paddingTop: '20px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Fat vs Protein Comparison */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-[2.5rem] border border-border/50 p-8 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl" />
          <h4 className="font-heading text-xl font-black text-foreground mb-6 flex items-center gap-3 tracking-tight">
            <Zap className="w-6 h-6 text-primary" /> Macronutrients
          </h4>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={macroComparison} layout="vertical" margin={{ left: 20, right: 30, top: 10 }}>
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  tick={{ fill: "hsl(var(--foreground))", fontWeight: '900', fontSize: 10 }} 
                  axisLine={false} 
                  tickLine={false} 
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(var(--primary), 0.05)' }}
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.1)', 
                    backdropFilter: 'blur(12px)', 
                    borderRadius: '20px', 
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
                  }}
                  itemStyle={{ color: 'hsl(var(--foreground))', fontWeight: 'bold' }}
                />
                <Bar dataKey="amount" radius={[0, 15, 15, 0]} barSize={35} animationDuration={2000}>
                  {macroComparison.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} className="hover:opacity-80 transition-opacity" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest text-center mt-4 opacity-50">Values in grams per 100g</p>
        </motion.div>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Sugar Level Gauge */}
        <motion.div 
          whileHover={{ y: -5 }}
          className="glass rounded-[2rem] border border-border/50 p-6 shadow-xl relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full -mr-12 -mt-12 blur-2xl group-hover:scale-150 transition-transform duration-700" />
          <h4 className="font-heading text-[10px] font-black text-muted-foreground mb-4 flex items-center gap-2 uppercase tracking-[0.2em]">
            <Droplets className="w-4 h-4 text-blue-500" /> Sugar Level
          </h4>
          <div className="flex flex-col items-center">
            <div className="text-4xl font-black text-foreground mb-2 flex items-baseline gap-1">
              {n.sugars?.toFixed(1) || 0}
              <span className="text-sm font-black text-muted-foreground uppercase">g</span>
            </div>
            <div className="w-full h-2.5 bg-muted/30 rounded-full mt-4 overflow-hidden border border-white/5">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, ((n.sugars || 0) / 25) * 100)}%` }}
                className={`h-full rounded-full shadow-[0_0_10px_rgba(0,0,0,0.2)] ${ (n.sugars || 0) > 12.5 ? 'bg-harmful' : (n.sugars || 0) > 5 ? 'bg-moderate' : 'bg-safe' }`}
              />
            </div>
            <p className="text-[9px] text-muted-foreground mt-3 uppercase font-black tracking-widest opacity-40 text-center leading-tight">
              Based on 25g daily reference intake
            </p>
          </div>
        </motion.div>

        {/* Calories Progress */}
        <motion.div 
          whileHover={{ y: -5 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-[2rem] border border-border/50 p-6 shadow-xl relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full -mr-12 -mt-12 blur-2xl group-hover:scale-150 transition-transform duration-700" />
          <h4 className="font-heading text-[10px] font-black text-muted-foreground mb-4 flex items-center gap-2 uppercase tracking-[0.2em]">
            <Flame className="w-4 h-4 text-orange-500" /> Energy Content
          </h4>
          <div className="flex flex-col items-center">
            <div className="text-4xl font-black text-foreground mb-2 flex items-baseline gap-1">
              {n.energy || 0}
              <span className="text-sm font-black text-muted-foreground uppercase">kcal</span>
            </div>
            <div className="w-full h-2.5 bg-muted/30 rounded-full mt-4 overflow-hidden border border-white/5">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, ((n.energy || 0) / 500) * 100)}%` }}
                className="h-full bg-orange-500 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.2)]"
              />
            </div>
            <p className="text-[9px] text-muted-foreground mt-3 uppercase font-black tracking-widest opacity-40 text-center leading-tight">
              Approx. {( (n.energy || 0) / 20 ).toFixed(0)}% of typical daily needs
            </p>
          </div>
        </motion.div>

        {/* Risk Meter */}
        <motion.div 
          whileHover={{ y: -5 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-[2rem] border border-border/50 p-6 shadow-xl relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full -mr-12 -mt-12 blur-2xl group-hover:scale-150 transition-transform duration-700" />
          <h4 className="font-heading text-[10px] font-black text-muted-foreground mb-4 flex items-center gap-2 uppercase tracking-[0.2em]">
            <ShieldAlert className="w-4 h-4 text-harmful" /> Risk Density
          </h4>
          <div className="flex flex-col items-center">
            <div className={`text-4xl font-black mb-2 flex items-baseline gap-1 ${riskPercent > 50 ? 'text-harmful' : riskPercent > 20 ? 'text-moderate' : 'text-safe'}`}>
              {riskPercent.toFixed(0)}
              <span className="text-sm font-black opacity-60">%</span>
            </div>
            <div className="w-full h-2.5 bg-muted/30 rounded-full mt-4 overflow-hidden border border-white/5 relative">
              <div className="absolute inset-0 flex">
                <div className="h-full bg-safe/20 w-[30%]" />
                <div className="h-full bg-moderate/20 w-[40%]" />
                <div className="h-full bg-harmful/20 w-[30%]" />
              </div>
              <motion.div 
                className="absolute w-1.5 h-full bg-foreground shadow-[0_0_8px_white] z-10"
                initial={{ left: "0%" }}
                animate={{ left: `${riskPercent}%` }}
                transition={{ duration: 1.5, ease: "backOut" }}
              />
            </div>
            <p className="text-[9px] text-muted-foreground mt-3 uppercase font-black tracking-widest opacity-40 text-center leading-tight">
              Hazardous ingredient concentration
            </p>
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default ProductAnalysisGraphs;
