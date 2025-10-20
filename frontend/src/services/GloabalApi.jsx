import axios from "axios";

// Google Places API Configuration
const PLACES_API_BASE_URL = "https://places.googleapis.com/v1/places:searchText";
const API_KEY = import.meta.env.VITE_APP_GOOGLE_PLACE_API_KEY;

// Validate API Key
if (!API_KEY) {
  console.warn("⚠️ Google Places API key is missing. Some features may not work.");
}

const placesConfig = {
  headers: {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": API_KEY,
    "X-Goog-FieldMask": "places.photos,places.displayName,places.formattedAddress",
  },
};

/**
 * Get place details from Google Places API
 * @param {Object} data - Search query data
 * @returns {Promise} - Axios promise
 */
export const GetPlaceDetails = async (data) => {
  if (!API_KEY) {
    throw new Error("Google Places API key is required");
  }
  
  try {
    return await axios.post(PLACES_API_BASE_URL, data, placesConfig);
  } catch (error) {
    console.error("❌ Error fetching place details:", error);
    throw error;
  }
};

/**
 * Get photo URL for a place
 * @param {string} photoReference - Photo reference from Places API
 * @param {number} maxWidth - Maximum width for the photo
 * @returns {string} - Photo URL
 */
export const getPhotoUrl = (photoReference, maxWidth = 800) => {
  if (!API_KEY || !photoReference) {
    return null;
  }
  
  return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${maxWidth}&photo_reference=${photoReference}&key=${API_KEY}`;
};

export default {
  GetPlaceDetails,
  getPhotoUrl
};
