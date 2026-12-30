import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Calendar,
  Clock,
  MapPin,
  Hotel,
  ArrowLeft,
  Share,
  Download,
  Printer,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Train,
  Utensils,
  Lightbulb,
  Wallet,
  Globe,
  Lock,
  Copy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { apiRequest } from "@/lib/api";
import { formatCurrency, formatShortDate } from "@/lib/formatters";

function buildMarkdownExport(trip) {
  const lines = [
    `# ${trip.title}`,
    "",
    `**Destination:** ${trip.destination} | **Duration:** ${trip.days} ${trip.days === 1 ? "Day" : "Days"} | **Budget Tier:** ${trip.budgetTier} | **Pace:** ${trip.pace} | **Group:** ${trip.groupType}`,
    `**Estimated Total Budget:** ${formatCurrency(trip.estimatedTotalBudget, trip.currency)}`,
    "",
  ];

  if (trip.summary) {
    lines.push(trip.summary, "");
  }

  for (const dayPlan of trip.itinerary || []) {
    lines.push(
      `## Day ${dayPlan.day}: ${dayPlan.theme} (Est. ${formatCurrency(dayPlan.estimatedDayCost, trip.currency)})`
    );
    lines.push("");

    for (const stop of dayPlan.stops || []) {
      lines.push(
        `### ${stop.timeSlot} — ${stop.title} (${stop.category} · ${stop.duration} · ${formatCurrency(stop.estimatedCost, trip.currency)})`
      );
      lines.push(stop.description);
      if (stop.transitTip) lines.push(`- **Transit:** ${stop.transitTip}`);
      if (stop.mealRecommendation) lines.push(`- **Meal Spot:** ${stop.mealRecommendation}`);
      lines.push("");
    }
  }

  if (trip.hotels?.length) {
    lines.push("## Recommended Stays", "");
    for (const hotel of trip.hotels) {
      lines.push(
        `- **${hotel.name}** (${hotel.area}) — ${formatCurrency(hotel.pricePerNight, trip.currency)}/night: ${hotel.why}`
      );
    }
    lines.push("");
  }

  if (trip.travelTips?.length) {
    lines.push("## Local Travel Tips", "");
    for (const tip of trip.travelTips) {
      lines.push(`- ${tip}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

const Itinerary = () => {
  const { id } = useParams();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const [collapsedDays, setCollapsedDays] = useState({});
  const [activeRegenDay, setActiveRegenDay] = useState(null);
  const [regenNote, setRegenNote] = useState("");
  const [regeneratingDay, setRegeneratingDay] = useState(null);

  const {
    data: trip,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["trip", id],
    queryFn: async () => {
      const res = await apiRequest(`/trips/${id}`);
      return res.trip;
    },
    enabled: Boolean(id) && !isAuthLoading,
  });

  useEffect(() => {
    setCollapsedDays({});
    setActiveRegenDay(null);
    setRegenNote("");
  }, [id]);

  const isOwner = Boolean(trip && user && String(trip.userId) === String(user._id));

  const shareMutation = useMutation({
    mutationFn: () => apiRequest(`/trips/${id}/share`, { method: "PATCH" }),
    onSuccess: async (res) => {
      queryClient.setQueryData(["trip", id], (prev) =>
        prev ? { ...prev, isPublic: res.isPublic } : prev
      );
      queryClient.invalidateQueries({ queryKey: ["trips"] });

      if (res.isPublic) {
        const shareUrl = `${window.location.origin}/itinerary/${id}`;
        try {
          await navigator.clipboard.writeText(shareUrl);
          toast.success("Public link copied to clipboard!");
        } catch {
          toast.success("Trip is now public!");
        }
      } else {
        toast.success("Trip is now private");
      }
    },
    onError: (err) => {
      toast.error(err.message || "Failed to update sharing status");
    },
  });

  const handleCopyShareLink = async () => {
    const shareUrl = `${window.location.origin}/itinerary/${id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Share link copied to clipboard!");
    } catch {
      toast.error("Could not copy link");
    }
  };

  const handleRegenerateDay = async (dayNumber) => {
    setRegeneratingDay(dayNumber);
    try {
      const res = await apiRequest(`/trips/${id}/days/${dayNumber}/regenerate`, {
        method: "POST",
        body: { userNote: regenNote.trim() },
      });
      queryClient.setQueryData(["trip", id], res.trip);
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      setActiveRegenDay(null);
      setRegenNote("");
      toast.success(`Day ${dayNumber} regenerated!`);
    } catch (err) {
      toast.error(err.message || `Failed to regenerate Day ${dayNumber}`);
    } finally {
      setRegeneratingDay(null);
    }
  };

  const handleExportMarkdown = () => {
    const markdown = buildMarkdownExport(trip);
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const slug = (trip.destination || "trip")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    link.href = url;
    link.download = `${slug || "trip"}-${trip.days}-days.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success("Itinerary downloaded as Markdown");
  };

  const toggleDay = (dayNum) => {
    setCollapsedDays((prev) => ({ ...prev, [dayNum]: !prev[dayNum] }));
  };

  if (isAuthLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isError) {
    const status = error?.status;
    if (status === 401 && !isAuthenticated) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="text-center max-w-md">
            <Lock className="h-12 w-12 text-primary mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Sign In Required</h1>
            <p className="text-gray-600 mb-6">
              This itinerary is private. Sign in to view it if you&apos;re the owner.
            </p>
            <div className="flex gap-3 justify-center">
              <Link to="/login" state={{ from: location.pathname }}>
                <Button variant="outline">Sign In</Button>
              </Link>
              <Link to="/signup">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-gray-900 mb-3">
            {status === 403 ? "Private Itinerary" : "Itinerary Not Found"}
          </h1>
          <p className="text-gray-600 mb-6">
            {error?.message || "We couldn't load this trip."}
          </p>
          <Link to={isAuthenticated ? "/home" : "/"}>
            <Button>{isAuthenticated ? "Back to Dashboard" : "Back to Home"}</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!trip) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link to={isAuthenticated ? "/home" : "/"}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {isAuthenticated ? "My Trips" : "Home"}
            </Button>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            {isOwner && (
              <>
                <Button
                  variant={trip.isPublic ? "default" : "outline"}
                  size="sm"
                  disabled={shareMutation.isPending}
                  onClick={() => shareMutation.mutate()}
                >
                  <Share className="mr-2 h-4 w-4" />
                  {trip.isPublic ? "Public (Click to Unshare)" : "Share"}
                </Button>
                {trip.isPublic && (
                  <Button variant="outline" size="sm" onClick={handleCopyShareLink}>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy Link
                  </Button>
                )}
              </>
            )}
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="mr-2 h-4 w-4" />
              Print / PDF
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportMarkdown}>
              <Download className="mr-2 h-4 w-4" />
              Export .md
            </Button>
          </div>
        </div>

        {/* Trip Overview Card */}
        <Card className="shadow-sm border bg-white print-card">
          <CardContent className="p-8 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">{trip.destination}</Badge>
                  <Badge variant="secondary">
                    {trip.days} {trip.days === 1 ? "Day" : "Days"}
                  </Badge>
                  <Badge variant="secondary">{trip.budgetTier}</Badge>
                  <Badge variant="secondary">{trip.pace} Pace</Badge>
                  <Badge variant="secondary">{trip.groupType}</Badge>
                  {trip.isPublic ? (
                    <Badge className="inline-flex items-center gap-1">
                      <Globe className="h-3 w-3" />
                      Public
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="inline-flex items-center gap-1">
                      <Lock className="h-3 w-3" />
                      Private
                    </Badge>
                  )}
                </div>

                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
                  {trip.title}
                </h1>
                {trip.summary && (
                  <p className="text-gray-600 text-base leading-relaxed">{trip.summary}</p>
                )}
                {trip.startDate && (
                  <p className="text-sm text-gray-500 flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    Starts {formatShortDate(trip.startDate)}
                  </p>
                )}
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 min-w-[200px]">
                <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-blue-700">
                  <Wallet className="h-4 w-4" />
                  Est. Total Budget
                </div>
                <div className="text-2xl font-bold text-gray-900 mt-1">
                  {formatCurrency(trip.estimatedTotalBudget, trip.currency || "INR")}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">Currency: {trip.currency || "INR"}</div>
              </div>
            </div>

            {trip.interests?.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
                {trip.interests.map((interest) => (
                  <Badge key={interest} variant="outline" className="text-xs">
                    {interest}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Day-by-Day Timeline */}
        <div className="space-y-6">
          {(trip.itinerary || []).map((dayPlan) => {
            const isCollapsed = Boolean(collapsedDays[dayPlan.day]);
            const isRegenerating = regeneratingDay === dayPlan.day;
            const showRegenForm = activeRegenDay === dayPlan.day;

            return (
              <Card key={dayPlan.day} className="shadow-md border-0 bg-white overflow-hidden print-card">
                <CardHeader className="bg-gradient-to-r from-primary to-blue-600 text-white">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-9 h-9 bg-white/20 rounded-full font-bold">
                        {dayPlan.day}
                      </div>
                      <div>
                        <CardTitle className="text-xl flex items-center gap-2">
                          <Calendar className="h-5 w-5" />
                          Day {dayPlan.day}: {dayPlan.theme}
                        </CardTitle>
                        <p className="text-blue-100 text-sm mt-0.5">
                          {dayPlan.stops?.length || 0} stops · Est.{" "}
                          {formatCurrency(dayPlan.estimatedDayCost, trip.currency)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 print:hidden">
                      {isOwner && (
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          disabled={isRegenerating}
                          onClick={() =>
                            setActiveRegenDay(showRegenForm ? null : dayPlan.day)
                          }
                          className="bg-white/15 hover:bg-white/25 text-white border-0"
                        >
                          <RefreshCw
                            className={`h-4 w-4 mr-1.5 ${isRegenerating ? "animate-spin" : ""}`}
                          />
                          Regenerate Day
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => toggleDay(dayPlan.day)}
                        className="text-white hover:bg-white/20"
                        aria-label={isCollapsed ? `Expand Day ${dayPlan.day}` : `Collapse Day ${dayPlan.day}`}
                      >
                        {isCollapsed ? (
                          <ChevronDown className="h-5 w-5" />
                        ) : (
                          <ChevronUp className="h-5 w-5" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                {showRegenForm && isOwner && (
                  <div className="p-4 bg-blue-50 border-b border-blue-100 flex flex-col sm:flex-row gap-3 print:hidden">
                    <Input
                      type="text"
                      placeholder='Optional note (e.g., "more street food, heritage walks, fewer malls")'
                      value={regenNote}
                      onChange={(e) => setRegenNote(e.target.value)}
                      disabled={isRegenerating}
                      className="bg-white"
                    />
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        disabled={isRegenerating}
                        onClick={() => handleRegenerateDay(dayPlan.day)}
                      >
                        {isRegenerating ? "Regenerating..." : "Confirm"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isRegenerating}
                        onClick={() => setActiveRegenDay(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                <CardContent
                  className={`p-0 print-day-body ${isCollapsed ? "hidden" : "block"}`}
                >
                  <div className="divide-y divide-gray-100">
                    {(dayPlan.stops || []).map((stop, idx) => (
                      <div key={`${dayPlan.day}-${idx}`} className="p-6 hover:bg-gray-50/60 transition-colors">
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0">
                            <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center">
                              <MapPin className="h-5 w-5 text-primary" />
                            </div>
                          </div>

                          <div className="flex-grow space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge className="text-xs">{stop.timeSlot}</Badge>
                                <h3 className="text-lg font-semibold text-gray-900">
                                  {stop.title}
                                </h3>
                              </div>
                              <Badge variant="outline" className="text-xs font-medium">
                                {formatCurrency(stop.estimatedCost, trip.currency)}
                              </Badge>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                              <Badge variant="secondary" className="text-xs">
                                {stop.category}
                              </Badge>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" />
                                {stop.duration}
                              </span>
                            </div>

                            <p className="text-gray-600 text-sm leading-relaxed">
                              {stop.description}
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2">
                              {stop.transitTip && (
                                <div className="flex items-start gap-2 rounded-lg bg-gray-50 p-2.5 text-xs text-gray-600">
                                  <Train className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                                  <span>
                                    <strong className="text-gray-800">Transit:</strong>{" "}
                                    {stop.transitTip}
                                  </span>
                                </div>
                              )}
                              {stop.mealRecommendation && (
                                <div className="flex items-start gap-2 rounded-lg bg-orange-50/70 p-2.5 text-xs text-gray-700">
                                  <Utensils className="h-4 w-4 text-orange-600 flex-shrink-0 mt-0.5" />
                                  <span>
                                    <strong className="text-gray-900">Meal Spot:</strong>{" "}
                                    {stop.mealRecommendation}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Recommended Hotels */}
        {trip.hotels?.length > 0 && (
          <Card className="shadow-sm border bg-white print-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Hotel className="h-5 w-5 text-orange-600" />
                Recommended Stays ({trip.budgetTier})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {trip.hotels.map((hotel, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-gray-100 bg-gray-50/70 p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-gray-900">{hotel.name}</h3>
                      <span className="text-sm font-semibold text-orange-600 whitespace-nowrap">
                        {formatCurrency(hotel.pricePerNight, trip.currency)}/night
                      </span>
                    </div>
                    <p className="text-xs font-medium text-gray-500">{hotel.area}</p>
                    <p className="text-sm text-gray-600">{hotel.why}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Practical Travel Tips */}
        {trip.travelTips?.length > 0 && (
          <Card className="shadow-sm border bg-white print-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Lightbulb className="h-5 w-5 text-primary" />
                Practical Local Tips
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {trip.travelTips.map((tip, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-lg bg-blue-50/50 p-3 text-sm text-gray-700"
                  >
                    <span className="font-semibold text-primary">{idx + 1}.</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Footer CTA */}
        <div className="text-center bg-white rounded-2xl p-8 shadow-sm border print:hidden">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">
            Ready for Your Next Adventure?
          </h2>
          <p className="text-gray-600 mb-6">
            Create another personalized itinerary for your next destination.
          </p>
          <Link to="/plan-trip">
            <Button size="lg" className="px-8">
              Plan Another Trip
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Itinerary;
