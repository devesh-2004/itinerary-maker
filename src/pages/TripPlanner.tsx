import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Calendar, Users, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";

const TripPlanner = () => {
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      toast({
        title: "Please sign in to continue",
        description: "Create an account or sign in to generate your itinerary",
        variant: "destructive"
      });
      return;
    }
    
    if (!destination.trim()) {
      toast({
        title: "Please enter a destination",
        description: "We need to know where you'd like to go!",
        variant: "destructive"
      });
      return;
    }

    if (!days) {
      toast({
        title: "Please select trip duration",
        description: "How many days will you be traveling?",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      const tripData = { destination, days };
      
      // Store trip data for the itinerary page
      localStorage.setItem('tripData', JSON.stringify(tripData));
      
      // Add to trip history
      const existingHistory = JSON.parse(localStorage.getItem('tripHistory') || '[]');
      const newTrip = {
        id: Date.now().toString(),
        destination,
        days,
        createdAt: new Date().toISOString(),
        userId: user?.id
      };
      existingHistory.unshift(newTrip);
      localStorage.setItem('tripHistory', JSON.stringify(existingHistory));
      
      toast({
        title: "Itinerary Generated!",
        description: `Your ${days}-day trip to ${destination} is ready.`
      });
      
      navigate('/itinerary');
      setIsLoading(false);
    }, 2000);
  };

  const popularDestinations = [
    "Paris, France",
    "Tokyo, Japan", 
    "New York, USA",
    "Bali, Indonesia",
    "Rome, Italy",
    "Barcelona, Spain"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Plan Your Dream Trip
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Tell us where you want to go and for how long, and we'll create the perfect itinerary just for you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Trip Details
                </CardTitle>
                <CardDescription>
                  Provide your travel preferences to get started
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="destination" className="text-sm font-medium text-gray-700">
                      Destination
                    </Label>
                    <Input
                      id="destination"
                      type="text"
                      placeholder="Where would you like to go?"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="h-12 text-lg border-gray-200 focus:border-primary focus:ring-primary"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="days" className="text-sm font-medium text-gray-700">
                      Trip Duration
                    </Label>
                    <Select value={days} onValueChange={setDays}>
                      <SelectTrigger className="h-12 text-lg border-gray-200 focus:border-primary focus:ring-primary">
                        <SelectValue placeholder="How many days?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 Day</SelectItem>
                        <SelectItem value="2">2 Days</SelectItem>
                        <SelectItem value="3">3 Days</SelectItem>
                        <SelectItem value="4">4 Days</SelectItem>
                        <SelectItem value="5">5 Days</SelectItem>
                        <SelectItem value="6">6 Days</SelectItem>
                        <SelectItem value="7">1 Week</SelectItem>
                        <SelectItem value="10">10 Days</SelectItem>
                        <SelectItem value="14">2 Weeks</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {isAuthenticated ? (
                    <Button
                      type="submit"
                      size="lg"
                      disabled={isLoading}
                      className="w-full h-12 text-lg font-semibold bg-primary hover:bg-primary/90 transition-all duration-200 shadow-lg hover:shadow-xl"
                    >
                      {isLoading ? (
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Generating Itinerary...
                        </div>
                      ) : (
                        <>
                          <Calendar className="mr-2 h-5 w-5" />
                          Generate Itinerary
                        </>
                      )}
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      <div className="text-center py-4">
                        <p className="text-gray-600 mb-4">Sign in to generate your personalized itinerary</p>
                        <div className="flex gap-3 justify-center">
                          <Link to="/login">
                            <Button variant="outline" size="lg" className="px-8">
                              Sign In
                            </Button>
                          </Link>
                          <Link to="/signup">
                            <Button size="lg" className="px-8 bg-primary hover:bg-primary/90">
                              Get Started
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-lg">Popular Destinations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {popularDestinations.map((dest, index) => (
                    <button
                      key={index}
                      onClick={() => setDestination(dest)}
                      className="w-full text-left p-3 rounded-lg bg-gray-50 hover:bg-primary/10 hover:text-primary transition-colors text-sm"
                    >
                      {dest}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-0 bg-gradient-to-br from-primary to-blue-600 text-white">
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <Users className="h-6 w-6" />
                  <h3 className="font-semibold">Join 10,000+ Travelers</h3>
                </div>
                <p className="text-blue-100 text-sm">
                  Our smart algorithm has helped thousands of travelers create amazing memories with perfectly planned itineraries.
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
