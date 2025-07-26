
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Clock, MapPin, Star, Hotel, Camera, ArrowLeft, Share, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";

interface TripData {
  destination: string;
  days: string;
}

interface Stop {
  id: number;
  name: string;
  type: string;
  duration: string;
  description: string;
  rating: number;
  icon: React.ComponentType<{ className?: string }>;
}

interface DayPlan {
  day: number;
  stops: Stop[];
  hotel: {
    name: string;
    rating: number;
    price: string;
  };
}

const Itinerary = () => {
  const [tripData, setTripData] = useState<TripData | null>(null);
  const [itinerary, setItinerary] = useState<DayPlan[]>([]);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const stored = localStorage.getItem('tripData');
    if (stored) {
      const data = JSON.parse(stored);
      setTripData(data);
      generateItinerary(data);
    }
  }, []);

  const generateItinerary = (data: TripData) => {
    // Mock itinerary generation based on destination and days
    const mockItinerary: DayPlan[] = [];
    const numberOfDays = parseInt(data.days);

    const stopTypes = [
      { name: "Historic Cathedral", type: "Religious Site", duration: "2 hours", description: "Stunning architecture and rich history", rating: 4.8, icon: Star },
      { name: "Art Museum", type: "Museum", duration: "3 hours", description: "World-class collection of contemporary art", rating: 4.6, icon: Camera },
      { name: "Central Market", type: "Shopping", duration: "1.5 hours", description: "Local crafts and traditional cuisine", rating: 4.4, icon: MapPin },
      { name: "Botanical Gardens", type: "Nature", duration: "2 hours", description: "Beautiful gardens and peaceful walking paths", rating: 4.7, icon: Star },
      { name: "Old Town Square", type: "Landmark", duration: "1 hour", description: "Heart of the city with street performers", rating: 4.5, icon: MapPin },
      { name: "River Cruise", type: "Activity", duration: "2.5 hours", description: "Scenic views of the city from the water", rating: 4.9, icon: Camera }
    ];

    const hotels = [
      { name: "Grand Palace Hotel", rating: 4.8, price: "$180/night" },
      { name: "Boutique City Lodge", rating: 4.6, price: "$120/night" },
      { name: "Historic Inn", rating: 4.4, price: "$95/night" },
      { name: "Modern Suites", rating: 4.7, price: "$150/night" }
    ];

    for (let day = 1; day <= numberOfDays; day++) {
      const dayStops: Stop[] = [];
      const stopsPerDay = Math.min(3 + Math.floor(Math.random() * 2), stopTypes.length);
      
      for (let i = 0; i < stopsPerDay; i++) {
        const stop = stopTypes[i % stopTypes.length];
        dayStops.push({
          id: i + 1,
          ...stop
        });
      }

      mockItinerary.push({
        day,
        stops: dayStops,
        hotel: hotels[(day - 1) % hotels.length]
      });
    }

    setItinerary(mockItinerary);
  };

  if (!tripData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Trip Data Found</h1>
          <p className="text-gray-600 mb-6">Please plan a trip first to see your itinerary.</p>
          <Link to="/plan-trip">
            <Button>Plan a Trip</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Sign In Required</h1>
          <p className="text-gray-600 mb-6">Please sign in to view your itinerary.</p>
          <div className="flex gap-3 justify-center">
            <Link to="/login">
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
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <Link to="/plan-trip">
              <Button variant="outline" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Planning
              </Button>
            </Link>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Share className="mr-2 h-4 w-4" />
                Share
              </Button>
              <Button variant="outline" size="sm">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </div>
          </div>
          
          <div className="text-center bg-white rounded-2xl p-8 shadow-sm border">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
              Your {tripData.days}-Day Trip to {tripData.destination}
            </h1>
            <p className="text-lg text-gray-600">
              Perfectly planned itinerary with optimized timing and local favorites
            </p>
          </div>
        </div>

        {/* Itinerary Timeline */}
        <div className="space-y-8">
          {itinerary.map((dayPlan, dayIndex) => (
            <Card key={dayPlan.day} className="shadow-lg border-0 bg-white overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-primary to-blue-600 text-white">
                <CardTitle className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-white/20 rounded-full">
                    <span className="font-bold">{dayPlan.day}</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Day {dayPlan.day}
                    </div>
                    <p className="text-blue-100 text-sm mt-1">
                      {dayPlan.stops.length} stops planned
                    </p>
                  </div>
                </CardTitle>
              </CardHeader>
              
              <CardContent className="p-0">
                {/* Stops */}
                <div className="divide-y divide-gray-100">
                  {dayPlan.stops.map((stop, stopIndex) => (
                    <div key={stop.id} className="p-6 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0">
                          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
                            <stop.icon className="h-6 w-6 text-primary" />
                          </div>
                        </div>
                        
                        <div className="flex-grow">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="text-xl font-semibold text-gray-900 mb-1">
                                {stop.name}
                              </h3>
                              <div className="flex items-center gap-4 mb-2">
                                <Badge variant="secondary" className="text-xs">
                                  {stop.type}
                                </Badge>
                                <div className="flex items-center gap-1 text-sm text-gray-600">
                                  <Clock className="h-4 w-4" />
                                  {stop.duration}
                                </div>
                                <div className="flex items-center gap-1 text-sm text-gray-600">
                                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                  {stop.rating}
                                </div>
                              </div>
                              <p className="text-gray-600">
                                {stop.description}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Hotel Recommendation */}
                <div className="p-6 bg-gray-50 border-t">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center">
                        <Hotel className="h-6 w-6 text-accent" />
                      </div>
                    </div>
                    <div className="flex-grow">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        Tonight's Stay: {dayPlan.hotel.name}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          {dayPlan.hotel.rating}
                        </div>
                        <span className="font-medium text-accent">
                          {dayPlan.hotel.price}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Footer CTA */}
        <div className="mt-12 text-center bg-white rounded-2xl p-8 shadow-sm border">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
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
