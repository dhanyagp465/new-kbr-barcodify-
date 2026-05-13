import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Keyboard, Loader2, RefreshCw, SwitchCamera, X, ScanBarcode } from "lucide-react";

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  isLoading: boolean;
}

const BarcodeScanner = ({ onScan, isLoading }: BarcodeScannerProps) => {
  const [mode, setMode] = useState<"camera" | "manual">("manual");
  const [manualCode, setManualCode] = useState("");
  const [cameraError, setCameraError] = useState("");
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [isStarting, setIsStarting] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const readerRef = useRef<HTMLDivElement>(null);
  const lastScanned = useRef<string>("");
  const isProcessing = useRef(false);

  useEffect(() => {
    return () => {
      if (scannerRef.current?.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const startCamera = async (camera: "environment" | "user" = facingMode) => {
    setMode("camera");
    setCameraError("");
    setIsStarting(true);
    lastScanned.current = "";
    isProcessing.current = false;
    
    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode("barcode-reader");
      }
      if (scannerRef.current.isScanning) {
        await scannerRef.current.stop().catch(() => {});
      }
      await scannerRef.current.start(
        { facingMode: camera },
        { fps: 10, qrbox: { width: 280, height: 150 } },
        async (decodedText) => {
          if (isProcessing.current || decodedText === lastScanned.current) return;
          
          isProcessing.current = true;
          lastScanned.current = decodedText;
          
          // Stop camera first to avoid UI blinking during re-renders
          try {
            await scannerRef.current?.stop();
          } catch (e) {
            console.warn("Stop scanner failed:", e);
          }
          
          onScan(decodedText);
          setMode("manual"); // Switch to manual after successful scan to show details clearly
          isProcessing.current = false;
        },
        () => {}
      );
    } catch (err: any) {
      const msg = err?.message || String(err);
      if (/permission|denied|notallowed/i.test(msg)) {
        setCameraError("Camera permission denied. Please allow camera access in your browser settings.");
      } else if (/notfound|no camera/i.test(msg)) {
        setCameraError("No camera detected on this device.");
      } else {
        setCameraError("Could not start camera. Try again or enter the barcode manually.");
      }
    } finally {
      setIsStarting(false);
    }
  };

  const stopCamera = () => {
    scannerRef.current?.stop().catch(() => {});
    setMode("manual");
    setCameraError("");
  };

  const switchCamera = async () => {
    const next = facingMode === "environment" ? "user" : "environment";
    setFacingMode(next);
    await startCamera(next);
  };

  const retryCamera = () => {
    setCameraError("");
    startCamera();
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) onScan(manualCode.trim());
  };

  return (
    <section id="scanner" className="py-24 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="container mx-auto px-4 max-w-lg relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl mb-6 shadow-2xl shadow-primary/20 animate-float" style={{ background: "var(--gradient-hero)" }}>
            <ScanBarcode className="w-8 h-8 text-white" />
          </div>
          <h2 className="font-heading text-4xl font-black text-foreground mb-3 tracking-tight">Scan a Product</h2>
          <p className="text-muted-foreground font-medium text-lg">Use your camera or enter a barcode number</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="rounded-[2.5rem] border border-border/50 overflow-hidden glass shadow-2xl"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          {/* Mode toggle */}
          <div className="flex p-2 gap-2 bg-muted/40 border-b border-border/50">
            <button
              onClick={() => { stopCamera(); setMode("manual"); }}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold transition-all ${
                mode === "manual"
                  ? "bg-card text-primary shadow-sm ring-1 ring-border/50"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              <Keyboard className="w-4 h-4" /> Manual Entry
            </button>
            <button
              onClick={() => startCamera()}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-bold transition-all ${
                mode === "camera"
                  ? "bg-card text-primary shadow-sm ring-1 ring-border/50"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              <Camera className="w-4 h-4" /> Camera Scan
            </button>
          </div>

          <div className="p-8">
            <AnimatePresence mode="wait">
              {mode === "camera" ? (
                <motion.div
                  key="camera"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-4"
                >
                  {/* Camera viewfinder */}
                  <div className="relative overflow-hidden rounded-3xl bg-black aspect-[4/3] shadow-2xl border border-white/10">
                    <div id="barcode-reader" ref={readerRef} className="w-full h-full [&_video]:w-full [&_video]:h-full [&_video]:object-cover" />

                    {/* Viewfinder overlay */}
                    {!cameraError && (
                      <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/40" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="relative w-[80%] max-w-[300px] aspect-[16/9]">
                            {/* Bracket corners with glow */}
                            <span className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-xl shadow-[0_0_15px_hsl(152,65%,50%)]" />
                            <span className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-xl shadow-[0_0_15px_hsl(152,65%,50%)]" />
                            <span className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-xl shadow-[0_0_15px_hsl(152,65%,50%)]" />
                            <span className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-xl shadow-[0_0_15px_hsl(152,65%,50%)]" />
                            
                            {/* Scanning laser line */}
                            <div
                              className="animate-scan-line absolute left-4 right-4 h-[3px] rounded-full"
                              style={{
                                background: "linear-gradient(90deg, transparent, hsl(152 65% 50%), transparent)",
                                boxShadow: "0 0 20px 4px hsl(152 65% 50% / 0.8)",
                              }}
                            />
                          </div>
                        </div>
                        <div className="absolute bottom-4 left-0 right-0 text-center">
                          <span className="text-[10px] uppercase tracking-widest text-white font-black bg-black/50 px-4 py-1.5 rounded-full backdrop-blur-md border border-white/10">
                            Align barcode to scan
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Loading overlay */}
                    {(isStarting || isLoading) && !cameraError && (
                      <div className="absolute inset-0 bg-background/80 backdrop-blur-md flex flex-col items-center justify-center gap-4">
                        <div className="relative">
                          <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                          <Loader2 className="w-12 h-12 animate-spin text-primary relative z-10" />
                        </div>
                        <p className="text-sm text-foreground font-black uppercase tracking-wider">
                          {isLoading ? "Analyzing..." : "Opening Camera..."}
                        </p>
                      </div>
                    )}

                    {/* Camera controls */}
                    {!cameraError && (
                      <div className="absolute top-4 right-4 flex gap-2">
                        <button
                          onClick={switchCamera}
                          className="bg-black/40 backdrop-blur-md p-3 rounded-2xl text-white hover:bg-black/60 transition-all border border-white/10"
                        >
                          <SwitchCamera className="w-5 h-5" />
                        </button>
                        <button
                          onClick={stopCamera}
                          className="bg-black/40 backdrop-blur-md p-3 rounded-2xl text-white hover:bg-black/60 transition-all border border-white/10"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    )}

                    {/* Error overlay */}
                    {cameraError && (
                      <div className="absolute inset-0 bg-background/95 flex flex-col items-center justify-center gap-6 p-8 text-center">
                        <div className="w-16 h-16 rounded-3xl bg-destructive/10 flex items-center justify-center">
                          <Camera className="w-8 h-8 text-destructive" />
                        </div>
                        <p className="text-sm text-foreground font-bold leading-relaxed">{cameraError}</p>
                        <div className="flex flex-col w-full gap-3">
                          <button
                            onClick={retryCamera}
                            className="flex items-center justify-center gap-2 text-primary-foreground w-full py-4 rounded-2xl font-black shadow-xl"
                            style={{ background: "var(--gradient-hero)" }}
                          >
                            <RefreshCw className="w-4 h-4" /> Try Again
                          </button>
                          <button
                            onClick={() => { stopCamera(); setMode("manual"); }}
                            className="text-muted-foreground font-bold text-sm hover:text-foreground transition-colors"
                          >
                            Use Manual Entry Instead
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="manual"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={handleManualSubmit}
                  className="space-y-6"
                >
                  <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-primary to-accent rounded-2xl blur opacity-20 group-focus-within:opacity-40 transition duration-500" />
                    <input
                      type="text"
                      value={manualCode}
                      onChange={e => setManualCode(e.target.value)}
                      placeholder="Barcode number (e.g. 3017620422003)"
                      className="relative w-full px-6 py-5 rounded-2xl bg-card border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-lg font-medium"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!manualCode.trim() || isLoading}
                    className="group relative w-full flex items-center justify-center gap-3 text-primary-foreground py-5 rounded-2xl font-black disabled:opacity-50 transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/30 text-lg overflow-hidden"
                    style={{ background: "var(--gradient-hero)" }}
                  >
                    <div className="absolute inset-0 bg-white/10 -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                    {isLoading ? (
                      <><Loader2 className="w-6 h-6 animate-spin" /> Analyzing...</>
                    ) : (
                      <><ScanBarcode className="w-6 h-6" /> Analyze Now</>
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Premium Sample Toggles */}
            <div className="mt-8 pt-6 border-t border-border/30">
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4 font-black text-center">Quick Test Samples</p>
              <div className="flex flex-wrap justify-center gap-3">
                {[
                  { label: "Nutella", code: "3017620422003" },
                  { label: "Coca-Cola", code: "5449000000996" },
                  { label: "Oreo", code: "7622210449283" },
                ].map(({ label, code }) => (
                  <button
                    key={label}
                    onClick={() => { setManualCode(code); setMode("manual"); stopCamera(); }}
                    className="px-4 py-2 rounded-xl text-xs font-black glass border border-border/50 hover:border-primary/50 hover:text-primary transition-all shadow-sm active:scale-95"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default BarcodeScanner;
