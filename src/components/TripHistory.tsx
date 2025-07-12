
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Clock, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface Trip {
  id: string;
  destination: string;
  days: string;
  createdAt: string;
}

const TripHistory = () => {
  const [trips, setTrips] = useState<Trip[]>([]);

  useEffect(() => {
    const storedTrips = localStorage.getItem('tripHistory');
    if (storedTrips) {
      setTrips(JSON.parse(storedTrips));
    }
  }, []);

  const deleteTrip = (tripId: string) => {
    const updatedTrips = trips.filter(trip => trip.id !== tripId);
    setTrips(updatedTrips);
    localStorage.setItem('tripHistory', JSON.stringify(updatedTrips));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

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
        <Card key={trip.id} className="shadow-lg border-0 bg-white/80 backdrop-blur hover:shadow-xl transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <MapPin className="h-5 w-5 text-primary" />
                {trip.destination}
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => deleteTrip(trip.id)}
                className="text-gray-400 hover:text-red-500"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <Clock className="h-4 w-4" />
                  {trip.days} {parseInt(trip.days) === 1 ? 'Day' : 'Days'}
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <Calendar className="h-4 w-4" />
                  {formatDate(trip.createdAt)}
                </div>
              </div>
              <Link to="/itinerary" onClick={() => localStorage.setItem('tripData', JSON.stringify({ destination: trip.destination, days: trip.days }))}>
                <Button variant="outline" size="sm">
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
