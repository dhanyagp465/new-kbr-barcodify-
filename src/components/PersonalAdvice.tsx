import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, AlertTriangle, XCircle, User } from "lucide-react";
import type { PersonalAdvice as Advice } from "@/lib/healthProfile";

const meta = {
  good: { label: "Good for you", color: "bg-safe text-primary-foreground", Icon: CheckCircle2 },
  ok: { label: "Consume in moderation", color: "bg-moderate text-accent-foreground", Icon: AlertTriangle },
  avoid: { label: "Better to avoid", color: "bg-harmful text-primary-foreground", Icon: XCircle },
} as const;

export const PersonalAdvice = ({ advice, hasProfile }: { advice: Advice; hasProfile: boolean }) => {
  if (!hasProfile) {
    return (
      <Card className="p-4 flex items-center gap-3 border-dashed">
        <User className="w-5 h-5 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Set up your <strong>Health Profile</strong> to see personalized suitability.
        </p>
      </Card>
    );
  }
  const m = meta[advice.suitability];
  const Icon = m.Icon;
  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${m.color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Personalized Advice</div>
          <div className="font-bold font-heading">{m.label}</div>
        </div>
      </div>
      {advice.warnings.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {advice.warnings.map((w) => (
            <Badge key={w} variant="outline" className="border-harmful/40 text-harmful">{w}</Badge>
          ))}
        </div>
      )}
      {advice.positives.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {advice.positives.map((p) => (
            <Badge key={p} variant="outline" className="border-safe/40 text-safe">{p}</Badge>
          ))}
        </div>
      )}
    </Card>
  );
};

export default PersonalAdvice;