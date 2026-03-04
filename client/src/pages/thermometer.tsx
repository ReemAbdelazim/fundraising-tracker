import { useQuery } from "@tanstack/react-query";
import { type Fundraiser } from "@shared/schema";
import { motion } from "framer-motion";
import { useEffect, useRef, useState, useCallback } from "react";
import confetti from "canvas-confetti";
import { Maximize, Minimize } from "lucide-react";
import campaignImage from "@assets/image_1772603720793.png";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function fireConfetti() {
  const duration = 5000;
  const end = Date.now() + duration;

  const frame = () => {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 70,
      origin: { x: 0, y: 0.6 },
      colors: ["#FFD700", "#3b82f6", "#60a5fa", "#FFA500", "#ffffff"],
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 70,
      origin: { x: 1, y: 0.6 },
      colors: ["#FFD700", "#3b82f6", "#60a5fa", "#FFA500", "#ffffff"],
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  };

  frame();
}

export default function ThermometerPage() {
  const [hasTriggeredConfetti, setHasTriggeredConfetti] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const prevPercentageRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: fundraiser, isLoading } = useQuery<Fundraiser>({
    queryKey: ["/api/fundraiser"],
    refetchInterval: 2000,
  });

  const percentage = fundraiser && fundraiser.goal > 0
    ? Math.min((fundraiser.totalRaised / fundraiser.goal) * 100, 100)
    : 0;

  useEffect(() => {
    if (percentage >= 100 && prevPercentageRef.current < 100 && !hasTriggeredConfetti) {
      setHasTriggeredConfetti(true);
      fireConfetti();
    }
    if (percentage < 100) {
      setHasTriggeredConfetti(false);
    }
    prevPercentageRef.current = percentage;
  }, [percentage, hasTriggeredConfetti]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  if (isLoading || !fundraiser) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950" data-testid="loading-state">
        <div className="animate-pulse text-muted-foreground text-xl">Loading thermometer...</div>
      </div>
    );
  }

  const tickMarks = [0, 25, 50, 75, 100];

  return (
    <div
      ref={containerRef}
      className="h-screen w-screen flex bg-white dark:bg-slate-950 relative select-none"
      data-testid="thermometer-container"
    >
      <button
        onClick={toggleFullscreen}
        className="absolute top-4 right-4 z-50 p-2.5 rounded-md bg-black/5 dark:bg-white/10 backdrop-blur-sm transition-opacity opacity-40 hover:opacity-100"
        data-testid="button-fullscreen"
        title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
      >
        {isFullscreen
          ? <Minimize className="w-5 h-5 text-slate-600 dark:text-slate-300" />
          : <Maximize className="w-5 h-5 text-slate-600 dark:text-slate-300" />
        }
      </button>

      <div className="h-full flex-shrink-0 flex items-center justify-center bg-white dark:bg-slate-950" style={{ width: "42%" }}>
        <img
          src={campaignImage}
          alt="Sponsor an Orphan, Support a Family"
          className="w-full h-full object-contain"
          data-testid="img-campaign"
        />
      </div>

      <div className="flex-1 flex items-center justify-center p-6 lg:p-10 bg-gradient-to-br from-slate-50 via-blue-50/20 to-white dark:from-slate-900 dark:via-blue-950/10 dark:to-slate-950">
        <div className="flex items-center justify-center gap-10 lg:gap-16 xl:gap-20 w-full h-full max-h-[700px]">

          <div className="flex flex-col items-center h-full max-h-[620px] relative" style={{ minWidth: "160px" }}>
            <div
              className="px-5 py-2 rounded-full font-bold text-sm whitespace-nowrap z-10 mb-2"
              style={{
                background: "linear-gradient(135deg, #C6930A, #F5D060, #D4A017, #F5D060, #C6930A)",
                color: "#3A2800",
                boxShadow: "0 6px 24px rgba(212, 160, 23, 0.45), inset 0 1px 2px rgba(255,255,255,0.5)",
                border: "2px solid rgba(180, 130, 0, 0.25)",
              }}
              data-testid="text-goal"
            >
              GOAL: {formatCurrency(fundraiser.goal)}
            </div>

            <div className="flex-1 flex flex-col items-center w-full relative">
              <div
                className="relative flex-1 rounded-t-full"
                style={{
                  width: "90px",
                  background: "linear-gradient(to right, #d1d5db, #e5e7eb, #f3f4f6, #e5e7eb, #d1d5db)",
                  border: "4px solid #b0b8c4",
                  borderBottom: "none",
                  boxShadow: "inset 4px 0 8px rgba(0,0,0,0.06), inset -4px 0 8px rgba(0,0,0,0.06)",
                }}
              >
                <div
                  className="absolute left-0 right-0 bottom-0 w-full"
                  style={{ height: `${percentage}%` }}
                >
                  <motion.div
                    className="absolute inset-0 rounded-t-full"
                    style={{
                      background: "linear-gradient(to right, #1554b0, #1e6dd4, #3b82f6, #60a5fa, #3b82f6, #1e6dd4, #1554b0)",
                      boxShadow: "inset 0 4px 16px rgba(255,255,255,0.25), inset 0 -2px 8px rgba(0,0,0,0.1)",
                    }}
                    initial={{ height: 0 }}
                    animate={{ height: "100%" }}
                    transition={{ duration: 1.4, ease: "easeOut" }}
                  />
                  <motion.div
                    className="absolute rounded-t-full"
                    style={{
                      left: "20%",
                      top: 0,
                      bottom: 0,
                      width: "25%",
                      background: "linear-gradient(to right, transparent, rgba(255,255,255,0.35), transparent)",
                    }}
                    initial={{ height: 0 }}
                    animate={{ height: "100%" }}
                    transition={{ duration: 1.4, ease: "easeOut" }}
                  />
                </div>

                {tickMarks.map((tick) => (
                  <div
                    key={tick}
                    className="absolute flex items-center"
                    style={{
                      bottom: `${tick}%`,
                      transform: "translateY(50%)",
                      right: "-48px",
                    }}
                  >
                    <div className="w-3.5 h-0.5 bg-slate-400 dark:bg-slate-500" />
                    <span className="ml-1.5 text-xs text-muted-foreground font-medium whitespace-nowrap">
                      {tick}%
                    </span>
                  </div>
                ))}

                {tickMarks.map((tick) => (
                  <div
                    key={`left-${tick}`}
                    className="absolute flex items-center"
                    style={{
                      bottom: `${tick}%`,
                      transform: "translateY(50%)",
                      left: "-18px",
                    }}
                  >
                    <div className="w-3.5 h-0.5 bg-slate-400 dark:bg-slate-500" />
                  </div>
                ))}
              </div>

              <div
                className="relative flex items-center justify-center -mt-2"
                style={{
                  width: "130px",
                  height: "130px",
                  borderRadius: "50%",
                  background: percentage > 0
                    ? "radial-gradient(circle at 35% 35%, #60a5fa, #3b82f6, #1e6dd4, #1554b0)"
                    : "radial-gradient(circle at 35% 35%, #f3f4f6, #e5e7eb, #d1d5db)",
                  border: "4px solid #b0b8c4",
                  boxShadow: percentage > 0
                    ? "0 8px 32px rgba(59, 130, 246, 0.45), inset 0 4px 12px rgba(255,255,255,0.2)"
                    : "inset 4px 0 8px rgba(0,0,0,0.06)",
                }}
              >
                {percentage > 0 && (
                  <div
                    className="absolute rounded-full"
                    style={{
                      top: "12%",
                      left: "18%",
                      width: "30%",
                      height: "25%",
                      background: "radial-gradient(ellipse, rgba(255,255,255,0.35), transparent)",
                      filter: "blur(2px)",
                    }}
                  />
                )}
                <span
                  className="text-sm font-bold relative z-10"
                  style={{
                    color: percentage > 0 ? "white" : "#94a3b8",
                    textShadow: percentage > 0 ? "0 1px 4px rgba(0,0,0,0.3)" : "none",
                  }}
                  data-testid="text-raised"
                >
                  {formatCurrency(fundraiser.totalRaised)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center">
            <motion.div
              className="text-center"
              key={percentage.toFixed(1)}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <span
                className="font-black leading-none block"
                style={{
                  fontSize: "clamp(4.5rem, 12vw, 9rem)",
                  background: percentage >= 100
                    ? "linear-gradient(180deg, #F5D060, #D4A017, #C6930A)"
                    : "linear-gradient(180deg, #60a5fa, #3b82f6, #1e6dd4)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  filter: percentage >= 100
                    ? "drop-shadow(0 4px 8px rgba(212, 160, 23, 0.4))"
                    : "drop-shadow(0 4px 8px rgba(59, 130, 246, 0.35))",
                  letterSpacing: "-0.04em",
                }}
                data-testid="text-percentage"
              >
                {percentage.toFixed(0)}%
              </span>
              <span
                className="text-base text-muted-foreground font-medium mt-2 block"
                style={{ letterSpacing: "0.1em" }}
              >
                {percentage >= 100 ? "GOAL REACHED!" : "OF GOAL REACHED"}
              </span>
            </motion.div>

            {fundraiser.donations.length > 0 && (
              <div className="mt-5">
                <p className="text-center text-sm text-muted-foreground" data-testid="text-donation-count">
                  {fundraiser.donations.length} donation{fundraiser.donations.length !== 1 ? "s" : ""} received
                </p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
