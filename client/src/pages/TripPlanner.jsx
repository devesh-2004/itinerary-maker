import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  MapPin,
  Calendar,
  Users,
  Sparkles,
  Wallet,
  Gauge,
  Check,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";

const BUDGET_TIERS = [
  { value: "Budget", hint: "Hostels, homestays, street food, trains" },
  { value: "Mid-Range", hint: "Boutique hotels, local dining, cabs" },
  { value: "Luxury", hint: "Heritage palaces, 5-star resorts" },
];

const PACES = [
  { value: "Relaxed", hint: "2-3 unhurried stops/day" },
  { value: "Balanced", hint: "3-4 curated stops/day" },
  { value: "Packed", hint: "4-5 high-energy stops/day" },
];

const GROUP_TYPES = ["Solo", "Couple", "Family", "Friends"];

const INTEREST_OPTIONS = [
  "Culture & History",
  "Street Food & Dining",
  "Nature & Scenic Views",
  "Museums & Art",
  "Markets & Shopping",
  "Adventure & Outdoors",
  "Architecture",
  "Hidden Gems",
  "Nightlife",
  "Photography",
];

const POPULAR_DESTINATIONS = [
  "Jaipur, Rajasthan",
  "Goa",
  "Manali, Himachal Pradesh",
  "Varanasi, Uttar Pradesh",
  "Munnar, Kerala",
  "Udaipur, Rajasthan",
];

const LOADING_STEPS = [
  "Analyzing neighborhoods & must-see sights...",
  "Clustering stops to minimize transit time...",
  "Matching hotels & dining to your budget tier...",
  "Finalizing daily costs & local travel tips...",
];

