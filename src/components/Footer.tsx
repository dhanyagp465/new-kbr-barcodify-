import { Scan } from "lucide-react";

const Footer = () => (
  <footer className="border-t border-border bg-card py-10">
    <div className="container mx-auto px-4 text-center">
      <div className="flex items-center justify-center gap-2 mb-3">
        <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
          <Scan className="w-4 h-4 text-primary-foreground" />
        </div>
        <span className="font-heading font-bold text-foreground">Barcodeify</span>
      </div>
      <p className="text-sm text-muted-foreground mb-2">
        Smart product analysis powered by OpenFoodFacts.
      </p>
      <p className="text-xs text-muted-foreground">
        © {new Date().getFullYear()} Barcodeify. Made for healthier choices.
      </p>
    </div>
  </footer>
);

export default Footer;
