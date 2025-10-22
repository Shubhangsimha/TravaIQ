import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { 
  ArrowRight, 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Users, 
  Sparkles,
  CheckCircle,
  Loader2,
  Zap,
  Coffee,
  Timer
} from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import LocationSearch from "./ui/Location-search";
import { SetBudgetOptions, SelectTravelList } from "../constants/options.jsx";
import { getTravelPlan } from "../services/Aimodel";
import { TripApi, UserApi } from "../services/GlobalApi";
import { SessionManager } from "../utils/sessionManager";
import { TripLoadingCard } from "./ui/Loading";
import Header from "./ui/Header";
import { useCredits } from "../hooks/useCredits";

// Wizard steps configuration
const WIZARD_STEPS = [
  {
    id: 'destination',
    title: "Where are we dreaming of going?",
    subtitle: "Choose your perfect destination",
    icon: MapPin,
    color: "from-blue-500 to-cyan-500"
  },
  {
    id: 'duration',
    title: "Let's set the dates",
    subtitle: "How many days of adventure?",
    icon: Calendar,
    color: "from-purple-500 to-pink-500"
  },
  {
    id: 'budget',
    title: "What's your travel style?",
    subtitle: "Select your budget preference",
    icon: DollarSign,
    color: "from-green-500 to-emerald-500"
  },
  {
    id: 'travelers',
    title: "Who's joining the adventure?",
    subtitle: "Tell us about your travel group",
    icon: Users,
    color: "from-orange-500 to-red-500"
  },
  {
    id: 'pace',
    title: "What's your travel pace?",
    subtitle: "How would you like to experience your trip?",
    icon: Zap,
    color: "from-indigo-500 to-purple-500"
  }
];

// Enhanced budget options with visual icons
const ENHANCED_BUDGET_OPTIONS = SetBudgetOptions.map(option => ({
  ...option,
  gradient: option.title === 'Economy' 
    ? 'from-green-400 to-green-600'
    : option.title === 'Moderate'
    ? 'from-blue-400 to-blue-600' 
    : 'from-purple-400 to-purple-600',
  emoji: option.title === 'Economy' ? '🎒' : option.title === 'Moderate' ? '🏨' : '✈️'
}));

// Enhanced traveler options with visual icons
const ENHANCED_TRAVELER_OPTIONS = SelectTravelList.map(option => ({
  ...option,
  gradient: option.people === 'Solo' 
    ? 'from-indigo-400 to-indigo-600'
    : option.people === 'Couple'
    ? 'from-pink-400 to-pink-600'
    : option.people === 'Family'
    ? 'from-green-400 to-green-600'
    : 'from-orange-400 to-orange-600',
  emoji: option.people === 'Solo' ? '🧳' : option.people === 'Couple' ? '💕' : option.people === 'Family' ? '👨‍👩‍👧‍👦' : '👥'
}));

