import React, { useEffect, useState } from "react";
import Header from "../components/ui/Header";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import ExportPdfButton from "../components/ExportPdfButton";
import { GetPlaceDetails, TripApi, UserApi } from "../services/GlobalApi";
import { toast } from "sonner";
import { SessionManager } from "../utils/sessionManager";

function Profile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({ name: "", picture: "", preferences: { defaultBudget: "", defaultTraveler: "" } });
  const [trips, setTrips] = useState([]);
  const [tripPhotos, setTripPhotos] = useState({}); // location => photo URL
  const [loadingTrips, setLoadingTrips] = useState(false);

  const sessionUser = SessionManager.getCurrentUser();
  const email = sessionUser?.email;

  useEffect(() => {
    const init = async () => {
      if (!email) {
        setLoading(false);
        return;
      }
      try {
        // Upsert on load to avoid 404s and ensure a record exists
        const payload = {
          name: sessionUser?.name,
          picture: sessionUser?.picture,
          preferences: { defaultBudget: "", defaultTraveler: "" },
        };
        const res = await UserApi.updateUserProfile(email, payload);
        setProfile({
          name: res.data.name || sessionUser?.name,
          picture: res.data.picture || sessionUser?.picture,
          preferences: {
            defaultBudget: res.data.preferences?.defaultBudget || "",
            defaultTraveler: res.data.preferences?.defaultTraveler || "",
          },
        });
      } catch (e) {
        setProfile({
          name: sessionUser?.name,
          picture: sessionUser?.picture,
          preferences: { defaultBudget: "", defaultTraveler: "" },
        });
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [email]);

  useEffect(() => {
    const fetchTrips = async () => {
      if (!email) return;
      setLoadingTrips(true);
      try {
        const res = await TripApi.getTripsByUser(email);
        setTrips(res.data || []);

        // Decorate each trip with a location photo
        const map = {};
        for (const t of res.data || []) {
          try {
            const data = { textQuery: t.userSelection?.location };
            const result = await GetPlaceDetails(data);
            const raw = result?.data?.places?.[0]?.photos?.[0]?.name;
            if (raw) {
              const photoRef = raw.split("/").pop();
              map[t.userSelection?.location] = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${photoRef}&key=${import.meta.env.VITE_APP_GOOGLE_PLACE_API_KEY}`;
            }
          } catch {}
        }
        setTripPhotos(map);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingTrips(false);
      }
    };
    fetchTrips();
  }, [email]);

  const onDeleteTrip = async (tripId) => {
    if (!confirm("🗑️ Delete this trip? This action cannot be undone.")) return;
    try {
      await TripApi.deleteTrip(tripId);
      setTrips((prev) => prev.filter((t) => t._id !== tripId));
      toast.success("✅ Trip deleted successfully");
    } catch (e) {
      console.error("❌ Error deleting trip:", e);
      toast.error("Failed to delete trip. Please try again.");
    }
  };

  const onSave = async () => {
    if (!email) return;
    setSaving(true);
    try {
      await UserApi.updateUserProfile(email, profile);
      toast.success("🎉 Profile saved successfully!");
    } catch (e) {
      console.error("❌ Error saving profile:", e);
      toast.error("Failed to save profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const setField = (path, value) => {
    setProfile((p) => {
      const clone = { ...p };
      if (path === "name") clone.name = value;
      else if (path === "picture") clone.picture = value;
      else if (path === "preferences.defaultBudget") clone.preferences = { ...p.preferences, defaultBudget: value };
      else if (path === "preferences.defaultTraveler") clone.preferences = { ...p.preferences, defaultTraveler: value };
      return clone;
    });
  };

  return (
    <>
      <Header />
      <div className="max-w-5xl mx-auto p-6">
        <div className="content-overlay p-8 mb-6">
        <h1 className="text-2xl font-bold mb-6">Profile</h1>
        {!sessionUser ? (
          <p>Please sign in to manage your profile.</p>
        ) : loading ? (
          <p>Loading...</p>
        ) : (
          <div className="space-y-10">
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                {profile.picture ? (
                  <img src={profile.picture} className="w-16 h-16 rounded-full object-cover" />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-muted" />
                )}
                <div className="flex-1">
                  <label className="text-sm text-gray-500">Display name</label>
                  <Input value={profile.name || ""} onChange={(e) => setField("name", e.target.value)} />
                </div>
              </div>

              <div>
                <label className="text-sm text-gray-500">Profile picture URL</label>
                <Input value={profile.picture || ""} onChange={(e) => setField("picture", e.target.value)} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-500">Default budget</label>
                  <Input
                    placeholder="Economy | Moderate | Luxury"
                    value={profile.preferences.defaultBudget || ""}
                    onChange={(e) => setField("preferences.defaultBudget", e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm text-gray-500">Default traveler type</label>
                  <Input
                    placeholder="Solo | Couple | Family | Friends"
                    value={profile.preferences.defaultTraveler || ""}
                    onChange={(e) => setField("preferences.defaultTraveler", e.target.value)}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={onSave} disabled={saving}>
                  {saving ? "Saving..." : "Save Profile"}
                </Button>
              </div>
            </div>

            {/* My Trips Section */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">My Trips</h2>
                {loadingTrips && <span className="text-sm text-gray-500">Loading...</span>}
              </div>
              {trips.length === 0 ? (
                <p className="text-gray-600">No trips yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {trips.map((trip) => (
                    <div key={trip._id} className="glass-card overflow-hidden card-hover">
                      <img
                        src={tripPhotos[trip.userSelection?.location]}
                        alt="Trip"
                        className="w-full h-40 object-cover"
                      />
                      <div className="p-4 space-y-2">
                        <h3 className="font-semibold">{trip.userSelection?.location}</h3>
                        <p className="text-sm text-gray-600">Budget: {trip.userSelection?.Budget}</p>
                        <p className="text-sm text-gray-600">Travelers: {trip.userSelection?.traveler}</p>
                        <div className="flex gap-2 pt-2">
                          <Button onClick={() => window.location.assign(`/view-trip/${trip._id}`)} variant="outline">View</Button>
                          <ExportPdfButton tripId={trip._id} fileName={`trip-${trip._id}.pdf`} />
                          <Button onClick={() => onDeleteTrip(trip._id)} variant="destructive">Delete</Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

          </div>
        )}
        </div>
      </div>
    </>
  );
}

export default Profile;
