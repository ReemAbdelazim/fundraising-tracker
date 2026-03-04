import { useQuery } from "@tanstack/react-query";
import { type Fundraiser } from "@shared/schema";
import { motion } from "framer-motion";
import { useEffect, useRef, useState, useCallback } from "react";
import confetti from "canvas-confetti";
import { Maximize, Minimize } from "lucide-react";
import bottomImage from "@assets/image_1772606274523.png";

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
      colors: ["#c9a84c", "#e8c96a", "#6b7c3f", "#9aad5c", "#fffdf8"],
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 70,
      origin: { x: 1, y: 0.6 },
      colors: ["#c9a84c", "#e8c96a", "#6b7c3f", "#9aad5c", "#fffdf8"],
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
}

function OliveBranch({ side }: { side: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 200 600"
      xmlns="http://www.w3.org/2000/svg"
      className="pointer-events-none fixed top-1/2 -translate-y-1/2 opacity-[0.15]"
      style={{
        width: "180px",
        ...(side === "left" ? { left: "-20px" } : { right: "-20px", transform: "translateY(-50%) scaleX(-1)" }),
        zIndex: 1,
      }}
    >
      <path d="M100 580 Q95 500 90 420 Q85 340 80 260 Q75 180 70 100" stroke="#9aad5c" strokeWidth="2" fill="none" />
      <ellipse cx="75" cy="130" rx="22" ry="11" fill="#6b7c3f" transform="rotate(-30 75 130)" />
      <ellipse cx="82" cy="165" rx="22" ry="11" fill="#6b7c3f" transform="rotate(20 82 165)" />
      <ellipse cx="72" cy="200" rx="22" ry="11" fill="#6b7c3f" transform="rotate(-25 72 200)" />
      <ellipse cx="80" cy="240" rx="20" ry="10" fill="#6b7c3f" transform="rotate(15 80 240)" />
      <ellipse cx="74" cy="278" rx="20" ry="10" fill="#6b7c3f" transform="rotate(-20 74 278)" />
      <ellipse cx="82" cy="315" rx="18" ry="9" fill="#6b7c3f" transform="rotate(10 82 315)" />
      <ellipse cx="75" cy="355" rx="18" ry="9" fill="#6b7c3f" transform="rotate(-15 75 355)" />
      <ellipse cx="83" cy="390" rx="16" ry="8" fill="#6b7c3f" transform="rotate(12 83 390)" />
      <ellipse cx="77" cy="425" rx="16" ry="8" fill="#6b7c3f" transform="rotate(-10 77 425)" />
      <circle cx="73" cy="128" r="3" fill="#9aad5c" opacity="0.6" />
      <circle cx="81" cy="198" r="3" fill="#9aad5c" opacity="0.6" />
      <circle cx="73" cy="275" r="2.5" fill="#9aad5c" opacity="0.5" />
    </svg>
  );
}

function ArchDecoration() {
  return (
    <div className="fixed top-0 left-1/2 -translate-x-1/2 pointer-events-none" style={{ width: "min(420px, 90vw)", zIndex: 1 }}>
      <svg viewBox="0 0 420 220" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", opacity: 0.12 }}>
        <path d="M10 220 C10 100 80 20 210 10 C340 20 410 100 410 220" stroke="#c9a84c" strokeWidth="1.5" fill="none" />
        <path d="M40 220 C40 115 100 45 210 35 C320 45 380 115 380 220" stroke="#c9a84c" strokeWidth="0.5" fill="none" opacity="0.5" />
        <circle cx="210" cy="10" r="4" fill="#c9a84c" opacity="0.6" />
        <circle cx="10" cy="220" r="3" fill="#c9a84c" opacity="0.4" />
        <circle cx="410" cy="220" r="3" fill="#c9a84c" opacity="0.4" />
      </svg>
    </div>
  );
}

