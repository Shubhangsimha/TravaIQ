import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plane, MapPin, Compass, Star } from 'lucide-react';

function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Video Background */}
      <div className="absolute inset-0 z-0">
        <video 
          autoPlay 
          muted 
          loop 
          className="w-full h-full object-cover"
          poster="https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1920&h=1080"
        >
          <source 
            src="https://cdn.pixabay.com/vimeo/313596718/travel-21538.mp4?width=1920&hash=66050ad9b8aca9dc1a98b9de3b7d51d19e97e98b" 
            type="video/mp4" 
          />
          {/* Fallback for browsers that don't support video */}
          <div 
            className="w-full h-full bg-cover bg-center"
            style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1920&h=1080')"
            }}
          ></div>
        </video>
        
        {/* Semi-transparent dark overlay */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"></div>
        
        {/* Floating elements for depth */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-32 h-32 bg-white/5 rounded-full blur-xl animate-pulse"></div>
          <div className="absolute bottom-32 right-20 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-orange-500/5 rounded-full blur-3xl animate-pulse delay-2000"></div>
        </div>
      </div>

      {/* Hero Content */}
      <div className="relative z-10 container mx-auto px-6 text-center text-white">
        <div className="max-w-5xl mx-auto">
          {/* Inspiring Badge */}
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-full px-6 py-3 mb-8 border border-white/20">
            <Compass className="w-5 h-5" />
            <span className="text-sm font-medium">Your Journey Begins Here</span>
          </div>
          
          {/* Main Headline */}
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 leading-tight">
            Start Your Next
            <span className="block bg-gradient-to-r from-orange-400 to-pink-400 bg-clip-text text-transparent">
              Adventure
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto leading-relaxed text-white/90">
            Transform your travel dreams into reality with AI-powered itineraries. 
            <span className="block mt-2 font-medium text-orange-300">
              Every destination. Every budget. Every dream.
            </span>
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Link 
              to="/create-trip"
              className="group bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white px-10 py-5 rounded-full text-lg font-semibold transition-all duration-300 shadow-2xl hover:shadow-orange-500/25 transform hover:-translate-y-1 hover:scale-105 flex items-center gap-3"
            >
              Plan My Adventure
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            
            <button className="group bg-white/10 backdrop-blur-md hover:bg-white/20 text-white border-2 border-white/30 hover:border-white/50 px-8 py-4 rounded-full font-medium transition-all duration-300 flex items-center gap-2">
              <Plane className="w-5 h-5" />
              Watch Demo
            </button>
          </div>

          {/* Trust Indicators */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 transform hover:scale-105 transition-transform duration-300">
              <div className="flex items-center justify-center mb-3">
                <MapPin className="w-8 h-8 text-orange-400" />
              </div>
              <div className="text-2xl md:text-3xl font-bold mb-2">10K+</div>
              <p className="text-white/70 text-sm">Dream Destinations</p>
            </div>
            
            <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 transform hover:scale-105 transition-transform duration-300">
              <div className="flex items-center justify-center mb-3">
                <Star className="w-8 h-8 text-yellow-400" />
              </div>
              <div className="text-2xl md:text-3xl font-bold mb-2">50K+</div>
              <p className="text-white/70 text-sm">Happy Travelers</p>
            </div>
            
            <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 transform hover:scale-105 transition-transform duration-300">
              <div className="flex items-center justify-center mb-3">
                <Compass className="w-8 h-8 text-blue-400" />
              </div>
              <div className="text-2xl md:text-3xl font-bold mb-2">AI</div>
              <p className="text-white/70 text-sm">Powered Planning</p>
            </div>
            
            <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 transform hover:scale-105 transition-transform duration-300">
              <div className="flex items-center justify-center mb-3">
                <Plane className="w-8 h-8 text-green-400" />
              </div>
              <div className="text-2xl md:text-3xl font-bold mb-2">24/7</div>
              <p className="text-white/70 text-sm">Adventure Ready</p>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20">
        <div className="flex flex-col items-center text-white/70 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/60 rounded-full mt-2 animate-pulse"></div>
          </div>
          <p className="text-xs mt-2 font-medium">Discover More</p>
        </div>
      </div>
    </section>
  );
}

export default Hero;
