import { useAuth } from "@/contexts/AuthContext";
import TripHistory from "@/components/TripHistory";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MapPin, Sparkles, Globe, Users } from "lucide-react";

const Index = () => {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0] || user?.name || "Traveler";

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome back, {firstName}!
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
            Ready to plan your next adventure? Create personalized itineraries with Gemini AI.
          </p>
          <Link to="/plan-trip">
            <Button size="lg" className="px-8">
              <Sparkles className="mr-2 h-5 w-5" />
              Plan New Trip
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="text-center p-6 bg-white/80 backdrop-blur rounded-2xl shadow-lg">
            <Globe className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">AI-Powered Planning</h3>
            <p className="text-gray-600">Smart recommendations based on your budget, pace, and interests.</p>
          </div>
          <div className="text-center p-6 bg-white/80 backdrop-blur rounded-2xl shadow-lg">
            <MapPin className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Custom Itineraries</h3>
            <p className="text-gray-600">Day-by-day stops with transit tips, meals, and per-day regeneration.</p>
          </div>
          <div className="text-center p-6 bg-white/80 backdrop-blur rounded-2xl shadow-lg">
            <Users className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Share &amp; Export</h3>
            <p className="text-gray-600">Toggle public share links, print PDFs, or download Markdown.</p>
          </div>
        </div>

        <TripHistory />
      </div>
    </div>
  );
};

export default Index;
