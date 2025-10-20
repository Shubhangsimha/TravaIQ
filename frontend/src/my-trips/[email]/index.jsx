import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { GetPlaceDetails, getPhotoUrl, TripApi } from "../../services/GlobalApi";
import Header from "../../components/ui/Header";
import { toast } from "sonner";
import { TripCardSkeleton, PageLoading } from "../../components/ui/Loading";

function MyTrips() {
  const { email } = useParams();
  const [tripData, setTripData] = useState([]);
  const navigate = useNavigate();
  const [tripPhotos, setTripPhotos] = useState({});
  const [loading, setLoading] = useState(true);
  const [photosLoading, setPhotosLoading] = useState(false);
  const API_KEY = import.meta.env.VITE_APP_GOOGLE_PLACE_API_KEY

  useEffect(() => {
    const fetchTrips = async () => {
      if (!email) {
        console.warn("⚠️ No email provided");
        return;
      }
      
      try {
        setLoading(true);
        const response = await TripApi.getTripsByUser(email);
        setTripData(response.data);
        console.log("🎯 Fetched Trips:", response.data);

        // If no trips, exit early
        if (response.data.length === 0) {
          setLoading(false);
          return;
        }

        // Load photos for trips with batching
        setPhotosLoading(true);
        const newPhotoMap = {};
        
        // Create batched requests (max 3 concurrent for trip photos)
        const BATCH_SIZE = 3;
        const trips = response.data;
        
        for (let i = 0; i < trips.length; i += BATCH_SIZE) {
          const batch = trips.slice(i, i + BATCH_SIZE);
          const batchPromises = batch.map(async (tripDetail) => {
            try {
              const data = { textQuery: tripDetail.userSelection.location };
              const result = await GetPlaceDetails(data);
              const rawPhotoRef = result?.data?.places?.[0]?.photos?.[0]?.name;

              if (rawPhotoRef) {
                const photoRef = rawPhotoRef.split("/").pop();
                const photoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${photoRef}&key=${API_KEY}`;
                return { location: tripDetail.userSelection.location, photoUrl };
              }
            } catch (error) {
              console.error("Error fetching photo for trip:", tripDetail.userSelection.location, error);
            }
            return null;
          });
          
          const batchResults = await Promise.all(batchPromises);
          batchResults.forEach(result => {
            if (result) {
              newPhotoMap[result.location] = result.photoUrl;
            }
          });
          
          // Update photos incrementally
          setTripPhotos(prev => ({ ...prev, ...newPhotoMap }));
          
          // Small delay between batches
          if (i + BATCH_SIZE < trips.length) {
            await new Promise(resolve => setTimeout(resolve, 300));
          }
        }
        
        setPhotosLoading(false);
        setLoading(false);
      } catch (e) {
        console.error("❌ Can't fetch trip details:", e);
        toast.error("Failed to load trips. Please try again later.");
        setLoading(false);
        setPhotosLoading(false);
      }
    };

    fetchTrips();
  }, [email]);

  // Show loading state
  if (loading) {
    return (
      <>
        <Header />
        <div className="p-6">
          <h2 className="text-3xl font-bold mb-8 text-center bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            My Adventures 🌍
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, index) => (
              <TripCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="min-h-screen p-6">
        <div className="max-w-7xl mx-auto">
          <div className="content-overlay p-8">
          <div className="text-center mb-12">
            <h2 className="text-5xl font-bold mb-6 display-wanderlust">
              My Travel Adventures 🌍
            </h2>
            <p className="text-gray-600 text-lg body-wanderlust max-w-2xl mx-auto">
              Your personal collection of unforgettable journeys and inspiring adventures
            </p>
          </div>

          {tripData.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-9xl mb-8 float-animation">🌍</div>
              <h3 className="text-3xl font-bold text-slate-800 mb-6 display-wanderlust">Your Adventure Awaits!</h3>
              <p className="text-gray-600 mb-10 max-w-lg mx-auto text-lg body-wanderlust leading-relaxed">
                Ready to turn your travel dreams into reality? Let our AI craft your perfect journey.
              </p>
              <button 
                onClick={() => navigate('/create-trip')}
                className="wanderlust-button-primary text-xl px-12 py-6 pulse-travel"
              >
                ✨ Start Your First Adventure
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {tripData.map((trip) => (
                <div
                  key={trip._id}
                  onClick={() => navigate(`/view-trip/${trip._id}`)}
                  className="cursor-pointer travel-gallery-card group"
                >
                  <div className="card-image">
                    <img
                      src={tripPhotos[trip.userSelection.location] || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400'}
                      alt={trip.userSelection?.location || "Trip destination"}
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400';
                      }}
                    />
                    <div className="card-overlay">
                      <span>View Adventure</span>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-2xl font-bold text-slate-800 mb-4 display-wanderlust group-hover:accent-text transition-colors duration-300">
                      {trip.userSelection?.location || "Unknown Location"}
                    </h3>
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 px-3 py-1 bg-orange-50 text-orange-700 rounded-full text-sm font-medium">
                          <span>💰</span> {trip.userSelection?.Budget}
                        </span>
                        <span className="inline-flex items-center gap-2 px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-sm font-medium">
                          <span>👥</span> {trip.userSelection?.traveler}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-center">
                        <span className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
                          <span>📅</span> {trip.userSelection?.NoofDays || 'N/A'} Days
                        </span>
                      </div>
                    </div>
                    
                    <div className="mt-6 pt-4 border-t border-gray-100">
                      <div className="text-center">
                        <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-gradient-to-r from-orange-500 to-red-500 text-white group-hover:shadow-lg transition-all duration-300">
                          ✨ Explore Journey
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          </div>
        </div>
      </div>
    </>
  );
}

export default MyTrips;
