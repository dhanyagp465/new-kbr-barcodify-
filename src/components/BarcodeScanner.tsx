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
        (decodedText) => {
          onScan(decodedText);
          scannerRef.current?.stop().catch(() => {});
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
    <section id="scanner" className="py-24">
      <div className="container mx-auto px-4 max-w-lg">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 shadow-lg" style={{ background: "var(--gradient-hero)" }}>
            <ScanBarcode className="w-7 h-7 text-white" />
          </div>
          <h2 className="font-heading text-3xl font-bold text-foreground mb-2">Scan a Product</h2>
          <p className="text-muted-foreground">Use your camera or enter a barcode number</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="rounded-3xl border border-border overflow-hidden"
          style={{ background: "var(--gradient-card)", boxShadow: "var(--shadow-card)" }}
        >
          {/* Mode toggle */}
          <div className="flex bg-muted/60 border-b border-border">
            <button
              onClick={() => { stopCamera(); setMode("manual"); }}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-semibold transition-all border-b-2 ${
                mode === "manual"
                  ? "border-primary text-primary bg-card"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Keyboard className="w-4 h-4" /> Manual Entry
            </button>
            <button
              onClick={() => startCamera()}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-semibold transition-all border-b-2 ${
                mode === "camera"
                  ? "border-primary text-primary bg-card"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Camera className="w-4 h-4" /> Camera Scan
            </button>
          </div>

          <div className="p-6">
            <AnimatePresence mode="wait">
              {mode === "camera" ? (
                <motion.div
                  key="camera"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  {/* Camera viewfinder */}
                  <div className="relative overflow-hidden rounded-2xl bg-black aspect-[4/3] shadow-inner">
                    <div id="barcode-reader" ref={readerRef} className="w-full h-full [&_video]:w-full [&_video]:h-full [&_video]:object-cover" />

                    {/* Viewfinder overlay */}
                    {!cameraError && (
                      <div className="absolute inset-0 pointer-events-none">
                        {/* Dark vignette */}
                        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/30" />
                        {/* Corner brackets */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="relative w-[78%] max-w-[290px] aspect-[16/9]">
                            {/* Bracket corners */}
                            <span className="absolute -top-1 -left-1 w-7 h-7 border-t-[3px] border-l-[3px] border-primary rounded-tl-lg" />
                            <span className="absolute -top-1 -right-1 w-7 h-7 border-t-[3px] border-r-[3px] border-primary rounded-tr-lg" />
                            <span className="absolute -bottom-1 -left-1 w-7 h-7 border-b-[3px] border-l-[3px] border-primary rounded-bl-lg" />
                            <span className="absolute -bottom-1 -right-1 w-7 h-7 border-b-[3px] border-r-[3px] border-primary rounded-br-lg" />
                            {/* Scanning laser line */}
                            <div
                              className="animate-scan-line absolute left-3 right-3 h-[2px] rounded-full"
                              style={{
                                background: "linear-gradient(90deg, transparent, hsl(152 65% 50%), transparent)",
                                boxShadow: "0 0 10px 2px hsl(152 65% 50% / 0.7)",
                              }}
                            />
                          </div>
                        </div>
                        {/* Scan hint */}
                        <div className="absolute bottom-3 left-0 right-0 text-center">
                          <span className="text-xs text-white/70 font-medium bg-black/30 px-3 py-1 rounded-full backdrop-blur-sm">
                            Align barcode within the frame
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Loading overlay */}
                    {(isStarting || isLoading) && !cameraError && (
                      <div className="absolute inset-0 bg-background/60 backdrop-blur-sm flex flex-col items-center justify-center gap-3">
                        <Loader2 className="w-10 h-10 animate-spin text-primary" />
                        <p className="text-sm text-foreground font-semibold">
                          {isLoading ? "Fetching product…" : "Starting camera…"}
                        </p>
                      </div>
                    )}

                    {/* Camera controls */}
                    {!cameraError && (
                      <div className="absolute top-3 right-3 flex gap-2">
                        <button
                          onClick={switchCamera}
                          title="Switch camera"
                          className="bg-black/50 backdrop-blur-sm p-2.5 rounded-full text-white hover:bg-black/70 transition-colors"
                        >
                          <SwitchCamera className="w-4 h-4" />
                        </button>
                        <button
                          onClick={stopCamera}
                          title="Close scanner"
                          className="bg-black/50 backdrop-blur-sm p-2.5 rounded-full text-white hover:bg-black/70 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {/* Error overlay */}
                    {cameraError && (
                      <div className="absolute inset-0 bg-background/92 flex flex-col items-center justify-center gap-4 p-6 text-center">
                        <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center">
                          <Camera className="w-7 h-7 text-destructive" />
                        </div>
                        <p className="text-sm text-destructive font-semibold max-w-xs">{cameraError}</p>
                        <div className="flex gap-2">
                          <button
                            onClick={retryCamera}
                            className="flex items-center gap-2 text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
                            style={{ background: "var(--gradient-hero)" }}
                          >
                            <RefreshCw className="w-4 h-4" /> Retry
                          </button>
                          <button
                            onClick={() => { stopCamera(); setMode("manual"); }}
                            className="bg-muted text-foreground px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-muted/80 transition-colors"
                          >
                            Enter manually
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="manual"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleManualSubmit}
                  className="space-y-4"
                >
                  {/* Decorative scanner icon */}
                  <div className="flex justify-center py-4">
                    <div
                      className="w-20 h-20 rounded-2xl flex items-center justify-center shadow-lg"
                      style={{ background: "var(--gradient-hero)" }}
                    >
                      <ScanBarcode className="w-10 h-10 text-white" />
                    </div>
                  </div>
                  <input
                    type="text"
                    value={manualCode}
                    onChange={e => setManualCode(e.target.value)}
                    placeholder="Enter barcode number (e.g. 3017620422003)"
                    className="w-full px-4 py-3.5 rounded-xl bg-muted/60 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-all"
                  />
                  <button
                    type="submit"
                    disabled={!manualCode.trim() || isLoading}
                    className="w-full flex items-center justify-center gap-2 text-primary-foreground py-3.5 rounded-xl font-bold disabled:opacity-50 transition-all hover:opacity-90 shadow-lg text-base"
                    style={{ background: "var(--gradient-hero)", boxShadow: isLoading ? "none" : "var(--shadow-hero)" }}
                  >
                    {isLoading ? (
                      <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing…</>
                    ) : (
                      <><ScanBarcode className="w-5 h-5" /> Analyze Product</>
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Quick try samples */}
            <div className="mt-5 pt-4 border-t border-border/60 text-center">
              <p className="text-xs text-muted-foreground mb-2 font-medium">Try a sample product:</p>
              <div className="flex flex-wrap justify-center gap-2">
                {[
                  { label: "Nutella", code: "3017620422003" },
                  { label: "Coca-Cola", code: "5449000000996" },
                  { label: "Oreo", code: "7622210449283" },
                ].map(({ label, code }) => (
                  <button
                    key={label}
                    onClick={() => { setManualCode(code); setMode("manual"); stopCamera(); }}
                    className="px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary hover:bg-primary/20 transition-colors border border-primary/15"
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
