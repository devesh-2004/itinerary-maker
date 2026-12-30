import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Calendar, MapPin, Clock, Trash2, Globe, Lock, Eye, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { formatCurrency, formatShortDate } from "@/lib/formatters";

const TripHistory = () => {
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["trips"],
    queryFn: () => apiRequest("/trips"),
  });

  const deleteMutation = useMutation({
    mutationFn: (tripId) => apiRequest(`/trips/${tripId}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trips"] });
      toast.success("Trip deleted");
    },
    onError: (err) => {
      toast.error(err.message || "Failed to delete trip");
    },
  });

  const trips = data?.trips || [];

  if (isLoading) {
    return (
      <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
        <CardContent className="p-8 text-center text-gray-500">
          Loading your trips...
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
        <CardContent className="p-8 text-center text-red-600">
          Could not load your saved trips. Please try again shortly.
        </CardContent>
      </Card>
    );
  }

  if (trips.length === 0) {
    return (
      <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
        <CardContent className="p-8 text-center">
          <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No trips planned yet</h3>
          <p className="text-gray-600 mb-6">
            Start planning your first adventure to see your trip history here.
          </p>
          <Link to="/plan-trip">
            <Button>Plan Your First Trip</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Trip History</h2>
      {trips.map((trip) => (
        <Card
          key={trip._id}
          className="shadow-lg border-0 bg-white/80 backdrop-blur hover:shadow-xl transition-shadow"
        >
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2 text-lg flex-wrap">
                  <MapPin className="h-5 w-5 text-primary flex-shrink-0" />
                  <span>{trip.title || trip.destination}</span>
                  <Badge
                    variant={trip.isPublic ? "default" : "secondary"}
                    className="inline-flex items-center gap-1 text-xs"
                  >
                    {trip.isPublic ? (
                      <>
                        <Globe className="h-3 w-3" />
                        Shared Publicly
                      </>
                    ) : (
                      <>
                        <Lock className="h-3 w-3" />
                        Private
                      </>
                    )}
                  </Badge>
                </CardTitle>
                <p className="text-sm text-gray-500 mt-1">{trip.destination}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(trip._id)}
                className="text-gray-400 hover:text-red-500"
                aria-label={`Delete trip ${trip.title || trip.destination}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {trip.days} {Number(trip.days) === 1 ? "Day" : "Days"}
                </div>
                <div className="flex items-center gap-1">
                  <Wallet className="h-4 w-4" />
                  {formatCurrency(trip.estimatedTotalBudget, trip.currency || "INR")} ({trip.budgetTier})
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {formatShortDate(trip.createdAt)}
                </div>
              </div>
              <Link to={`/itinerary/${trip._id}`}>
                <Button variant="outline" size="sm">
                  <Eye className="h-4 w-4 mr-1.5" />
                  View Itinerary
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default TripHistory;