function CrescentMoon() {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="fixed pointer-events-none"
      style={{ top: "28px", right: "60px", width: "44px", height: "44px", opacity: 0.22, zIndex: 3, animation: "float 6s ease-in-out infinite" }}
    >
      <path d="M22 6 A16 16 0 1 0 36 28 A10 10 0 1 1 22 6Z" fill="#c9a84c" />
    </svg>
  );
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
    if (percentage < 100) setHasTriggeredConfetti(false);
    prevPercentageRef.current = percentage;
  }, [percentage, hasTriggeredConfetti]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) containerRef.current?.requestFullscreen();
    else document.exitFullscreen();
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  if (isLoading || !fundraiser) {
    return (
      <div className="h-screen w-screen flex items-center justify-center" style={{ background: "#0c0c0e" }} data-testid="loading-state">
        <div className="animate-pulse" style={{ color: "rgba(245,240,232,0.55)", fontFamily: "'DM Sans', sans-serif" }}>Loading...</div>
      </div>
    );
  }

  const tickMarks = [0, 25, 50, 75, 100];

  return (
    <div
      ref={containerRef}
      className="h-screen w-screen relative select-none overflow-hidden"
      style={{
        background: "#0c0c0e",
        color: "#f5f0e8",
        fontFamily: "'DM Sans', sans-serif",
      }}
      data-testid="thermometer-container"
    >
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
      `}</style>

      <div
        className="fixed inset-0"
        style={{
          background: `
            radial-gradient(ellipse 70% 60% at 50% 110%, rgba(107,124,63,0.18) 0%, transparent 70%),
            radial-gradient(ellipse 40% 40% at 10% 20%, rgba(201,168,76,0.07) 0%, transparent 60%),
            radial-gradient(ellipse 50% 50% at 90% 80%, rgba(184,50,50,0.06) 0%, transparent 60%),
            #0c0c0e
          `,
          zIndex: 0,
        }}
      />

      <ArchDecoration />
      <OliveBranch side="left" />
      <OliveBranch side="right" />
      <CrescentMoon />

      <button
        onClick={toggleFullscreen}
        className="fixed top-4 right-4 p-2.5 rounded-md transition-opacity opacity-30 hover:opacity-80"
        style={{ zIndex: 50, background: "rgba(255,255,255,0.06)" }}
        data-testid="button-fullscreen"
        title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
      >
        {isFullscreen
          ? <Minimize className="w-5 h-5" style={{ color: "#f5f0e8" }} />
          : <Maximize className="w-5 h-5" style={{ color: "#f5f0e8" }} />
        }
      </button>

      <div
        className="relative h-full w-full grid"
        style={{
          gridTemplateColumns: "1fr 1px 420px",
          gridTemplateRows: "auto 1fr",
          zIndex: 2,
        }}
      >
        <div className="flex flex-col justify-center" style={{ padding: "36px 48px 24px 72px" }}>
          <span
            className="inline-flex items-center gap-2.5 mb-4"
            style={{ fontSize: "11px", fontWeight: 500, letterSpacing: "0.22em", textTransform: "uppercase", color: "#c9a84c" }}
          >
            <span style={{ display: "block", width: "28px", height: "1px", background: "#c9a84c" }} />
            Ramadan Iftar 2025
          </span>

          <p style={{ fontSize: "11px", letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(245,240,232,0.55)", marginBottom: "10px" }}>
            UW Orphan Sponsorship Program
          </p>

          <h1
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontWeight: 300,
              fontSize: "clamp(36px, 4.5vw, 60px)",
              lineHeight: 1.05,
              letterSpacing: "-0.01em",
              color: "#fffdf8",
              marginBottom: "4px",
            }}
          >
            Extending the <em style={{ fontStyle: "italic", color: "#e8c96a" }}>Olive Branch</em>
          </h1>

          <p
            style={{
              fontFamily: "'Amiri', serif",
              fontSize: "clamp(16px, 2vw, 22px)",
              color: "#9aad5c",
              letterSpacing: "0.04em",
              marginBottom: "16px",
              direction: "rtl",
            }}
          >
            &#x645;&#x62F;&#x651; &#x63A;&#x635;&#x646; &#x627;&#x644;&#x632;&#x64A;&#x62A;&#x648;&#x646;
          </p>

          <div style={{ width: "60px", height: "1px", background: "linear-gradient(to right, #c9a84c, transparent)", marginBottom: "16px" }} />

          <div className="flex items-start gap-6" style={{ marginBottom: "16px" }}>
            <p
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: "clamp(14px, 1.4vw, 17px)",
                fontWeight: 300,
                fontStyle: "italic",
                lineHeight: 1.6,
                color: "rgba(245,240,232,0.78)",
                flex: "1 1 0",
                minWidth: 0,
              }}
            >
              Every olive tree in Palestine tells a story of roots, resilience, and return.
              Tonight, over the shared table of iftar, we extend that branch —
              and invite you to help an orphan reach tomorrow.
            </p>

            <div style={{ width: "1px", height: "80px", background: "rgba(255,255,255,0.1)", flexShrink: 0, alignSelf: "center" }} />

            <div className="flex items-center gap-7" style={{ flexShrink: 0 }}>
              <div className="flex flex-col gap-0.5 items-center">
                <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "28px", fontWeight: 600, color: "#e8c96a" }} data-testid="text-left-raised">
                  {formatCurrency(fundraiser.totalRaised)}
                </span>
                <span style={{ fontSize: "9px", letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(245,240,232,0.55)" }}>
                  Raised tonight
                </span>
              </div>
              <div style={{ width: "1px", height: "36px", background: "rgba(255,255,255,0.1)" }} />
              <div className="flex flex-col gap-0.5 items-center">
                <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "28px", fontWeight: 600, color: "#e8c96a" }} data-testid="text-left-goal">
                  {formatCurrency(fundraiser.goal)}
                </span>
                <span style={{ fontSize: "9px", letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(245,240,232,0.55)" }}>
                  Our goal
                </span>
              </div>
              <div style={{ width: "1px", height: "36px", background: "rgba(255,255,255,0.1)" }} />
              <div className="flex flex-col gap-0.5 items-center">
                <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "28px", fontWeight: 600, color: "#e8c96a" }} data-testid="text-left-donations">
                  {fundraiser.donations.length}
                </span>
                <span style={{ fontSize: "9px", letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(245,240,232,0.55)" }}>
                  {fundraiser.donations.length === 1 ? "Donation" : "Donations"} so far
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-1.5">
            <span style={{ display: "block", height: "3px", width: "32px", borderRadius: "2px", background: "#111", border: "1px solid rgba(255,255,255,0.15)" }} />
            <span style={{ display: "block", height: "3px", width: "32px", borderRadius: "2px", background: "white" }} />
            <span style={{ display: "block", height: "3px", width: "32px", borderRadius: "2px", background: "#6b7c3f" }} />
            <span style={{ display: "block", height: "3px", width: "32px", borderRadius: "2px", background: "#b83232" }} />
          </div>
        </div>

        <div style={{ background: "linear-gradient(to bottom, transparent, rgba(201,168,76,0.3) 30%, rgba(201,168,76,0.3) 70%, transparent)", alignSelf: "stretch", gridRow: "1 / -1" }} />

        <div className="flex flex-col items-center justify-center" style={{ padding: "32px 48px", background: "rgba(255,255,255,0.018)", gridRow: "1 / -1" }}>
          <div
            style={{
              background: "linear-gradient(135deg, #c9a84c 0%, #e8c96a 100%)",
              color: "#0c0c0e",
              fontSize: "14px",
              fontWeight: 500,
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              padding: "10px 28px",
              borderRadius: "40px",
              marginBottom: "24px",
              boxShadow: "0 4px 20px rgba(201,168,76,0.35)",
            }}
            data-testid="text-goal"
          >
            Goal: {formatCurrency(fundraiser.goal)}
          </div>

          <div className="relative flex flex-col items-center" style={{ width: "140px", marginBottom: "24px" }}>
            <div
              className="relative"
              style={{
                width: "80px",
                height: "clamp(320px, 46vh, 500px)",
                borderRadius: "40px 40px 0 0",
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.1)",
                overflow: "hidden",
                marginBottom: "-1px",
              }}
            >
              <motion.div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  background: "linear-gradient(to top, #6b7c3f 0%, #9aad5c 60%, #e8c96a 100%)",
                  borderRadius: "40px 40px 0 0",
                  boxShadow: "0 0 30px rgba(107,124,63,0.5)",
                }}
                initial={{ height: "0%" }}
                animate={{ height: `${percentage}%` }}
                transition={{ duration: 1.5, ease: [0.23, 1, 0.32, 1] }}
              />
            </div>

            <div
              className="flex items-center justify-center flex-col"
              style={{
                width: "120px",
                height: "120px",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #6b7c3f 0%, #9aad5c 100%)",
                boxShadow: "0 0 40px rgba(107,124,63,0.6), 0 0 80px rgba(107,124,63,0.2)",
              }}
            >
              <span style={{ fontSize: "18px", fontWeight: 500, color: "#fffdf8" }} data-testid="text-raised">
                {formatCurrency(fundraiser.totalRaised)}
              </span>
              <span style={{ fontSize: "10px", letterSpacing: "0.08em", color: "rgba(255,255,255,0.7)", textTransform: "uppercase" }}>
                raised
              </span>
            </div>

            <div
              className="absolute flex flex-col-reverse justify-between pointer-events-none"
              style={{ right: "-48px", top: 0, bottom: "120px" }}
            >
              {tickMarks.map((tick) => (
                <div
                  key={tick}
                  className="flex items-center gap-1.5"
                  style={{ fontSize: "11px", color: "rgba(245,240,232,0.55)", letterSpacing: "0.05em" }}
                >
                  <span style={{ display: "block", width: "10px", height: "1px", background: "rgba(255,255,255,0.15)" }} />
                  {tick}%
                </div>
              ))}
            </div>
          </div>

          <motion.div
            key={percentage.toFixed(1)}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6 }}
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: "clamp(64px, 9vw, 100px)",
              fontWeight: 600,
              color: percentage >= 100 ? "#e8c96a" : "#9aad5c",
              lineHeight: 1,
              marginBottom: "6px",
            }}
            data-testid="text-percentage"
          >
            {percentage.toFixed(0)}%
          </motion.div>

          <div style={{ fontSize: "13px", letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(245,240,232,0.55)", marginBottom: "8px" }}>
            {percentage >= 100 ? "Goal Reached!" : "of goal reached"}
          </div>

          {fundraiser.donations.length > 0 && (
            <div style={{ fontSize: "13px", color: "#c9a84c", letterSpacing: "0.05em", marginBottom: "20px" }} data-testid="text-donation-count">
              {fundraiser.donations.length} donation{fundraiser.donations.length !== 1 ? "s" : ""} received
            </div>
          )}

          <p
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: "16px",
              fontStyle: "italic",
              color: "rgba(245,240,232,0.55)",
              textAlign: "center",
              maxWidth: "300px",
              lineHeight: 1.6,
            }}
          >
            "Whoever saves one life, it is as if they have saved all of mankind."<br />
            <span style={{ color: "#c9a84c", fontSize: "13px", fontStyle: "normal", letterSpacing: "0.1em" }}>
              — Quran 5:32
            </span>
          </p>
        </div>

        <div
          style={{
            gridColumn: "1 / 2",
            overflow: "hidden",
            position: "relative",
          }}
        >
          <img
            src={bottomImage}
            alt="Action for Humanity - Gaza"
            className="w-full h-full object-contain"
            style={{ opacity: 0.9 }}
            data-testid="img-bottom"
          />
        </div>
      </div>

      <p
        className="fixed left-0 right-0 text-center"
        style={{
          bottom: "22px",
          zIndex: 3,
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: "11px",
          fontStyle: "italic",
          letterSpacing: "0.15em",
          color: "rgba(245,240,232,0.28)",
        }}
      >
        UWOSP &times; Actions for Humanity
      </p>
    </div>
  );
}
