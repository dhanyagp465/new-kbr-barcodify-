import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Send } from "lucide-react";

interface Props {
  barcode: string;
  onSubmitted: () => void;
}

const ContributeProduct = ({ barcode, onSubmitted }: Props) => {
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("");
  const [ingredients, setIngredients] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Product name is required");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/submit-contribution`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({ barcode, name, brand, category, ingredients }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Submission failed");
        return;
      }
      toast.success("Thanks! Your submission is pending review.");
      onSubmitted();
    } catch {
      toast.error("Network error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container mx-auto px-4 py-8">
      <Card className="max-w-2xl mx-auto p-6">
        <h3 className="text-xl font-semibold mb-2">Product not found</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Help grow the database. Submit details for barcode{" "}
          <span className="font-mono">{barcode}</span> — admins will review it.
        </p>
        <form onSubmit={submit} className="space-y-3">
          <Input
            placeholder="Product name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={200}
            required
          />
          <Input
            placeholder="Brand"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            maxLength={100}
          />
          <Input
            placeholder="Category (e.g. Snacks, Beverages)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            maxLength={100}
          />
          <Textarea
            placeholder="Ingredients (comma separated)"
            value={ingredients}
            onChange={(e) => setIngredients(e.target.value)}
            maxLength={4000}
            rows={4}
          />
          <Button type="submit" disabled={submitting} className="w-full">
            <Send className="mr-2 h-4 w-4" />
            {submitting ? "Submitting..." : "Submit for review"}
          </Button>
        </form>
      </Card>
    </section>
  );
};

export default ContributeProduct;