function TripCreationWizard() {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    location: '',
    NoofDays: '',
    Budget: '',
    traveler: '',
    pace: ''
  });
  const [loading, setLoading] = useState(false);
  const [tripLoadingDialog, setTripLoadingDialog] = useState(false);
  const navigate = useNavigate();
  const { credits, refetch: refetchCredits } = useCredits();

  const currentStepConfig = WIZARD_STEPS[currentStep];
  const isLastStep = currentStep === WIZARD_STEPS.length - 1;
  const isFirstStep = currentStep === 0;

  // Validate current step
  const isStepValid = () => {
    switch (currentStep) {
      case 0: return !!formData.location;
      case 1: return !!formData.NoofDays && parseInt(formData.NoofDays) > 0;
      case 2: return !!formData.Budget;
      case 3: return !!formData.traveler;
      case 4: return !!formData.pace;
      default: return false;
    }
  };

  const handleNext = () => {
    if (!isStepValid()) {
      toast.error("Please complete this step before continuing");
      return;
    }

    if (isLastStep) {
      handleSubmit();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (!isFirstStep) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleFormUpdate = (field, value) => {
    if (field === "location") {
      value = value.formatted_address;
    }
    
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    const user = SessionManager.getCurrentUser();
    if (!user) {
      toast.error("Please sign in to create your trip");
      return;
    }

    // Check credits before starting expensive AI generation
    if (credits <= 0) {
      toast.error("Insufficient credits! You need credits to generate trips. Please purchase more credits or use a promo code.");
      return;
    }

    try {
      setLoading(true);
      setTripLoadingDialog(true);

      // Generate AI travel plan with correct parameter names
      const tripDetails = await getTravelPlan({
        location: formData.location,
        days: formData.NoofDays,
        budget: formData.Budget,
        traveler: formData.traveler,
        pace: formData.pace
      });
      
      // Save to database
      const response = await TripApi.createTrip({
        userSelection: formData,
        Tripdata: tripDetails,
        email: user.email
      });

      // Force refresh credits after successful trip creation
      console.log('🔄 Force refreshing credits after trip creation...');
      await refetchCredits(true); // Force refresh from backend

      toast.success("Your dream trip is ready! 🎉");
      navigate(`/view-trip/${response.data._id}`);

    } catch (error) {
      console.error("Error creating trip:", error);
      
      // Handle specific error cases
      if (error.response?.status === 402) {
        toast.error("Insufficient credits! You need credits to generate trips. Please purchase more credits or use a promo code.");
      } else if (error.response?.status === 404) {
        toast.error("User not found. Please sign out and sign in again.");
      } else {
        toast.error("Failed to create trip. Please try again.");
      }
    } finally {
      setLoading(false);
      setTripLoadingDialog(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Choose Your Destination</h3>
              <p className="text-gray-600">Where would you like to explore?</p>
            </div>
            <LocationSearch onPlaceSelect={(field, place) => handleFormUpdate(field, place)} />
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Plan Your Duration</h3>
              <p className="text-gray-600">How many days of adventure?</p>
            </div>
            <div className="max-w-xs mx-auto">
              <Input
                type="number"
                min="1"
                max="15"
                value={formData.NoofDays}
                onChange={(e) => handleFormUpdate('NoofDays', e.target.value)}
                placeholder="Number of days (1-15)"
                className="text-center text-xl p-6 border-2 border-gray-200 focus:border-purple-400 rounded-xl"
              />
              <p className="text-sm text-gray-500 mt-2 text-center">Perfect for planning detailed itineraries</p>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Select Your Budget</h3>
              <p className="text-gray-600">What's your preferred travel style?</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ENHANCED_BUDGET_OPTIONS.map((option, index) => (
                <div
                  key={index}
                  className={`wanderlust-card cursor-pointer p-6 text-center transition-all duration-300 ${
                    formData.Budget === option.title 
                      ? 'ring-4 ring-blue-400 bg-blue-50' 
                      : 'hover:shadow-lg'
                  }`}
                  onClick={() => handleFormUpdate('Budget', option.title)}
                >
                  <div className={`w-12 h-12 bg-gradient-to-r ${option.gradient} rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <span className="text-2xl">{option.emoji}</span>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-800 mb-2">{option.title}</h4>
                  <p className="text-sm text-gray-600">{option.desc}</p>
                  {formData.Budget === option.title && (
                    <CheckCircle className="w-6 h-6 text-blue-600 mx-auto mt-3" />
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Travel Group</h3>
              <p className="text-gray-600">Who's joining this adventure?</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {ENHANCED_TRAVELER_OPTIONS.map((option, index) => (
                <div
                  key={index}
                  className={`wanderlust-card cursor-pointer p-6 text-center transition-all duration-300 ${
                    formData.traveler === option.people 
                      ? 'ring-4 ring-orange-400 bg-orange-50' 
                      : 'hover:shadow-lg'
                  }`}
                  onClick={() => handleFormUpdate('traveler', option.people)}
                >
                  <div className={`w-12 h-12 bg-gradient-to-r ${option.gradient} rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <span className="text-2xl">{option.emoji}</span>
                  </div>
                  <h4 className="text-base font-semibold text-gray-800 mb-2">{option.title}</h4>
                  <p className="text-xs text-gray-600">{option.desc}</p>
                  {formData.traveler === option.people && (
                    <CheckCircle className="w-5 h-5 text-orange-600 mx-auto mt-2" />
                  )}
                </div>
              ))}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Travel Pace</h3>
              <p className="text-gray-600">How would you like to experience your destination?</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div
                className={`wanderlust-card cursor-pointer p-6 text-center transition-all duration-300 ${
                  formData.pace === 'Relaxed' 
                    ? 'ring-4 ring-green-400 bg-green-50' 
                    : 'hover:shadow-lg'
                }`}
                onClick={() => handleFormUpdate('pace', 'Relaxed')}
              >
                <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Coffee className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-xl font-bold text-gray-800 mb-2">🌿 Relaxed</h4>
                <p className="text-sm text-gray-600 mb-4">Take it slow and soak it all in</p>
                <ul className="text-xs text-gray-500 space-y-1 text-left">
                  <li>• 2-3 activities per day</li>
                  <li>• Plenty of free time</li>
                  <li>• Leisurely pace</li>
                  <li>• Perfect for unwinding</li>
                </ul>
                {formData.pace === 'Relaxed' && (
                  <CheckCircle className="w-6 h-6 text-green-600 mx-auto mt-4" />
                )}
              </div>

              <div
                className={`wanderlust-card cursor-pointer p-6 text-center transition-all duration-300 ${
                  formData.pace === 'Medium' 
                    ? 'ring-4 ring-blue-400 bg-blue-50' 
                    : 'hover:shadow-lg'
                }`}
                onClick={() => handleFormUpdate('pace', 'Medium')}
              >
                <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Timer className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-xl font-bold text-gray-800 mb-2">⚡ Medium</h4>
                <p className="text-sm text-gray-600 mb-4">Balanced mix of activity and rest</p>
                <ul className="text-xs text-gray-500 space-y-1 text-left">
                  <li>• 4-5 activities per day</li>
                  <li>• Moderate free time</li>
                  <li>• Comfortable pace</li>
                  <li>• Best of both worlds</li>
                </ul>
                {formData.pace === 'Medium' && (
                  <CheckCircle className="w-6 h-6 text-blue-600 mx-auto mt-4" />
                )}
              </div>

              <div
                className={`wanderlust-card cursor-pointer p-6 text-center transition-all duration-300 ${
                  formData.pace === 'Fast' 
                    ? 'ring-4 ring-red-400 bg-red-50' 
                    : 'hover:shadow-lg'
                }`}
                onClick={() => handleFormUpdate('pace', 'Fast')}
              >
                <div className="w-16 h-16 bg-gradient-to-r from-red-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <h4 className="text-xl font-bold text-gray-800 mb-2">🚀 Fast</h4>
                <p className="text-sm text-gray-600 mb-4">Pack in as much as possible</p>
                <ul className="text-xs text-gray-500 space-y-1 text-left">
                  <li>• 6-8 activities per day</li>
                  <li>• Action-packed schedule</li>
                  <li>• Energetic pace</li>
                  <li>• See and do everything</li>
                </ul>
                {formData.pace === 'Fast' && (
                  <CheckCircle className="w-6 h-6 text-red-600 mx-auto mt-4" />
                )}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <Header />
      {/* Trip Loading Dialog */}
      <TripLoadingCard
        isVisible={tripLoadingDialog}
        title={`Creating Your ${formData.NoofDays || ''}-Day Dream Trip`}
        subtitle={`Our AI is crafting a perfect ${formData.NoofDays || ''}-day ${formData.pace?.toLowerCase() || 'balanced'}-paced adventure in ${formData.location || 'your destination'} for ${formData.traveler || 'your group'} with a ${formData.Budget || ''} budget.`}
      />

      <div className="min-h-screen trip-wizard flex items-center justify-center p-4">
        <div className="max-w-4xl w-full">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              {WIZARD_STEPS.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    index <= currentStep 
                      ? 'bg-blue-600 border-blue-600 text-white' 
                      : 'border-gray-300 text-gray-400'
                  }`}>
                    {index < currentStep ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>
                  {index < WIZARD_STEPS.length - 1 && (
                    <div className={`w-16 h-1 mx-2 rounded transition-all duration-300 ${
                      index < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>
            <div className="text-center">
              <h2 className="text-3xl font-bold text-gray-800 mb-2">
                {currentStepConfig.title}
              </h2>
              <p className="text-gray-600">{currentStepConfig.subtitle}</p>
            </div>
          </div>

          {/* Step Content */}
          <div className="wizard-step mb-8">
            <div className="p-8">
              {renderStepContent()}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-between">
            <button
              onClick={handlePrevious}
              disabled={isFirstStep}
              className="border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 px-6 py-3 rounded-lg font-semibold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Previous
            </button>

            <button
              onClick={handleNext}
              disabled={!isStepValid() || loading}
              className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  {isLastStep ? 'Create Trip' : 'Continue'}
                  {!isLastStep && <ArrowRight className="w-4 h-4 ml-2" />}
                  {isLastStep && <Sparkles className="w-4 h-4 ml-2" />}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default TripCreationWizard;