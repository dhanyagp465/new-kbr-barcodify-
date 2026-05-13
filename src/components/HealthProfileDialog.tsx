import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Heart, Activity } from "lucide-react";
import { loadProfile, saveProfile, calcBMI, type HealthProfile } from "@/lib/healthProfile";
import { toast } from "sonner";

const ALLERGY_OPTIONS = ["peanut", "treenut", "gluten", "dairy", "soy", "egg", "shellfish", "fish", "sesame"];
const CONDITION_OPTIONS = ["diabetes", "hypertension", "cholesterol", "celiac"];
const DIET_OPTIONS = ["vegan", "vegetarian", "halal", "kosher"];

const Toggle = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
      active ? "bg-primary text-primary-foreground border-primary" : "bg-muted text-muted-foreground border-border hover:bg-muted/70"
    }`}
  >
    {children}
  </button>
);

export const HealthProfileDialog = ({ trigger }: { trigger?: React.ReactNode }) => {
  const [open, setOpen] = useState(false);
  const [p, setP] = useState<HealthProfile>(loadProfile());

  useEffect(() => {
    if (open) setP(loadProfile());
  }, [open]);

  const toggle = (field: "allergies" | "conditions" | "dietary", value: string) => {
    setP((prev) => {
      const arr = prev[field];
      return { ...prev, [field]: arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value] };
    });
  };

  const onSave = () => {
    saveProfile(p);
    toast.success("Health profile saved");
    setOpen(false);
  };

  const { bmi, category } = calcBMI(p);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="gap-2">
            <Heart className="w-4 h-4" /> Health Profile
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" /> Your Health Profile
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Age</Label>
              <Input type="number" value={p.age || ""} onChange={(e) => setP({ ...p, age: +e.target.value || undefined })} />
            </div>
            <div>
              <Label>Sex</Label>
              <select
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={p.sex || ""}
                onChange={(e) => setP({ ...p, sex: (e.target.value || undefined) as HealthProfile["sex"] })}
              >
                <option value="">—</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <Label>Height (cm)</Label>
              <Input type="number" value={p.heightCm || ""} onChange={(e) => setP({ ...p, heightCm: +e.target.value || undefined })} />
            </div>
            <div>
              <Label>Weight (kg)</Label>
              <Input type="number" value={p.weightKg || ""} onChange={(e) => setP({ ...p, weightKg: +e.target.value || undefined })} />
            </div>
          </div>

          {bmi && (
            <div className="rounded-lg bg-muted p-3 flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground">BMI</div>
                <div className="text-2xl font-bold font-heading">{bmi}</div>
              </div>
              <Badge variant="secondary">{category}</Badge>
            </div>
          )}

          <div>
            <Label>Goal</Label>
            <div className="flex gap-2 mt-1">
              {(["lose", "maintain", "gain"] as const).map((g) => (
                <Toggle key={g} active={p.goal === g} onClick={() => setP({ ...p, goal: p.goal === g ? undefined : g })}>
                  {g}
                </Toggle>
              ))}
            </div>
          </div>

          <div>
            <Label>Allergies</Label>
            <div className="flex flex-wrap gap-2 mt-1">
              {ALLERGY_OPTIONS.map((a) => (
                <Toggle key={a} active={p.allergies.includes(a)} onClick={() => toggle("allergies", a)}>{a}</Toggle>
              ))}
            </div>
          </div>

          <div>
            <Label>Health Conditions</Label>
            <div className="flex flex-wrap gap-2 mt-1">
              {CONDITION_OPTIONS.map((c) => (
                <Toggle key={c} active={p.conditions.includes(c)} onClick={() => toggle("conditions", c)}>{c}</Toggle>
              ))}
            </div>
          </div>

          <div>
            <Label>Dietary Preference</Label>
            <div className="flex flex-wrap gap-2 mt-1">
              {DIET_OPTIONS.map((d) => (
                <Toggle key={d} active={p.dietary.includes(d)} onClick={() => toggle("dietary", d)}>{d}</Toggle>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={onSave}>Save Profile</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default HealthProfileDialog;