import { useQuery } from "@tanstack/react-query";
import { type Fundraiser } from "@shared/schema";
import { motion } from "framer-motion";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ThermometerPage() {
  const { data: fundraiser, isLoading } = useQuery<Fundraiser>({
    queryKey: ["/api/fundraiser"],
    refetchInterval: 2000,
  });

  if (isLoading || !fundraiser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950" data-testid="loading-state">
        <div className="animate-pulse text-muted-foreground text-lg">Loading thermometer...</div>
      </div>
    );
  }

  const percentage = fundraiser.goal > 0
    ? Math.min((fundraiser.totalRaised / fundraiser.goal) * 100, 100)
    : 0;

  const tickMarks = [0, 25, 50, 75, 100];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950 p-6">
      <div className="flex flex-col items-center gap-8 max-w-lg w-full">
        <h1
          className="text-3xl font-bold text-foreground tracking-tight text-center"
          data-testid="text-title"
        >
          Fundraising Progress
        </h1>

        <div className="flex items-end gap-10 w-full justify-center">
          <div className="flex flex-col items-center gap-3">
            <div
              className="relative flex flex-col items-center"
              style={{ height: "420px", width: "120px" }}
            >
              <div
                className="absolute -top-2 left-1/2 -translate-x-1/2 z-10 px-4 py-2 rounded-full font-bold text-sm whitespace-nowrap"
                style={{
                  background: "linear-gradient(135deg, #D4A017, #F5D060, #D4A017)",
                  color: "#4A3600",
                  boxShadow: "0 4px 16px rgba(212, 160, 23, 0.4)",
                }}
                data-testid="text-goal"
              >
                {formatCurrency(fundraiser.goal)}
              </div>

              <div
                className="relative w-20 flex-1 mt-8 rounded-t-full"
                style={{
                  background: "linear-gradient(to right, #e2e8f0, #f1f5f9, #e2e8f0)",
                  border: "3px solid #cbd5e1",
                  borderBottom: "none",
                }}
              >
                <div className="absolute left-0 right-0 bottom-0 w-full" style={{ height: `${percentage}%` }}>
                  <motion.div
                    className="absolute inset-0 rounded-t-full"
                    style={{
                      background: "linear-gradient(to right, #1e6dd4, #3b82f6, #60a5fa, #3b82f6, #1e6dd4)",
                      boxShadow: "inset 0 2px 10px rgba(255,255,255,0.3)",
                    }}
                    initial={{ height: 0 }}
                    animate={{ height: "100%" }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                  />
                  <motion.div
                    className="absolute inset-0 rounded-t-full opacity-40"
                    style={{
                      background: "linear-gradient(to right, transparent 20%, rgba(255,255,255,0.5) 50%, transparent 80%)",
                    }}
                    initial={{ height: 0 }}
                    animate={{ height: "100%" }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                  />
                </div>

                {tickMarks.map((tick) => (
                  <div
                    key={tick}
                    className="absolute left-full flex items-center"
                    style={{ bottom: `${tick}%`, transform: "translateY(50%)" }}
                  >
                    <div className="w-3 h-0.5 bg-slate-400 dark:bg-slate-500" />
                    <span className="ml-1.5 text-xs text-muted-foreground font-medium whitespace-nowrap">
                      {tick}%
                    </span>
                  </div>
                ))}
              </div>

              <div
                className="relative w-28 h-28 rounded-full flex items-center justify-center -mt-1"
                style={{
                  background: percentage > 0
                    ? "linear-gradient(135deg, #1e6dd4, #3b82f6, #60a5fa)"
                    : "linear-gradient(to right, #e2e8f0, #f1f5f9, #e2e8f0)",
                  border: "3px solid #cbd5e1",
                  boxShadow: percentage > 0
                    ? "0 4px 20px rgba(59, 130, 246, 0.4), inset 0 2px 10px rgba(255,255,255,0.2)"
                    : "none",
                }}
              >
                <span
                  className="text-sm font-bold"
                  style={{
                    color: percentage > 0 ? "white" : "#94a3b8",
                  }}
                  data-testid="text-raised"
                >
                  {formatCurrency(fundraiser.totalRaised)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center pb-14">
            <motion.div
              className="text-center"
              key={percentage.toFixed(1)}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <span
                className="font-black leading-none block"
                style={{
                  fontSize: "clamp(3rem, 8vw, 5rem)",
                  background: "linear-gradient(180deg, #3b82f6, #1e6dd4)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  filter: "drop-shadow(0 2px 4px rgba(59, 130, 246, 0.3))",
                }}
                data-testid="text-percentage"
              >
                {percentage.toFixed(0)}%
              </span>
              <span className="text-sm text-muted-foreground font-medium mt-1 block">
                of goal reached
              </span>
            </motion.div>
          </div>
        </div>

        {fundraiser.donations.length > 0 && (
          <div className="w-full mt-4">
            <p className="text-center text-sm text-muted-foreground" data-testid="text-donation-count">
              {fundraiser.donations.length} donation{fundraiser.donations.length !== 1 ? "s" : ""} received
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
