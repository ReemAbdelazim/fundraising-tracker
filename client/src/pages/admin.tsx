import { useQuery, useMutation } from "@tanstack/react-query";
import { type Fundraiser } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { DollarSign, Target, TrendingUp, RotateCcw } from "lucide-react";
import { useState } from "react";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function AdminPage() {
  const { toast } = useToast();
  const [donationAmount, setDonationAmount] = useState("");
  const [goalAmount, setGoalAmount] = useState("");

  const { data: fundraiser, isLoading } = useQuery<Fundraiser>({
    queryKey: ["/api/fundraiser"],
    refetchInterval: 2000,
  });

  const donateMutation = useMutation({
    mutationFn: async (amount: number) => {
      const res = await apiRequest("POST", "/api/fundraiser/donate", { amount });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fundraiser"] });
      setDonationAmount("");
      toast({
        title: "Donation added",
        description: `${formatCurrency(Number(donationAmount))} has been recorded.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const goalMutation = useMutation({
    mutationFn: async (goal: number) => {
      const res = await apiRequest("POST", "/api/fundraiser/goal", { goal });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fundraiser"] });
      setGoalAmount("");
      toast({
        title: "Goal updated",
        description: `Goal set to ${formatCurrency(Number(goalAmount))}.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/fundraiser/reset");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fundraiser"] });
      toast({
        title: "Thermometer reset",
        description: "All donations cleared and goal reset to $10,000.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset? This will clear all donations and reset the goal to $10,000.")) {
      resetMutation.mutate();
    }
  };

  const handleDonate = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(donationAmount);
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Invalid amount",
        description: "Please enter a valid donation amount.",
        variant: "destructive",
      });
      return;
    }
    donateMutation.mutate(amount);
  };

  const handleSetGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const goal = parseFloat(goalAmount);
    if (isNaN(goal) || goal <= 0) {
      toast({
        title: "Invalid goal",
        description: "Please enter a valid goal amount.",
        variant: "destructive",
      });
      return;
    }
    goalMutation.mutate(goal);
  };

  if (isLoading || !fundraiser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950" data-testid="loading-state">
        <div className="animate-pulse text-muted-foreground text-lg">Loading...</div>
      </div>
    );
  }

  const percentage = fundraiser.goal > 0
    ? Math.min((fundraiser.totalRaised / fundraiser.goal) * 100, 100)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950 p-6">
      <div className="max-w-xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-foreground tracking-tight" data-testid="text-admin-title">
            Manage Fundraiser
          </h1>
          <p className="text-muted-foreground text-sm">
            Set goals and add donations to update the thermometer
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Card>
            <CardContent className="pt-4 pb-4 px-4 text-center">
              <Target className="w-5 h-5 mx-auto mb-1.5 text-amber-500" />
              <p className="text-xs text-muted-foreground mb-0.5">Goal</p>
              <p className="text-lg font-bold text-foreground" data-testid="text-current-goal">
                {formatCurrency(fundraiser.goal)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-4 px-4 text-center">
              <TrendingUp className="w-5 h-5 mx-auto mb-1.5 text-blue-500" />
              <p className="text-xs text-muted-foreground mb-0.5">Raised</p>
              <p className="text-lg font-bold text-foreground" data-testid="text-current-raised">
                {formatCurrency(fundraiser.totalRaised)}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4 pb-4 px-4 text-center">
              <DollarSign className="w-5 h-5 mx-auto mb-1.5 text-green-500 dark:text-green-400" />
              <p className="text-xs text-muted-foreground mb-0.5">Progress</p>
              <p className="text-lg font-bold text-foreground" data-testid="text-current-percentage">
                {percentage.toFixed(0)}%
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 relative">
          <div
            className="absolute inset-y-0 left-0 rounded-full transition-all duration-700"
            style={{
              width: `${percentage}%`,
              background: "linear-gradient(to right, #1e6dd4, #3b82f6, #60a5fa)",
            }}
            data-testid="progress-bar"
          />
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-blue-500" />
              Add Donation
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleDonate} className="flex gap-3">
              <div className="flex-1">
                <Label htmlFor="donation-amount" className="sr-only">
                  Donation Amount
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">$</span>
                  <Input
                    id="donation-amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="Enter amount"
                    value={donationAmount}
                    onChange={(e) => setDonationAmount(e.target.value)}
                    className="pl-7"
                    data-testid="input-donation-amount"
                  />
                </div>
              </div>
              <Button
                type="submit"
                disabled={donateMutation.isPending || !donationAmount}
                data-testid="button-add-donation"
              >
                {donateMutation.isPending ? "Adding..." : "Add"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="w-5 h-5 text-amber-500" />
              Set Goal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSetGoal} className="flex gap-3">
              <div className="flex-1">
                <Label htmlFor="goal-amount" className="sr-only">
                  Goal Amount
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">$</span>
                  <Input
                    id="goal-amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="Enter goal"
                    value={goalAmount}
                    onChange={(e) => setGoalAmount(e.target.value)}
                    className="pl-7"
                    data-testid="input-goal-amount"
                  />
                </div>
              </div>
              <Button
                type="submit"
                disabled={goalMutation.isPending || !goalAmount}
                data-testid="button-set-goal"
              >
                {goalMutation.isPending ? "Setting..." : "Set Goal"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {fundraiser.donations.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Recent Donations ({fundraiser.donations.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-0">
              {[...fundraiser.donations].reverse().map((donation, index) => (
                <div key={donation.id}>
                  {index > 0 && <Separator className="my-2.5" />}
                  <div
                    className="flex items-center justify-between gap-2"
                    data-testid={`donation-row-${donation.id}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                        <DollarSign className="w-4 h-4 text-blue-500" />
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {new Date(donation.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <span className="font-semibold text-foreground" data-testid={`text-donation-amount-${donation.id}`}>
                      {formatCurrency(donation.amount)}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-red-500 dark:text-red-400" />
              Reset Thermometer
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              Clear all donations and reset the goal back to $10,000. This cannot be undone.
            </p>
            <Button
              variant="destructive"
              onClick={handleReset}
              disabled={resetMutation.isPending}
              className="w-full"
              data-testid="button-reset"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              {resetMutation.isPending ? "Resetting..." : "Reset Everything"}
            </Button>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Open the <a href="/" className="underline text-blue-500" data-testid="link-thermometer">thermometer display</a> in another window to see live updates
        </p>
      </div>
    </div>
  );
}
