import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertTriangle, XCircle, User, Sparkles } from "lucide-react";
import type { PersonalAdvice as Advice } from "@/lib/healthProfile";

const meta = {
  good: { label: "Perfect Choice", color: "bg-safe text-white shadow-lg shadow-safe/20", Icon: CheckCircle2 },
  ok: { label: "Moderate Use", color: "bg-moderate text-white shadow-lg shadow-moderate/20", Icon: AlertTriangle },
  avoid: { label: "Avoid Recommended", color: "bg-harmful text-white shadow-lg shadow-harmful/20", Icon: XCircle },
} as const;

export const PersonalAdvice = ({ advice, hasProfile }: { advice: Advice; hasProfile: boolean }) => {
  if (!hasProfile) {
    return (
      <Card className="p-6 flex items-center gap-4 glass border-dashed border-primary/30 group hover:border-primary transition-colors">
        <div className="w-12 h-12 rounded-2xl bg-primary/5 flex items-center justify-center group-hover:scale-110 transition-transform">
          <User className="w-6 h-6 text-primary" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-foreground/80 leading-relaxed font-medium">
            Personalize your experience! <br />
            Set up your <strong className="text-primary">Health Profile</strong> for tailored results.
          </p>
        </div>
      </Card>
    );
  }

  const m = meta[advice.suitability];
  const Icon = m.Icon;

  return (
    <Card className="p-6 space-y-5 glass border-border/50 shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-12 -mt-12 blur-2xl" />
      
      <div className="flex items-center gap-5 relative z-10">
        <div className={`w-14 h-14 rounded-[1.25rem] flex items-center justify-center ${m.color}`}>
          <Icon className="w-7 h-7" />
        </div>
        <div>
          <div className="text-[10px] text-muted-foreground uppercase font-black tracking-[0.2em] mb-1">Tailored Insights</div>
          <div className="font-heading text-xl font-black tracking-tight">{m.label}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 relative z-10">
        {advice.warnings.length > 0 && advice.warnings.map((w) => (
          <Badge key={w} variant="outline" className="px-3 py-1 rounded-xl bg-harmful/5 text-harmful border-harmful/20 font-black text-[10px] uppercase tracking-wider">
            <AlertTriangle className="w-3 h-3 mr-1.5" /> {w}
          </Badge>
        ))}
        {advice.positives.length > 0 && advice.positives.map((p) => (
          <Badge key={p} variant="outline" className="px-3 py-1 rounded-xl bg-safe/5 text-safe border-safe/20 font-black text-[10px] uppercase tracking-wider">
            <Sparkles className="w-3 h-3 mr-1.5" /> {p}
          </Badge>
        ))}
      </div>
    </Card>
  );
};

export default PersonalAdvice;