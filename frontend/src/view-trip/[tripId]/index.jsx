import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { TripApi } from "../../services/GlobalApi";
import { PageLoading } from "../../components/ui/Loading";
import InformationSection from "../components/InformationSection.jsx";
import Hotels from "../components/Hotels.jsx";
import PlacesToVisit from "../components/PlacesToVisit.jsx";
import TripCostSummary from "../components/TripCostSummary.jsx";
import Header from "../../components/ui/Header.jsx";
import ExportPdfButton from "../../components/ExportPdfButton.jsx";
import BudgetTracker from "../../components/BudgetTracker.jsx";
import { MapPin, DollarSign, Building, Calendar } from "lucide-react";

function Viewtrip() {
  const { tripId } = useParams();
  const [tripData, setTripData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('itinerary');

  useEffect(() => {
    const fetchTrip = async () => {
      if (!tripId) {
        setError("Trip ID not provided");
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        setError(null);
        const response = await TripApi.getTripById(tripId);
        setTripData(response.data);
        console.log("🎯 Trip data fetched:", response.data);
      } catch (e) {
        console.error("❌ Error fetching trip details:", e);
        const errorMessage = e.response?.data?.error || "Failed to load trip details";
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchTrip();
  }, [tripId]);

  // Show loading state
  if (loading) {
    return <PageLoading message="Loading your amazing trip details..." />;
  }

  // Show error state
  if (error) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center max-w-md mx-auto p-8">
            <div className="text-8xl mb-6">😞</div>
            <h2 className="text-2xl font-bold text-gray-700 mb-4">Oops! Something went wrong</h2>
            <p className="text-gray-600 mb-8">{error}</p>
            <button 
              onClick={() => window.location.reload()}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              🔄 Try Again
            </button>
          </div>
        </div>
      </>
    );
  }

  // Tab configuration
  const tabs = [
    { id: 'itinerary', label: 'Itinerary', icon: MapPin },
    { id: 'budget', label: 'Budget Tracker', icon: DollarSign },
    { id: 'hotels', label: 'Hotels', icon: Building }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'itinerary':
        return <PlacesToVisit trip={tripData} />;
      case 'budget':
        return <BudgetTracker tripId={tripId} tripData={tripData} />;
      case 'hotels':
        return <Hotels trip={tripData} />;
      default:
        return <PlacesToVisit trip={tripData} />;
    }
  };

  return (
    <>
      <Header />
      <div className="min-h-screen p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="content-overlay p-6">
            {/* Export PDF Button */}
            <div className="flex justify-end mb-6">
              <ExportPdfButton 
                tripId={tripId} 
                fileName={`${tripData?.userSelection?.location || 'trip'}-${tripId}.pdf`} 
              />
            </div>
            
            {/* Trip Information */}
            <div className="mb-8">
              <InformationSection trip={tripData} />
            </div>
            
            {/* Trip Cost Summary */}
            <div className="mb-8">
              <TripCostSummary trip={tripData} />
            </div>
            
            {/* Tab Navigation */}
            <div className="border-b border-gray-200 mb-8">
              <nav className="-mb-px flex space-x-8">
                {tabs.map((tab) => {
                  const IconComponent = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                        activeTab === tab.id
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <IconComponent 
                        className={`mr-2 h-5 w-5 ${
                          activeTab === tab.id ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                        }`}
                      />
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>
            
            {/* Tab Content */}
            <div id="trip-content" className="space-y-8">
              {renderTabContent()}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Viewtrip;
