import React, { useState } from "react";
import { useJsApiLoader, Autocomplete } from "@react-google-maps/api";

const libraries = ["places"]; // keep this as a top-level constant to avoid HMR reloads

const LocationSearch = ({ onPlaceSelect }) => {
  const [autocomplete, setAutocomplete] = useState(null);
  const API_KEY = import.meta.env.VITE_APP_GOOGLE_PLACE_API_KEY;

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: API_KEY,
    libraries,
    version: "beta",
  });

  if (loadError) {
    return (
      <div className="p-4 text-red-600 bg-red-50 rounded-lg border border-red-200">
        Error loading Google Maps. Please check your API key.
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <input
        placeholder="Search destinations... (loading)"
        className="w-full p-4 text-lg border-2 border-slate-300 rounded-lg bg-slate-50 text-slate-500"
        disabled
      />
    );
  }

  return (
    <Autocomplete
      onLoad={(ac) => setAutocomplete(ac)}
      onPlaceChanged={() => {
        const place = autocomplete?.getPlace?.();
        if (!place) return;
        const legacyPlace = {
          formatted_address: place.formatted_address || place.name,
          place_id: place.place_id,
          geometry: place.geometry || null,
          name: place.name,
          types: place.types || [],
        };
        onPlaceSelect("location", legacyPlace);
      }}
      options={{ fields: ["formatted_address", "place_id", "geometry", "name", "types"] }}
    >
      <input
        placeholder="Search destinations..."
        className="w-full p-4 text-lg border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 bg-white"
        type="text"
      />
    </Autocomplete>
  );
};

export default LocationSearch;

