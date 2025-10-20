import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Compass, Globe, MapPin, Sparkles, Plane } from "lucide-react";
import { Button } from "./button";

// Inspiring travel messages that rotate
const WANDERLUST_MESSAGES = [
  "Where will your story begin?",
  "Every adventure starts with a dream...",
  "The world is waiting for you",
  "Your perfect journey awaits",
  "Ready to explore the extraordinary?",
  "Let's turn wanderlust into reality"
];

// Travel statistics to inspire users
const TRAVEL_STATS = [
  { icon: Globe, number: "195", label: "Countries Ready", color: "text-blue-400" },
  { icon: MapPin, number: "10K+", label: "Destinations", color: "text-green-400" },
  { icon: Sparkles, number: "50K+", label: "Dream Trips", color: "text-yellow-400" },
  { icon: Plane, number: "24/7", label: "AI Planning", color: "text-purple-400" }
];

function HeroWanderlust() {
  const [currentMessage, setCurrentMessage] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const navigate = useNavigate();

  // Rotate inspiring messages
  useEffect(() => {
    const messageInterval = setInterval(() => {
      setCurrentMessage((prev) => (prev + 1) % WANDERLUST_MESSAGES.length);
    }, 4000);

    return () => clearInterval(messageInterval);
  }, []);

  // Entrance animation
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 200);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="hero-wanderlust relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-20 left-10 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-white/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <div className={`hero-content-wanderlust max-w-4xl mx-auto text-center transform transition-all duration-1000 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
        }`}>
          
          {/* Brand Icon */}
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 float-animation">
              <Compass className="w-10 h-10 text-white" />
            </div>
          </div>

          {/* Main Heading */}
          <h1 className="display-wanderlust text-white mb-6">
            <span className="block text-5xl md:text-7xl lg:text-8xl font-bold mb-4">
              TravaIQ
            </span>
            <span className="block text-2xl md:text-3xl lg:text-4xl font-light opacity-90">
              Your AI Travel Companion
            </span>
          </h1>

          {/* Dynamic Inspiring Message */}
          <div className="mb-8 h-16 flex items-center justify-center">
            <p className="text-xl md:text-2xl text-white/90 font-light italic transition-all duration-500">
              {WANDERLUST_MESSAGES[currentMessage]}
            </p>
          </div>

          {/* Call to Action */}
          <div className="mb-12">
            <Button
              onClick={() => navigate("/create-trip")}
              className="wanderlust-button-primary text-lg md:text-xl px-8 py-4 md:px-12 md:py-6 group"
            >
              <span className="flex items-center gap-3">
                Start Your Next Adventure
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Button>
            
            <p className="text-white/70 text-sm md:text-base mt-4 max-w-2xl mx-auto">
              Powered by AI • Personalized for you • Ready in minutes
            </p>
          </div>

          {/* Trust Indicators / Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {TRAVEL_STATS.map((stat, index) => {
              const IconComponent = stat.icon;
              return (
                <div 
                  key={index}
                  className={`text-center transform transition-all duration-700 ${
                    isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                  }`}
                  style={{ transitionDelay: `${(index + 1) * 200}ms` }}
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-3">
                    <IconComponent className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <div className="text-2xl md:text-3xl font-bold text-white mb-1">
                    {stat.number}
                  </div>
                  <div className="text-sm text-white/80">
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20">
        <div className="flex flex-col items-center text-white/60 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/60 rounded-full mt-2 animate-pulse"></div>
          </div>
          <p className="text-xs mt-2 font-light">Scroll to explore</p>
        </div>
      </div>

      {/* Subtle Pattern Overlay */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div 
          className="w-full h-full"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='white'%3E%3Cpath d='M20 20c0 8.837-7.163 16-16 16S-12 28.837-12 20s7.163-16 16-16 16 7.163 16 16zm16 16c0 8.837-7.163 16-16 16s-16-7.163-16-16 7.163-16 16-16 16 7.163 16 16z'/%3E%3C/g%3E%3C/svg%3E")`,
            backgroundSize: '40px 40px'
          }}
        ></div>
      </div>
    </div>
  );
}

export default HeroWanderlust;