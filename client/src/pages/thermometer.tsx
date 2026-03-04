import { useQuery } from "@tanstack/react-query";
import { type Fundraiser } from "@shared/schema";
import { useEffect, useRef, useState, useCallback } from "react";
import confetti from "canvas-confetti";
import { Maximize, Minimize } from "lucide-react";
import bottomImage from "@assets/image_1772606274523.png";

function formatCurrency(amount: number): string {
  return "$" + amount.toLocaleString();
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
      colors: ["#9b1b1b", "#c62828", "#b8832a", "#d4a245", "#e8c878"],
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 70,
      origin: { x: 1, y: 0.6 },
      colors: ["#9b1b1b", "#c62828", "#b8832a", "#d4a245", "#e8c878"],
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
}

export default function ThermometerPage() {
  const [hasTriggeredConfetti, setHasTriggeredConfetti] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [animatedHeight, setAnimatedHeight] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const prevPercentageRef = useRef<number>(0);

  const { data: fundraiser, isLoading } = useQuery<Fundraiser>({
    queryKey: ["/api/fundraiser"],
    refetchInterval: 2000,
  });

  const percentage = fundraiser && fundraiser.goal > 0
    ? Math.min((fundraiser.totalRaised / fundraiser.goal) * 100, 100)
    : 0;

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedHeight(percentage), 400);
    return () => clearTimeout(timer);
  }, [percentage]);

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
      <div className="h-screen w-screen flex items-center justify-center" style={{ background: "#f7f0e3" }} data-testid="loading-state">
        <div className="animate-pulse" style={{ color: "rgba(42,26,14,0.65)", fontFamily: "'Inter', sans-serif" }}>Loading...</div>
      </div>
    );
  }

  const tickMarks = [0, 25, 50, 75, 100];

  return (
    <div
      ref={containerRef}
      className="h-screen w-screen relative select-none overflow-hidden"
      style={{
        background: "#f7f0e3",
        color: "#2a1a0e",
        fontFamily: "'Inter', sans-serif",
      }}
      data-testid="thermometer-container"
    >
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-9px); } }
      `}</style>

      <div
        className="fixed inset-0"
        style={{
          background: `
            radial-gradient(ellipse 70% 55% at 50% 105%, rgba(155,27,27,0.12) 0%, transparent 65%),
            radial-gradient(ellipse 50% 45% at 2% 50%, rgba(184,131,42,0.10) 0%, transparent 55%),
            radial-gradient(ellipse 40% 40% at 98% 10%, rgba(184,131,42,0.08) 0%, transparent 55%),
            radial-gradient(ellipse 100% 50% at 50% 0%, rgba(255,255,255,0.6) 0%, transparent 60%),
            #f7f0e3
          `,
          zIndex: 0,
        }}
      />

      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 1, opacity: 0.055 }}>
        <svg viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%" }}>
          <defs>
            <pattern id="star8" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
              <polygon points="40,4 47,28 72,28 51,43 59,68 40,53 21,68 29,43 8,28 33,28" fill="none" stroke="#9b1b1b" strokeWidth="0.7"/>
              <rect x="30" y="30" width="20" height="20" fill="none" stroke="#b8832a" strokeWidth="0.35" transform="rotate(45 40 40)"/>
            </pattern>
          </defs>
          <rect width="800" height="800" fill="url(#star8)"/>
        </svg>
      </div>

      <div className="fixed top-[30px] right-0 pointer-events-none overflow-hidden" style={{ width: "520px", zIndex: 3, opacity: 0, animation: "fadeIn 1s 0.3s forwards" }}>
        <svg viewBox="0 0 520 180" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%" }}>
          <path d="M0 180 Q0 30 260 8 Q520 30 520 180" stroke="#b8832a" strokeWidth="2.4" fill="none"/>
          <path d="M40 180 Q40 58 260 38 Q480 58 480 180" stroke="#9b1b1b" strokeWidth="1.0" fill="none" opacity="0.45"/>
          <circle cx="260" cy="8" r="6" fill="#b8832a" opacity="0.95"/>
          <circle cx="260" cy="38" r="3.5" fill="#9b1b1b" opacity="0.45"/>
          <polygon points="118,90 125,97 118,104 111,97" fill="none" stroke="#b8832a" strokeWidth="1.4" opacity="0.6"/>
          <polygon points="402,90 409,97 402,104 395,97" fill="none" stroke="#b8832a" strokeWidth="1.4" opacity="0.6"/>
        </svg>
      </div>

      <div
        className="fixed left-0 top-0 bottom-0 pointer-events-none"
        style={{
          width: "4px",
          zIndex: 3,
          opacity: 0.8,
          background: "linear-gradient(to bottom, transparent 0%, #9b1b1b 20%, #b8832a 50%, #9b1b1b 80%, transparent 100%)",
        }}
      />

      <svg
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="fixed pointer-events-none"
        style={{ top: "22px", right: "36px", width: "38px", opacity: 0.5, zIndex: 4, animation: "float 7s ease-in-out infinite" }}
      >
        <path d="M22 5 A17 17 0 1 0 37 29 A11 11 0 1 1 22 5Z" fill="#b8832a"/>
      </svg>

      <button
        onClick={toggleFullscreen}
        className="fixed top-4 left-6 p-2 rounded-md transition-opacity opacity-30 hover:opacity-80"
        style={{ zIndex: 50, background: "rgba(0,0,0,0.06)" }}
        data-testid="button-fullscreen"
        title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
      >
        {isFullscreen
          ? <Minimize className="w-4 h-4" style={{ color: "#2a1a0e" }} />
          : <Maximize className="w-4 h-4" style={{ color: "#2a1a0e" }} />
        }
      </button>

      <div
        className="relative h-full w-full grid"
        style={{
          gridTemplateColumns: "1fr 1px 520px",
          zIndex: 2,
        }}
      >
        <div className="flex flex-col" style={{ justifyContent: "flex-start", padding: "48px 44px 0 64px", overflow: "hidden" }}>
          <div className="flex items-center gap-3" style={{ marginBottom: "14px", opacity: 0, animation: "fadeUp 0.7s 0.3s forwards" }}>
            <div style={{ width: "36px", height: "1.5px", background: "linear-gradient(to right, #b8832a, #9b1b1b)" }} />
            <span style={{ fontSize: "10px", fontWeight: 600, letterSpacing: "0.26em", textTransform: "uppercase", color: "#b8832a" }}>
              Ramadan Iftar 2025 &nbsp;·&nbsp; Waterloo, Ontario
            </span>
          </div>

          <div className="flex items-center gap-2" style={{ marginBottom: "14px", opacity: 0, animation: "fadeUp 0.7s 0.45s forwards" }}>
            <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "#9b1b1b", flexShrink: 0 }} />
            <span style={{ fontSize: "10px", letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(42,26,14,0.65)" }}>
              UW Orphan Sponsorship Program × Actions for Humanity
            </span>
          </div>

          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              fontWeight: 900,
              fontSize: "clamp(38px, 4.8vw, 64px)",
              lineHeight: 0.95,
              letterSpacing: "-0.02em",
              color: "#6e0f0f",
              marginBottom: "5px",
              opacity: 0,
              animation: "fadeUp 0.8s 0.6s forwards",
            }}
          >
            Extending<br/>
            <span
              style={{
                display: "block",
                fontStyle: "italic",
                fontWeight: 700,
                background: "linear-gradient(120deg, #6e0f0f 0%, #9b1b1b 40%, #b8832a 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              the Olive Branch
            </span>
          </h1>

          <p
            style={{
              fontFamily: "'Amiri', serif",
              fontSize: "clamp(16px, 1.8vw, 22px)",
              color: "#b8832a",
              direction: "rtl",
              letterSpacing: "0.05em",
              marginBottom: "16px",
              opacity: 0,
              animation: "fadeUp 0.8s 0.75s forwards",
            }}
          >
            مدّ غصن الزيتون
          </p>

          <div style={{ width: "100%", height: "1px", marginBottom: "16px", background: "linear-gradient(to right, #9b1b1b, #b8832a 40%, transparent)", opacity: 0, animation: "fadeUp 0.6s 0.85s forwards" }} />

          <p
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "clamp(12.5px, 1.3vw, 15px)",
              fontStyle: "italic",
              lineHeight: 1.7,
              color: "rgba(42,26,14,0.65)",
              maxWidth: "400px",
              marginBottom: "18px",
              opacity: 0,
              animation: "fadeUp 0.8s 0.95s forwards",
            }}
          >
            Every olive tree in Palestine tells a story of <strong style={{ fontStyle: "normal", color: "#2a1a0e", fontWeight: 400 }}>roots, resilience, and return.</strong><br/>
            Tonight, over the shared table of iftar, we extend that branch —<br/>
            and invite you to give an orphan a tomorrow.
          </p>

          <div
            className="flex"
            style={{
              marginBottom: "18px",
              border: "1px solid rgba(155,27,27,0.2)",
              borderRadius: "2px",
              overflow: "hidden",
              opacity: 0,
              animation: "fadeUp 0.8s 1.05s forwards",
            }}
          >
            <div style={{ flex: 1, padding: "11px 16px", background: "rgba(255,255,255,0.45)", borderRight: "1px solid rgba(155,27,27,0.15)" }}>
              <span
                style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(17px, 2vw, 24px)", fontWeight: 700, color: "#6e0f0f", display: "block", lineHeight: 1 }}
                data-testid="text-left-raised"
              >
                {formatCurrency(fundraiser.totalRaised)}
              </span>
              <span style={{ fontSize: "9px", letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(42,26,14,0.38)", display: "block", marginTop: "4px" }}>
                Raised tonight
              </span>
            </div>
            <div style={{ flex: 1, padding: "11px 16px", background: "rgba(255,255,255,0.45)", borderRight: "1px solid rgba(155,27,27,0.15)" }}>
              <span
                style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(17px, 2vw, 24px)", fontWeight: 700, color: "#6e0f0f", display: "block", lineHeight: 1 }}
                data-testid="text-left-goal"
              >
                {formatCurrency(fundraiser.goal)}
              </span>
              <span style={{ fontSize: "9px", letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(42,26,14,0.38)", display: "block", marginTop: "4px" }}>
                Our goal
              </span>
            </div>
            <div style={{ flex: 1, padding: "11px 16px", background: "rgba(255,255,255,0.45)" }}>
              <span
                style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(17px, 2vw, 24px)", fontWeight: 700, color: "#6e0f0f", display: "block", lineHeight: 1 }}
                data-testid="text-left-donations"
              >
                {fundraiser.donations.length}
              </span>
              <span style={{ fontSize: "9px", letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(42,26,14,0.38)", display: "block", marginTop: "4px" }}>
                Donations
              </span>
            </div>
          </div>

          <div className="flex gap-[5px]" style={{ marginBottom: 0, opacity: 0, animation: "fadeUp 0.6s 1.1s forwards" }}>
            <span style={{ display: "block", height: "3px", width: "26px", borderRadius: "99px", background: "#1a1a1a" }} />
            <span style={{ display: "block", height: "3px", width: "26px", borderRadius: "99px", background: "#ffffff", border: "1px solid rgba(42,26,14,0.15)" }} />
            <span style={{ display: "block", height: "3px", width: "26px", borderRadius: "99px", background: "#007a3d" }} />
            <span style={{ display: "block", height: "3px", width: "26px", borderRadius: "99px", background: "#ce1126" }} />
          </div>

          <div
            style={{
              flex: 1,
              minHeight: 0,
              margin: "16px -44px 0 -64px",
              position: "relative",
              overflow: "hidden",
              opacity: 0,
              animation: "fadeIn 1.4s 1.1s forwards",
            }}
          >
            <img
              src={bottomImage}
              alt="Action for Humanity"
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 30%", display: "block" }}
              data-testid="img-bottom"
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(to bottom, rgba(247,240,227,0.85) 0%, rgba(247,240,227,0.0) 30%), linear-gradient(to top, rgba(247,240,227,0.5) 0%, rgba(247,240,227,0.0) 40%)",
                pointerEvents: "none",
              }}
            />
          </div>
        </div>

        <div style={{ background: "linear-gradient(to bottom, transparent 5%, rgba(155,27,27,0.25) 25%, rgba(184,131,42,0.35) 50%, rgba(155,27,27,0.25) 75%, transparent 95%)" }} />

        <div
          className="flex flex-col items-center justify-center relative overflow-hidden"
          style={{
            padding: "36px 52px",
            background: "linear-gradient(165deg, rgba(255,255,255,0.55) 0%, rgba(237,224,200,0.3) 100%)",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              backgroundImage: "repeating-linear-gradient(-45deg, rgba(184,131,42,0.04) 0px, rgba(184,131,42,0.04) 1px, transparent 1px, transparent 14px)",
            }}
          />

          <div
            style={{
              background: "linear-gradient(135deg, #9b1b1b 0%, #6e0f0f 100%)",
              color: "#fffdf8",
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              padding: "9px 24px",
              borderRadius: "99px",
              marginBottom: "24px",
              boxShadow: "0 4px 20px rgba(155,27,27,0.3)",
              position: "relative",
              zIndex: 1,
              opacity: 0,
              animation: "fadeUp 0.7s 0.4s forwards",
            }}
            data-testid="text-goal"
          >
            Goal: {formatCurrency(fundraiser.goal)}
          </div>

          <div
            className="relative flex items-start"
            style={{ marginBottom: "22px", opacity: 0, animation: "fadeUp 0.8s 0.6s forwards" }}
          >
            <div className="flex flex-col items-center">
              <div
                className="relative overflow-hidden"
                style={{
                  width: "52px",
                  height: "310px",
                  borderRadius: "26px 26px 0 0",
                  background: "rgba(255,255,255,0.65)",
                  border: "1px solid rgba(155,27,27,0.18)",
                  boxShadow: "inset 0 2px 8px rgba(155,27,27,0.07)",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    background: "linear-gradient(to top, #6e0f0f 0%, #9b1b1b 40%, #b8832a 80%, #e8c878 100%)",
                    borderRadius: "26px 26px 0 0",
                    height: `${animatedHeight}%`,
                    transition: "height 1.8s cubic-bezier(0.16, 1, 0.3, 1)",
                    boxShadow: "0 0 20px rgba(155,27,27,0.4)",
                  }}
                  data-testid="thermo-fill"
                />

                <div
                  className="absolute flex flex-col-reverse justify-between pointer-events-none"
                  style={{ right: "-48px", top: 0, bottom: 0, padding: "2px 0" }}
                >
                  {tickMarks.map((tick) => (
                    <div
                      key={tick}
                      className="flex items-center gap-1"
                      style={{ fontSize: "9px", color: "rgba(42,26,14,0.38)", letterSpacing: "0.05em" }}
                    >
                      <span style={{ display: "block", width: "8px", height: "1px", background: "rgba(155,27,27,0.2)" }} />
                      {tick}%
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="flex items-center justify-center flex-col"
                style={{
                  width: "86px",
                  height: "86px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #9b1b1b 0%, #6e0f0f 100%)",
                  border: "2px solid rgba(255,255,255,0.4)",
                  boxShadow: "0 4px 28px rgba(155,27,27,0.45), 0 0 60px rgba(155,27,27,0.15)",
                  marginTop: "-1px",
                }}
              >
                <span
                  style={{ fontFamily: "'Playfair Display', serif", fontSize: "15px", fontWeight: 700, color: "#fffdf8", lineHeight: 1 }}
                  data-testid="text-raised"
                >
                  {formatCurrency(fundraiser.totalRaised)}
                </span>
                <span style={{ fontSize: "7px", letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(255,255,255,0.6)", marginTop: "3px" }}>
                  raised
                </span>
              </div>
            </div>
          </div>

          <div className="text-center relative" style={{ zIndex: 1, marginBottom: "6px", opacity: 0, animation: "fadeUp 0.8s 0.85s forwards" }}>
            <div
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "clamp(64px, 9vw, 100px)",
                fontWeight: 900,
                lineHeight: 1,
                background: "linear-gradient(120deg, #6e0f0f 0%, #9b1b1b 40%, #b8832a 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
              data-testid="text-percentage"
            >
              {percentage.toFixed(0)}%
            </div>
            <div style={{ fontSize: "9px", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(42,26,14,0.38)", marginBottom: "8px" }}>
              {percentage >= 100 ? "Goal Reached!" : "of goal reached"}
            </div>

            {fundraiser.donations.length > 0 && (
              <div
                className="inline-flex items-center gap-1.5"
                style={{
                  background: "rgba(155,27,27,0.08)",
                  border: "1px solid rgba(155,27,27,0.2)",
                  borderRadius: "99px",
                  padding: "5px 14px",
                  fontSize: "10px",
                  letterSpacing: "0.1em",
                  color: "#9b1b1b",
                  marginBottom: "20px",
                }}
                data-testid="text-donation-count"
              >
                <span style={{ fontSize: "7px", color: "#b8832a" }}>✦</span>
                {fundraiser.donations.length} donation{fundraiser.donations.length !== 1 ? "s" : ""} received
              </div>
            )}
          </div>

          <div
            style={{
              background: "rgba(255,255,255,0.55)",
              border: "1px solid rgba(155,27,27,0.15)",
              borderRadius: "2px",
              padding: "14px 18px",
              textAlign: "center",
              maxWidth: "300px",
              position: "relative",
              zIndex: 1,
              boxShadow: "0 2px 12px rgba(155,27,27,0.07)",
              opacity: 0,
              animation: "fadeUp 0.8s 1.1s forwards",
            }}
          >
            <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "12.5px", fontStyle: "italic", color: "rgba(42,26,14,0.65)", lineHeight: 1.6, marginBottom: "8px" }}>
              "Whoever saves one life, it is as if they have saved all of mankind."
            </p>
            <p style={{ fontSize: "9px", letterSpacing: "0.16em", textTransform: "uppercase", color: "#b8832a" }}>
              — Quran 5:32
            </p>
          </div>
        </div>
      </div>

      <p
        className="fixed left-0 right-0 text-center"
        style={{
          bottom: "16px",
          zIndex: 4,
          fontSize: "10px",
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: "rgba(42,26,14,0.38)",
          opacity: 0,
          animation: "fadeUp 0.7s 1.7s forwards",
        }}
      >
        UWOSP × Actions for Humanity &nbsp;·&nbsp; Ramadan 1446
      </p>
    </div>
  );
}
