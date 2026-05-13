import { useEffect, useState } from "react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import BarcodeScanner from "@/components/BarcodeScanner";
import ProductView from "@/components/ProductView";
import Footer from "@/components/Footer";
import Chatbot from "@/components/Chatbot";
import ContributeProduct from "@/components/ContributeProduct";
import { fetchProduct, fetchAlternatives, fetchAISuggestedAlternatives, type ProductData, type AlternativeProduct } from "@/lib/openFoodFacts";
import { analyzeIngredients, type AnalysisResult } from "@/lib/ingredientAnalysis";
import { loadProfile, personalizeProduct, awardCoins, type HealthProfile, type PersonalAdvice as Advice } from "@/lib/healthProfile";

const Index = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [product, setProduct] = useState<ProductData | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [alternatives, setAlternatives] = useState<AlternativeProduct[]>([]);
  const [missingBarcode, setMissingBarcode] = useState<string | null>(null);
  const [profile, setProfile] = useState<HealthProfile>(loadProfile());
  const [advice, setAdvice] = useState<Advice | null>(null);

  useEffect(() => {
    const update = () => setProfile(loadProfile());
    window.addEventListener("healthProfileUpdated", update);
    return () => window.removeEventListener("healthProfileUpdated", update);
  }, []);

  const handleScan = async (barcode: string) => {
    setIsLoading(true);
    setProduct(null);
    setAnalysis(null);
    setAlternatives([]);
    setMissingBarcode(null);

    try {
      const productData = await fetchProduct(barcode);
      if (!productData) {
        toast.error("Product not found. Help us by submitting it below.");
        setMissingBarcode(barcode);
        setIsLoading(false);
        return;
      }

      setProduct(productData);

      const result = analyzeIngredients(productData.ingredients);
      setAnalysis(result);

      const personalAdvice = personalizeProduct(profile, productData.ingredients, productData.nutriments);
      setAdvice(personalAdvice);

      const earned = awardCoins(barcode, personalAdvice.suitability, productData.nutritionGrade);
      if (earned > 0) toast.success(`+${earned} Healthy Coins`);

      // Fetch alternatives in background
      const alts = await fetchAlternatives(
        productData.category,
        productData.nutritionGrade,
        {
          nutriments: productData.nutriments,
          ingredients: productData.ingredients,
          code: productData.code,
        }
      );
      if (alts.length >= 2) {
        setAlternatives(alts);
      } else {
        const aiAlts = await fetchAISuggestedAlternatives(
          productData.name,
          productData.category,
          productData.ingredients
        );
        setAlternatives([...alts, ...aiAlts]);
      }

      toast.success(`Analyzed: ${productData.name}`);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <BarcodeScanner onScan={handleScan} isLoading={isLoading} />
      {product && analysis && (
        <ProductView
          product={product}
          analysis={analysis}
          alternatives={alternatives}
          advice={advice}
          hasProfile={Boolean(profile.allergies.length || profile.conditions.length || profile.dietary.length || profile.heightCm)}
        />
      )}
      {missingBarcode && !product && (
        <ContributeProduct
          barcode={missingBarcode}
          onSubmitted={() => setMissingBarcode(null)}
        />
      )}
      <Footer />
      <Chatbot product={product} analysis={analysis} />
    </div>
  );
};

export default Index;
