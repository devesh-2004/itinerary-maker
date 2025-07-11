
import { MapPin, Users, Star, Globe, Clock, Heart } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const About = () => {
  const stats = [
    { icon: Users, label: "Happy Travelers", value: "10,000+" },
    { icon: MapPin, label: "Destinations", value: "500+" },
    { icon: Star, label: "Average Rating", value: "4.9/5" },
    { icon: Globe, label: "Countries", value: "50+" }
  ];

  const features = [
    {
      icon: Clock,
      title: "Time Optimization",
      description: "Our smart algorithms analyze travel times, opening hours, and crowd patterns to create the most efficient routes possible."
    },
    {
      icon: Heart,
      title: "Personalized Experience",
      description: "Every itinerary is tailored to your interests, budget, and travel style for a truly unique experience."
    },
    {
      icon: Globe,
      title: "Local Expertise",
      description: "We combine data-driven insights with local knowledge to help you discover hidden gems and authentic experiences."
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 via-white to-orange-50 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-6">
            <MapPin className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
            About Smart Tour Planner
          </h1>
          <p className="text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
            We believe that travel should be about creating memories, not managing logistics. 
            Our mission is to help you discover the world's most amazing destinations with 
            perfectly optimized itineraries that maximize your time and minimize the stress.
          </p>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
                  <stat.icon className="h-8 w-8 text-primary" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              How We Make Travel Planning Effortless
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our innovative approach combines advanced technology with human expertise 
              to create the perfect travel experience.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-white">
                <CardContent className="p-8 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-6">
                    <feature.icon className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
              Our Story
            </h2>
          </div>
          
          <div className="prose prose-lg mx-auto text-gray-600">
            <p className="text-xl leading-relaxed mb-6">
              Smart Tour Planner was born from a simple frustration: spending more time planning 
              trips than actually enjoying them. Our founders, avid travelers themselves, realized 
              that most people struggle with the same challenges - finding the right places to visit, 
              optimizing travel routes, and making the most of limited time.
            </p>
            
            <p className="text-lg leading-relaxed mb-6">
              After countless hours of research and development, we created an intelligent platform 
              that combines machine learning algorithms with local insights to generate personalized 
              itineraries. Our system considers factors like travel distances, opening hours, crowd 
              patterns, and your personal preferences to create the perfect day-by-day plan.
            </p>
            
            <p className="text-lg leading-relaxed">
              Today, we're proud to help thousands of travelers discover amazing destinations 
              around the world. Every itinerary we create is a step towards our vision: making 
              travel planning so simple and effective that everyone can focus on what really 
              matters - creating unforgettable memories.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-primary to-blue-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to Start Planning?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of travelers who have discovered the joy of stress-free trip planning.
          </p>
          <a
            href="/plan-trip"
            className="inline-flex items-center px-8 py-4 bg-white text-primary font-semibold rounded-xl hover:bg-gray-50 transition-colors text-lg shadow-lg hover:shadow-xl"
          >
            Start Planning Your Trip
          </a>
        </div>
      </section>
    </div>
  );
};

export default About;
