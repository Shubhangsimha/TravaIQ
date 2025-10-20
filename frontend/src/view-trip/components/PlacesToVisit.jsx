import React, { useEffect, useState } from "react";
import { 
  Clock, 
  Star, 
  Ticket, 
  MapPin, 
  Camera, 
  Utensils, 
  ShoppingBag, 
  Mountain, 
  Building, 
  TreePine, 
  Waves,
  Music,
  Palette,
  Coffee
} from "lucide-react";
import { GetPlaceDetails } from "../../services/GlobalApi";
import placeHolder from "../images/placeholder.jpg";

// Activity icon mapping based on place name and details
const getActivityIcon = (placeName, placeDetails) => {
  const text = `${placeName} ${placeDetails}`.toLowerCase();
  
  if (text.includes('restaurant') || text.includes('food') || text.includes('dining') || text.includes('café') || text.includes('cafe')) {
    return { icon: Utensils, color: 'text-orange-500', bg: 'bg-orange-50', border: 'border-orange-200' };
  }
  if (text.includes('museum') || text.includes('gallery') || text.includes('art')) {
    return { icon: Palette, color: 'text-purple-500', bg: 'bg-purple-50', border: 'border-purple-200' };
  }
  if (text.includes('shopping') || text.includes('market') || text.includes('mall')) {
    return { icon: ShoppingBag, color: 'text-pink-500', bg: 'bg-pink-50', border: 'border-pink-200' };
  }
  if (text.includes('mountain') || text.includes('hiking') || text.includes('trek')) {
    return { icon: Mountain, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' };
  }
  if (text.includes('beach') || text.includes('water') || text.includes('sea') || text.includes('ocean')) {
    return { icon: Waves, color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-200' };
  }
  if (text.includes('park') || text.includes('garden') || text.includes('nature')) {
    return { icon: TreePine, color: 'text-green-500', bg: 'bg-green-50', border: 'border-green-200' };
  }
  if (text.includes('building') || text.includes('tower') || text.includes('architecture')) {
    return { icon: Building, color: 'text-gray-600', bg: 'bg-gray-50', border: 'border-gray-200' };
  }
  if (text.includes('music') || text.includes('concert') || text.includes('show')) {
    return { icon: Music, color: 'text-indigo-500', bg: 'bg-indigo-50', border: 'border-indigo-200' };
  }
  if (text.includes('coffee') || text.includes('café') || text.includes('cafe')) {
    return { icon: Coffee, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' };
  }
  
  // Default icon for general sightseeing
  return { icon: Camera, color: 'text-slate-600', bg: 'bg-slate-50', border: 'border-slate-200' };
};

function PlacesToVisit({ trip }) {
  const [placePhotos, setPlacePhotos] = useState({}); // placeName => photoURL
  const [selectedDay, setSelectedDay] = useState(0); // For navigation in longer trips
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const API_KEY = import.meta.env.VITE_APP_GOOGLE_PLACE_API_KEY
  
  const totalDays = trip?.Tripdata?.itinerary?.length || 0;
  const showDayNavigation = totalDays > 7; // Show navigation for trips longer than 7 days

  useEffect(() => {
    const fetchPhotos = async () => {
      if (!trip?.Tripdata?.itinerary) return;
      
      setLoadingPhotos(true);
      
      // Collect all unique place names
      const uniquePlaces = new Set();
      trip.Tripdata.itinerary.forEach(day => {
        day.plan.forEach(place => {
          uniquePlaces.add(place.placeName);
        });
      });

      const newPhotos = {};
      const promises = [];

      // Create limited concurrent requests (max 5 at a time)
      const BATCH_SIZE = 5;
      const placeNames = Array.from(uniquePlaces);
      
      for (let i = 0; i < placeNames.length; i += BATCH_SIZE) {
        const batch = placeNames.slice(i, i + BATCH_SIZE);
        const batchPromises = batch.map(async (placeName) => {
          try {
            const data = { textQuery: placeName };
            const result = await GetPlaceDetails(data);
            const rawPhotoRef = result?.data?.places?.[0]?.photos?.[0]?.name;

            if (rawPhotoRef) {
              const photoRef = rawPhotoRef.split("/").pop();
              const photoURL = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${photoRef}&key=${API_KEY}`;
              return { placeName, photoURL };
            }
          } catch (err) {
            console.error(`Failed to load image for ${placeName}:`, err.message);
          }
          return null;
        });
        
        // Wait for current batch before processing next batch
        const batchResults = await Promise.all(batchPromises);
        batchResults.forEach(result => {
          if (result) {
            newPhotos[result.placeName] = result.photoURL;
          }
        });
        
        // Update photos incrementally for better UX
        setPlacePhotos(prev => ({ ...prev, ...newPhotos }));
        
        // Small delay between batches to avoid rate limiting
        if (i + BATCH_SIZE < placeNames.length) {
          await new Promise(resolve => setTimeout(resolve, 200));
        }
      }
      
      setLoadingPhotos(false);
    };

    fetchPhotos();
  }, [trip]);

  return (
    <div className="my-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 display-wanderlust mb-2">Your Adventure Timeline</h2>
          <p className="text-gray-600 body-wanderlust">Follow your day-by-day journey through amazing experiences</p>
        </div>
        {totalDays > 0 && (
          <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-3 rounded-full font-semibold shadow-lg">
            {totalDays} Day{totalDays > 1 ? 's' : ''} Adventure
          </div>
        )}
      </div>

      {/* Day Navigation for longer trips */}
      {showDayNavigation && (
        <div className="mb-6 overflow-x-auto">
          <div className="flex gap-2 pb-2">
            <button
              onClick={() => setSelectedDay(0)}
              className={`px-4 py-2 rounded-full font-medium transition-all duration-200 flex-shrink-0 ${
                selectedDay === 0
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-white/70 text-gray-700 hover:bg-white/90'
              }`}
            >
              All Days
            </button>
            {trip?.Tripdata?.itinerary?.map((day, index) => (
              <button
                key={index}
                onClick={() => setSelectedDay(index + 1)}
                className={`px-4 py-2 rounded-full font-medium transition-all duration-200 flex-shrink-0 ${
                  selectedDay === index + 1
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-white/70 text-gray-700 hover:bg-white/90'
                }`}
              >
                Day {index + 1}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Vertical Timeline */}
      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-400 via-purple-400 to-pink-400"></div>
        
        {trip?.Tripdata?.itinerary
          ?.filter((day, dayIndex) => 
            showDayNavigation ? (selectedDay === 0 || selectedDay === dayIndex + 1) : true
          )
          ?.map((day, filteredIndex) => {
            // Get the original day index for proper key and display
            const originalIndex = showDayNavigation && selectedDay > 0 
              ? selectedDay - 1 
              : trip?.Tripdata?.itinerary?.findIndex(d => d.day === day.day) || filteredIndex;
            
            return (
            <div key={originalIndex} className="relative mb-12">
              {/* Day Header with Timeline Dot */}
              <div className="flex items-center mb-8">
                <div className="relative z-10 flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full shadow-xl border-4 border-white">
                  <span className="text-white font-bold text-lg">{originalIndex + 1}</span>
                </div>
                <div className="ml-6 flex-1">
                  <h3 className="text-3xl font-bold text-slate-800 display-wanderlust mb-2">
                    {day.day}
                  </h3>
                  <div className="h-1 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full w-24"></div>
                </div>
              </div>

              {/* Activities */}
              <div className="ml-16 space-y-6">
                {day.plan.map((place, placeIndex) => {
                  const activityIcon = getActivityIcon(place.placeName, place.placeDetails);
                  const IconComponent = activityIcon.icon;
                  
                  return (
                    <div key={placeIndex} className="relative">
                      {/* Activity Timeline Dot */}
                      <div className={`absolute -left-20 top-6 w-10 h-10 ${activityIcon.bg} ${activityIcon.border} border-2 rounded-full flex items-center justify-center shadow-md z-10`}>
                        <IconComponent className={`w-5 h-5 ${activityIcon.color}`} />
                      </div>
                      
                      {/* Activity Card */}
                      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
                        <div className="flex flex-col lg:flex-row">
                          {/* Image Section */}
                          <div className="lg:w-1/3 h-48 lg:h-auto relative overflow-hidden">
                            <img
                              src={
                                placePhotos[place.placeName] ||
                                place.placeImageUrl ||
                                placeHolder
                              }
                              alt={place.placeName}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                          </div>
                          
                          {/* Content Section */}
                          <div className="lg:w-2/3 p-6 flex flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between mb-3">
                                <h4 className="text-xl font-bold text-slate-800 group-hover:text-blue-600 transition-colors duration-300">
                                  {place.placeName}
                                </h4>
                                <div className={`p-2 ${activityIcon.bg} ${activityIcon.border} border rounded-lg`}>
                                  <IconComponent className={`w-4 h-4 ${activityIcon.color}`} />
                                </div>
                              </div>
                              
                              <p className="text-gray-600 leading-relaxed mb-4 body-wanderlust">
                                {place.placeDetails}
                              </p>
                            </div>
                            
                            {/* Activity Tags */}
                            <div className="flex flex-wrap gap-2">
                              {place.bestTimeToVisit && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                                  <Clock className="w-3 h-3" />
                                  {place.bestTimeToVisit}
                                </span>
                              )}

                              {place.ticketPricing && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">
                                  <Ticket className="w-3 h-3" />
                                  {place.ticketPricing}
                                </span>
                              )}

                              {place.rating && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-50 text-yellow-700 rounded-full text-xs font-medium">
                                  <Star className="w-3 h-3" />
                                  {place.rating}
                                </span>
                              )}

                              {place.geoCoordinates?.latitude && place.geoCoordinates?.longitude && (
                                <a
                                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                    place.placeName
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-3 py-1 bg-red-50 text-red-700 rounded-full text-xs font-medium hover:bg-red-100 transition-colors duration-200"
                                >
                                  <MapPin className="w-3 h-3" />
                                  View on Map
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Connecting Line to Next Activity */}
                      {placeIndex < day.plan.length - 1 && (
                        <div className="absolute -left-16 top-16 w-0.5 h-6 bg-gradient-to-b from-gray-300 to-transparent"></div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            );
          })}
      </div>
    </div>
  );
}

export default PlacesToVisit;
