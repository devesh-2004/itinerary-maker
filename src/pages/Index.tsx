
import { useAuth } from "@/contexts/AuthContext";
import TripHistory from "@/components/TripHistory";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MapPin, Sparkles, Globe, Users } from "lucide-react";

const Index = () => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
            <MapPin className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to Smart Tour Planner
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
            Create personalized travel itineraries with AI-powered recommendations. 
            Sign up to start planning your dream trips.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup">
              <Button size="lg" className="px-8">
                Get Started
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" size="lg" className="px-8">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Welcome Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome back, {user?.firstName || 'Traveler'}!
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
            Ready to plan your next adventure? Create amazing itineraries with our AI-powered planner.
          </p>
          <Link to="/plan-trip">
            <Button size="lg" className="px-8">
              <Sparkles className="mr-2 h-5 w-5" />
              Plan New Trip
            </Button>
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="text-center p-6 bg-white/80 backdrop-blur rounded-2xl shadow-lg">
            <Globe className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">AI-Powered Planning</h3>
            <p className="text-gray-600">Smart recommendations based on your preferences and travel style.</p>
          </div>
          <div className="text-center p-6 bg-white/80 backdrop-blur rounded-2xl shadow-lg">
            <MapPin className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Custom Itineraries</h3>
            <p className="text-gray-600">Personalized day-by-day plans with optimized timing and routes.</p>
          </div>
          <div className="text-center p-6 bg-white/80 backdrop-blur rounded-2xl shadow-lg">
            <Users className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Share & Collaborate</h3>
            <p className="text-gray-600">Share your plans with friends and travel companions easily.</p>
          </div>
        </div>

        {/* Trip History Section */}
        <TripHistory />
      </div>
    </div>
  );
};

export default Index;
