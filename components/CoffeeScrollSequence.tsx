"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform, useMotionValueEvent, AnimatePresence } from "framer-motion";

export default function CoffeeScrollSequence() {
  const FRAME_COUNT = 150; // End exactly on the clean, perfect liquid suspended matrix frame (removing the last 40 ugly artifact noise frames)
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const [imagesLoaded, setImagesLoaded] = useState(0);
  const [loadingComplete, setLoadingComplete] = useState(false);

  // High performance scroll tracking targeted to the 400vh container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Premium buttery-smooth scroll interpolation
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // 1) Preload image sequence elegantly
  useEffect(() => {
    let isCancelled = false;
    let loadedCount = 0;
    const loadedImages: HTMLImageElement[] = [];

    for (let i = 0; i < FRAME_COUNT; i++) {
        const img = new Image();
        img.src = `/sequence/frame_${i}.jpg`;
        
        img.onload = () => {
            if (isCancelled) return;
            loadedCount++;
            setImagesLoaded(loadedCount);
            if (loadedCount === FRAME_COUNT) {
                setImages(loadedImages);
            }
        };
        
        img.onerror = () => {
           console.warn(`Frame ${i} failed to load.`);
           if (isCancelled) return;
           loadedCount++; 
           if (loadedCount === FRAME_COUNT) {
                setImages(loadedImages);
            }
        };
        
        loadedImages.push(img);
    }
    
    return () => { isCancelled = true; };
  }, []);

  // 2) Trigger loading complete overlay gracefully
  useEffect(() => {
      if (images.length === FRAME_COUNT) {
          // Add a subtle delay to perceive the 100% state
          const timeout = setTimeout(() => {
             setLoadingComplete(true);
          }, 400); 
          return () => clearTimeout(timeout);
      }
  }, [images]);

  // 3) Optimal Canvas drawing logic mapping directly into pure #000 void
  const drawFrame = (frameIndex: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !images[frameIndex]) return;

    const img = images[frameIndex];
    if (!img.complete || img.width === 0) return;

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    
    const ratio = Math.min(canvasWidth / img.width, canvasHeight / img.height);
    const newWidth = img.width * ratio;
    const newHeight = img.height * ratio;
    const startX = (canvasWidth - newWidth) / 2;
    const startY = (canvasHeight - newHeight) / 2;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    
    // Background seamless blend mapping
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    
    ctx.drawImage(img, startX, startY, newWidth, newHeight);
  };

  // 4) Map Framer smooth value directly to Canvas Render updates directly (60fps synced)
  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (images.length === FRAME_COUNT && loadingComplete) {
        const frameIndex = Math.min(
            FRAME_COUNT - 1,
            Math.floor(latest * FRAME_COUNT)
        );
        requestAnimationFrame(() => drawFrame(frameIndex));
    }
  });

  // 5) High DPI resolution / Resize adjustments
  useEffect(() => {
    const handleResize = () => {
      if (!canvasRef.current || !images.length) return;
      
      const canvas = canvasRef.current;
      const dpr = window.devicePixelRatio || 1;
      
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      
      drawFrame(Math.min(FRAME_COUNT - 1, Math.floor(smoothProgress.get() * FRAME_COUNT)));
    };
    
    window.addEventListener("resize", handleResize);
    if (images.length === FRAME_COUNT) {
       handleResize();
    }
    
    return () => window.removeEventListener("resize", handleResize);
  }, [images]); // eslint-disable-line react-hooks/exhaustive-deps

  // --- Scrollytelling Beat Mappings ---

  // Scroll explainer (0% -> 10% fade out)
  const opacityIndicator = useTransform(smoothProgress, [0, 0.1], [1, 0]);

  /* 
     Beat Ranges and opacity constraints:
     It occupies a ~20% stretch.
     Text fades in over first 10% (0.02)
     Stays visible
     Fades out over last 10% (0.02)
  */

  // Beat A: 0% to 20%
  const opacityA = useTransform(smoothProgress, [0.0, 0.02, 0.18, 0.20], [0, 1, 1, 0]);
  const yA = useTransform(smoothProgress, [0.0, 0.02, 0.18, 0.20], [20, 0, 0, -20]);

  // Beat B: 25% to 45%
  const opacityB = useTransform(smoothProgress, [0.25, 0.27, 0.43, 0.45], [0, 1, 1, 0]);
  const yB = useTransform(smoothProgress, [0.25, 0.27, 0.43, 0.45], [20, 0, 0, -20]);

  // Beat C: 50% to 70%
  const opacityC = useTransform(smoothProgress, [0.50, 0.52, 0.68, 0.70], [0, 1, 1, 0]);
  const yC = useTransform(smoothProgress, [0.50, 0.52, 0.68, 0.70], [20, 0, 0, -20]);

  // Beat D: 75% to 100% (Hold to end instead of fading out)
  const opacityD = useTransform(smoothProgress, [0.75, 0.77, 1.0, 1.0], [0, 1, 1, 1]);
  const yD = useTransform(smoothProgress, [0.75, 0.77, 1.0, 1.0], [20, 0, 0, 0]);

  return (
    <div ref={containerRef} className="relative w-full h-[400vh] bg-[#000000]">
      
      {/* 1. Loading UI Overlay */}
      <AnimatePresence>
        {!loadingComplete && (
          <motion.div 
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#000000]"
          >
             <div className="w-12 h-12 border border-white/10 border-t-white rounded-full animate-spin mb-6" />
             <div className="w-64 h-[1px] bg-white/10 overflow-hidden relative">
                 <div 
                    className="absolute top-0 left-0 h-full bg-white transition-all duration-100 ease-out" 
                    style={{ width: `${Math.round((imagesLoaded / FRAME_COUNT) * 100)}%` }} 
                 />
             </div>
             <div className="mt-8 text-white/50 tracking-[0.2em] text-[10px] font-semibold uppercase">
                Extracting {Math.round((imagesLoaded / FRAME_COUNT) * 100)}%
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Sticky Canvas */}
      <div className="sticky top-0 w-full h-screen overflow-hidden z-0 bg-[#000000] flex items-center justify-center">
        <canvas ref={canvasRef} className="pointer-events-none" />
      </div>

      {/* 3. Scrollytelling Fixed UI Overlay */}
      <div className="fixed inset-0 pointer-events-none z-20 px-6 md:px-24 lg:px-32 flex flex-col justify-center">
        
        {/* Scroll Indicator */}
        <motion.div 
            style={{ opacity: opacityIndicator }}
            className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center"
        >
            <span className="text-white/60 text-[10px] tracking-[0.2em] font-medium uppercase mb-4 drop-shadow-md">Scroll to Explore</span>
            <div className="w-[1px] h-12 bg-white/20 overflow-hidden relative drop-shadow-md">
                <motion.div 
                   animate={{ y: ["-100%", "200%"] }} 
                   transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }} 
                   className="w-full h-1/2 bg-white/80 absolute top-0" 
                />
            </div>
        </motion.div>

        {/* Beat A */}
        <motion.div 
            style={{ opacity: opacityA, y: yA }} 
            className="absolute inset-0 flex flex-col items-center justify-center"
        >
           <h1 className="text-5xl md:text-7xl lg:text-9xl font-semibold tracking-tight text-white/90 mb-6 text-center">
              THE PERFECT POUR
           </h1>
           <p className="text-xl md:text-2xl text-white/60 tracking-wider font-light text-center">
              Craft & Coffee, redefined.
           </p>
        </motion.div>

        {/* Beat B */}
        <motion.div 
            style={{ opacity: opacityB, y: yB }} 
            className="absolute inset-y-0 left-6 md:left-24 lg:left-32 flex flex-col justify-center w-full max-w-2xl"
        >
           <h2 className="text-5xl md:text-6xl lg:text-8xl font-semibold tracking-tight text-white/90 mb-6 leading-tight">
              PRECISION<br />CRAFTED
           </h2>
           <p className="text-lg md:text-xl text-white/60 tracking-wider font-light">
              Matte ceramic meets minimalist design.
           </p>
        </motion.div>

        {/* Beat C */}
        <motion.div 
            style={{ opacity: opacityC, y: yC }} 
            className="absolute inset-y-0 right-6 md:right-24 lg:right-32 flex flex-col justify-center items-end w-full max-w-2xl text-right"
        >
           <h2 className="text-5xl md:text-6xl lg:text-8xl font-semibold tracking-tight text-white/90 mb-6 leading-tight">
              DYNAMIC<br />ROAST
           </h2>
           <p className="text-lg md:text-xl text-white/60 tracking-wider font-light max-w-md">
              Every drop and crema globule suspended in time.
           </p>
        </motion.div>

        {/* Beat D */}
        <motion.div 
            style={{ opacity: opacityD, y: yD }} 
            className="absolute inset-0 flex flex-col items-center justify-center"
        >
           <h2 className="text-5xl md:text-7xl lg:text-9xl font-semibold tracking-tight text-white/90 mb-10 text-center drop-shadow-2xl">
              TASTE THE ART
           </h2>
           <p className="text-xl md:text-2xl text-white/60 tracking-wider font-light text-center mb-12">
              Experience the blend today.
           </p>
           <button className="pointer-events-auto px-10 py-5 bg-white/90 text-black font-semibold tracking-widest uppercase text-xs hover:bg-white hover:scale-105 transition-all duration-300 rounded shadow-[0_0_30px_rgba(255,255,255,0.1)]">
              Discover More
           </button>
        </motion.div>

      </div>
    </div>
  );
}
