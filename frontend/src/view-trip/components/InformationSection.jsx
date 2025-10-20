import React, { useEffect, useState } from "react";
import logo from "../images/placeholder.jpg";
import { GetPlaceDetails } from "../../services/GlobalApi";

function InformationSection({ trip }) {
  const [photoUrl , setPhotoUrl ] = useState();
  const API_KEY = import.meta.env.VITE_APP_GOOGLE_PLACE_API_KEY
 useEffect(() => {
  if (trip?.userSelection?.location) {
    GetPlacePhoto();
  }
}, [trip]);

const GetPlacePhoto = async () => {
  const data = {
    textQuery: trip.userSelection.location,
  };

  try {
    const result = await GetPlaceDetails(data);
    console.log(result.data);

    const rawPhotoRef = result.data.places?.[0]?.photos?.[0]?.name;
    if (!rawPhotoRef) {
      console.warn("No photo reference available.");
      return;
    }

    const photoReference = rawPhotoRef.split("/").pop(); // Extract last part
    const newPhotoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&maxheight=800&photo_reference=${photoReference}&key=${API_KEY}`;
    setPhotoUrl(newPhotoUrl)

    console.log("Photo URL:", photoUrl);
  } catch (error) {
    console.error(
      "Error fetching place details:",
      error.response?.data || error.message
    );
  }
};


  return (
    <div>
      <div className="relative">
        <img
          src={photoUrl}
          alt=""
          className="h-[200px] md:h-[340px] w-full object-cover rounded-xl"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent rounded-xl" />
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start mt-5 gap-4">
        <div className="flex flex-col gap-2">
          <h2 className="font-bold text-2xl">
            {trip?.userSelection?.location}
          </h2>

          <div className="flex flex-wrap gap-3">
            <span className="chip">⌛ {trip?.userSelection?.NoofDays} Days</span>
            <span className="chip">💰 {trip?.userSelection?.Budget} Budget</span>
            <span className="chip">🥂 Travelers: {trip?.userSelection?.traveler}</span>
          </div>
        </div>

        {/* Share removed: using Export PDF only */}
      </div>
    </div>
  );
}
export default InformationSection;