const TripPlanner = () => {
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState("3");
  const [startDate, setStartDate] = useState("");
  const [budgetTier, setBudgetTier] = useState("Mid-Range");
  const [pace, setPace] = useState("Balanced");
  const [groupType, setGroupType] = useState("Solo");
  const [interests, setInterests] = useState(["Culture & History", "Street Food & Dining"]);
  const currency = "INR";
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isLoading) {
      setLoadingStep(0);
      return;
    }
    const timer = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % LOADING_STEPS.length);
    }, 2400);
    return () => clearInterval(timer);
  }, [isLoading]);

  const toggleInterest = (chip) => {
    setInterests((prev) =>
      prev.includes(chip) ? prev.filter((item) => item !== chip) : [...prev, chip]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedDest = destination.trim();
    const numericDays = Number(days);

    if (!trimmedDest) {
      toast.error("Please enter a destination");
      return;
    }

    if (!Number.isInteger(numericDays) || numericDays < 1 || numericDays > 14) {
      toast.error("Please choose between 1 and 14 days");
      return;
    }

    setIsLoading(true);
    try {
      const data = await apiRequest("/trips/generate", {
        method: "POST",
        body: {
          destination: trimmedDest,
          days: numericDays,
          ...(startDate ? { startDate } : {}),
          budgetTier,
          pace,
          groupType,
          interests,
          currency,
        },
      });

      queryClient.invalidateQueries({ queryKey: ["trips"] });
      toast.success(`Your ${numericDays}-day trip to ${trimmedDest} is ready!`);
      navigate(`/itinerary/${data.trip._id}`);
    } catch (err) {
      toast.error(err.message || "Failed to generate itinerary");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Plan Your Dream Trip
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Choose any destination across India, pick your travel style and budget in INR, and let Gemini AI build your complete day-by-day plan.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="shadow-lg border-0 bg-white/90 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Trip Preferences
                </CardTitle>
                <CardDescription>
                  Tailor every stop, meal suggestion, and stay to how you travel
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2 space-y-2">
                      <Label htmlFor="destination">Destination (India)</Label>
                      <Input
                        id="destination"
                        type="text"
                        placeholder="e.g., Jaipur, Rajasthan"
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        disabled={isLoading}
                        className="h-11"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="days">Days (1–14)</Label>
                      <Select value={days} onValueChange={setDays} disabled={isLoading}>
                        <SelectTrigger id="days" className="h-11">
                          <SelectValue placeholder="Days" />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 14 }, (_, idx) => String(idx + 1)).map((d) => (
                            <SelectItem key={d} value={d}>
                              {d} {d === "1" ? "Day" : "Days"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="startDate">Start Date (optional)</Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        disabled={isLoading}
                        className="h-11"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Currency</Label>
                      <div className="h-11 px-3 rounded-md border border-primary/30 bg-primary/5 text-primary text-sm font-medium flex items-center justify-between">
                        <span>Indian Rupee</span>
                        <span className="font-semibold">INR (₹)</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center gap-1.5">
                      <Wallet className="h-4 w-4 text-primary" />
                      Budget Tier
                    </Label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {BUDGET_TIERS.map((tier) => (
                        <button
                          key={tier.value}
                          type="button"
                          disabled={isLoading}
                          onClick={() => setBudgetTier(tier.value)}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            budgetTier === tier.value
                              ? "border-primary bg-primary/5 ring-1 ring-primary"
                              : "border-gray-200 hover:border-gray-300 bg-white"
                          }`}
                        >
                          <div className="font-semibold text-sm text-gray-900">{tier.value}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{tier.hint}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center gap-1.5">
                      <Gauge className="h-4 w-4 text-primary" />
                      Daily Pace
                    </Label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {PACES.map((item) => (
                        <button
                          key={item.value}
                          type="button"
                          disabled={isLoading}
                          onClick={() => setPace(item.value)}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            pace === item.value
                              ? "border-primary bg-primary/5 ring-1 ring-primary"
                              : "border-gray-200 hover:border-gray-300 bg-white"
                          }`}
                        >
                          <div className="font-semibold text-sm text-gray-900">{item.value}</div>
                          <div className="text-xs text-gray-500 mt-0.5">{item.hint}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-primary" />
                      Group Type
                    </Label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {GROUP_TYPES.map((group) => (
                        <button
                          key={group}
                          type="button"
                          disabled={isLoading}
                          onClick={() => setGroupType(group)}
                          className={`py-2.5 px-3 rounded-lg border text-sm font-medium transition-colors ${
                            groupType === group
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                          }`}
                        >
                          {group}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Interests (select any)</Label>
                    <div className="flex flex-wrap gap-2">
                      {INTEREST_OPTIONS.map((chip) => {
                        const selected = interests.includes(chip);
                        return (
                          <button
                            key={chip}
                            type="button"
                            disabled={isLoading}
                            onClick={() => toggleInterest(chip)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                              selected
                                ? "bg-primary text-white border-primary"
                                : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                            }`}
                          >
                            {selected && <Check className="h-3.5 w-3.5" />}
                            {chip}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {isLoading ? (
                    <div className="rounded-xl border border-blue-200 bg-blue-50/80 p-5 space-y-3">
                      <div className="flex items-center gap-3 text-primary font-semibold">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Crafting your {days}-day {destination.trim()} itinerary...</span>
                      </div>
                      <div className="space-y-2 pl-8">
                        {LOADING_STEPS.map((label, idx) => (
                          <div
                            key={label}
                            className={`text-sm flex items-center gap-2 transition-opacity ${
                              idx === loadingStep
                                ? "text-gray-900 font-medium opacity-100"
                                : idx < loadingStep
                                ? "text-green-700 opacity-85"
                                : "text-gray-400 opacity-60"
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                idx === loadingStep
                                  ? "bg-primary animate-pulse"
                                  : idx < loadingStep
                                  ? "bg-green-500"
                                  : "bg-gray-300"
                              }`}
                            />
                            {label}
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full h-12 text-lg font-semibold bg-primary hover:bg-primary/90 shadow-lg hover:shadow-xl transition-all"
                    >
                      <Calendar className="mr-2 h-5 w-5" />
                      Generate AI Itinerary
                    </Button>
                  )}
                </form>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="shadow-lg border-0 bg-white/90 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-lg">Popular Destinations in India</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {POPULAR_DESTINATIONS.map((dest) => (
                    <button
                      key={dest}
                      type="button"
                      disabled={isLoading}
                      onClick={() => setDestination(dest)}
                      className="w-full text-left p-3 rounded-lg bg-gray-50 hover:bg-primary/10 hover:text-primary transition-colors text-sm font-medium"
                    >
                      {dest}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-0 bg-gradient-to-br from-primary to-blue-600 text-white">
              <CardContent className="p-6 space-y-2">
                <div className="flex items-center gap-2 font-semibold">
                  <Sparkles className="h-5 w-5" />
                  <span>What You&apos;ll Get</span>
                </div>
                <p className="text-blue-100 text-sm leading-relaxed">
                  Stop-by-stop schedules, transit advice, local meal spots, budget breakdowns, and 3 tailored stays — ready to edit per day, share, or export.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripPlanner;
