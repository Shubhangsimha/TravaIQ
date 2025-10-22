import React, { useEffect, useState } from "react";
import LocationSearch from "../components/ui/Location-search";
import { Input } from "../components/ui/input";
import { SetBudgetOptions } from "../constants/options";
import { SelectTravelList } from "../constants/options";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import { getTravelPlan } from "../services/Aimodel";
import { GoogleLogin } from "@react-oauth/google";
import { useGoogleLogin } from "@react-oauth/google";
import { User, Heart, Users, UserCheck, DollarSign, TrendingUp, Crown, MapPin, Calendar, Loader2, Coins, AlertTriangle, Plus } from "lucide-react";
import logger from "../utils/logger";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { FcGoogle } from "react-icons/fc";
import { SessionManager } from "../utils/sessionManager";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Header from "../components/ui/Header";
import { TripApi } from "../services/GlobalApi";
import { TripLoadingCard, LoadingSpinner } from "../components/ui/Loading";
import { useCredits } from "../hooks/useCredits";
import CreditManager from "../components/CreditManager";
// Icon mapping for professional UI
const getIcon = (iconName) => {
  const iconMap = {
    User: User,
    Heart: Heart,
    Users: Users,
    UserCheck: UserCheck,
    DollarSign: DollarSign,
    TrendingUp: TrendingUp,
    Crown: Crown
  };
  return iconMap[iconName] || User;
};

function Createtrip() {
  const componentId = `create-trip_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const [selectedPlace, setSelectedPlace] = useState("null");
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [jsonData, setJsonData] = useState();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [tripLoadingDialog, setTripLoadingDialog] = useState(false);
  const Navigate = useNavigate();
  
  const { credits: userCredits, loading: loadingCredits, decrementCredits, updateCredits } = useCredits();
  
  // Component initialization logging
  useEffect(() => {
    logger.componentLifecycle('CreateTrip', 'mounted', {
      componentId,
      timestamp: new Date().toISOString()
    });
    
    logger.userAction('visited_create_trip_page', {
      componentId,
      userAgent: navigator.userAgent,
      referrer: document.referrer
    });
    
    return () => {
      logger.componentLifecycle('CreateTrip', 'unmounted', {
        componentId,
        sessionDuration: Date.now() - parseInt(componentId.split('_')[1])
      });
    };
  }, []);


  const handlePlaceSelect = (name, value) => {
    const oldValue = formData[name];
    
    logger.userAction('form_field_changed', {
      componentId,
      field: name,
      oldValue: name === 'location' ? oldValue : oldValue,
      newValue: name === 'location' ? value?.formatted_address : value,
      timestamp: new Date().toISOString()
    });
    
    if (name == "location") {
      logger.debug('Location selected', {
        componentId,
        locationData: {
          formatted_address: value.formatted_address,
          place_id: value.place_id,
          name: value.name,
          types: value.types
        }
      });
      value = value.formatted_address;
    }
    
    const newFormData = {
      ...formData,
      [name]: value,
    };
    
    setFormData(newFormData);
    
    logger.stateChange('CreateTrip', formData, newFormData);
  };

  useEffect(() => {
    logger.debug('Form data updated', {
      componentId,
      formData,
      isComplete: !!formData.location && !!formData.NoofDays && !!formData.Budget && !!formData.traveler,
      completedFields: Object.keys(formData).filter(key => formData[key]),
      totalFields: ['location', 'NoofDays', 'Budget', 'traveler'].length
    });
  }, [formData]);

  const OnGenerateTrip = async () => {
    const tripGenerationId = `trip-gen_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const generationStart = Date.now();
    
    logger.userAction('trip_generation_started', {
      componentId,
      tripGenerationId,
      formData,
      timestamp: new Date().toISOString()
    });
    
    setTripLoadingDialog(true);
    setLoading(true);
    
    const days = Number(formData?.NoofDays || 0);
    
    // Input validation with detailed logging
    const validationErrors = [];
    if (days < 1) {
      validationErrors.push('days_too_few');
      toast("Trip duration must be at least 1 day.");
    } else if (days > 15) {
      validationErrors.push('days_too_many');
      toast("Trip duration cannot exceed 15 days for optimal planning.");
    }
    
    if (!formData.NoofDays) validationErrors.push('missing_days');
    if (!formData.location) validationErrors.push('missing_location');
    if (!formData.Budget) validationErrors.push('missing_budget');
    if (!formData.traveler) validationErrors.push('missing_traveler');
    
    if (validationErrors.length > 0) {
      logger.warn('Trip generation validation failed', {
        componentId,
        tripGenerationId,
        validationErrors,
        formData,
        duration: Date.now() - generationStart
      });
      
      if (!validationErrors.includes('days_too_few') && !validationErrors.includes('days_too_many')) {
        toast("Please fill all the details.");
      }
      
      setLoading(false);
      setTripLoadingDialog(false);
      return;
    }

    const user = SessionManager.getCurrentUser();
    if (!user) {
      logger.info('User authentication required for trip generation', {
        componentId,
        tripGenerationId,
        redirectedToLogin: true
      });
      
      setDialogOpen(true);
      setLoading(false);
      setTripLoadingDialog(false);
      return;
    }

    // Check if user has sufficient credits
    if (userCredits <= 0) {
      logger.warn('Insufficient credits for trip generation', {
        componentId,
        tripGenerationId,
        userCredits,
        userId: user?.email
      });
      
      toast.error('You need credits to generate trips. Please get more credits or use a promo code.');
      setLoading(false);
      setTripLoadingDialog(false);
      return;
    }
    
    logger.info('User authenticated for trip generation', {
      componentId,
      tripGenerationId,
      userId: user?.email,
      userName: user?.name
    });

    try {
      setLoading(true);
      setTripLoadingDialog(true);
      
      logger.info('Starting AI travel plan generation', {
        componentId,
        tripGenerationId,
        parameters: {
          location: formData.location,
          days: formData.NoofDays,
          budget: formData.Budget,
          traveler: formData.traveler
        }
      });
      
      const aiGenerationStart = Date.now();
      const Tripdetails = await getTravelPlan({
        location: formData.location || "",
        days: formData.NoofDays,
        budget: formData.Budget,
        traveler: formData.traveler,
      });
      const aiGenerationDuration = Date.now() - aiGenerationStart;
      
      setJsonData(Tripdetails);
      
      logger.info('AI travel plan generated successfully', {
        componentId,
        tripGenerationId,
        aiGenerationDuration,
        planStats: {
          totalDays: Tripdetails?.itinerary?.length || 0,
          totalHotels: Tripdetails?.hotelOptions?.length || 0,
          totalActivities: Tripdetails?.itinerary?.reduce((sum, day) => sum + (day.plan?.length || 0), 0) || 0
        }
      });
      
      const user = SessionManager.getCurrentUser();

      // Use the enhanced API service
      logger.info('Saving trip to database', {
        componentId,
        tripGenerationId,
        userId: user?.email
      });
      
      const dbSaveStart = Date.now();
      const res = await TripApi.createTrip({
        userSelection: formData,
        Tripdata: Tripdetails,
        email: user?.email,
      });
      const dbSaveDuration = Date.now() - dbSaveStart;
      
      const totalDuration = Date.now() - generationStart;
      
      logger.info('Trip creation completed successfully', {
        componentId,
        tripGenerationId,
        userId: user?.email,
        tripId: res.data._id,
        totalDuration,
        aiGenerationDuration,
        dbSaveDuration,
        breakdown: {
          aiGeneration: `${aiGenerationDuration}ms`,
          databaseSave: `${dbSaveDuration}ms`,
          total: `${totalDuration}ms`
        }
      });
      
    // Decrement credits after successful trip creation
    decrementCredits();
    
    toast.success(`Travel plan created successfully! ${userCredits - 1} credits remaining.`);
      Navigate("/view-trip/" + res.data._id);
    } catch (e) {
      const totalDuration = Date.now() - generationStart;
      
      logger.error('Trip generation failed', {
        componentId,
        tripGenerationId,
        userId: user?.email,
        totalDuration,
        formData,
        error: {
          message: e.message,
          name: e.name,
          stack: e.stack
        }
      });
      
      logger.userAction('trip_generation_failed', {
        componentId,
        tripGenerationId,
        errorType: e.name || 'Unknown',
        duration: totalDuration
      });
      
      toast.error("There was an error generating trip.");
    } finally {
      const cleanupStart = Date.now();
      setLoading(false);
      setTripLoadingDialog(false);
      
      logger.debug('Trip generation cleanup completed', {
        componentId,
        tripGenerationId,
        cleanupDuration: Date.now() - cleanupStart
      });
    }
  };

  const generateUser = async (access_token) => {
    const authStart = Date.now();
    const authId = `auth_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    logger.info('Starting user authentication', {
      componentId,
      authId,
      hasAccessToken: !!access_token
    });
    
    try {
      const userDetails = await axios.get(
        "https://openidconnect.googleapis.com/v1/userinfo",
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        }
      );
      
      const authDuration = Date.now() - authStart;
      
      logger.info('User authentication successful', {
        componentId,
        authId,
        duration: authDuration,
        userId: userDetails.data?.email,
        userName: userDetails.data?.name
      });
      
      SessionManager.setUser(userDetails.data);
    } catch (error) {
      const authDuration = Date.now() - authStart;
      
      logger.error('User authentication failed', {
        componentId,
        authId,
        duration: authDuration,
        error: {
          message: error.message,
          status: error.response?.status,
          statusText: error.response?.statusText
        }
      });
    }
  };

  const login = useGoogleLogin({
    onSuccess: (res) => {
      logger.userAction('google_login_success', {
        componentId,
        hasAccessToken: !!res.access_token,
        tokenType: res.token_type,
        expiresIn: res.expires_in,
        scope: res.scope
      });
      
      generateUser(res.access_token);
      setDialogOpen(false);
      toast.success("Signed in successfully");
    },
    onError: (error) => {
      logger.error('Google login failed', {
        componentId,
        error: {
          error: error.error,
          error_description: error.error_description,
          error_uri: error.error_uri
        }
      });
      
      logger.userAction('google_login_failed', {
        componentId,
        errorType: error.error || 'unknown'
      });
      
      toast.error("Sign-in failed");
      setDialogOpen(false);
    },
  });
  return (
    <>
      {/* Dialog */}

      <Header />
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>You need to Sign in to generate trip.</DialogTitle>
            <DialogDescription>
              Sign in securely using Google Authentication.
            </DialogDescription>
          </DialogHeader>
          <Button
            onClick={() => {
              login();
            }}
            className="mt-4 w-full"
          >
            <FcGoogle />
            Sign in with Google
          </Button>
        </DialogContent>
      </Dialog>

      {/* Enhanced Trip Loading */}
      <TripLoadingCard 
        isVisible={tripLoadingDialog}
        title={`Creating Your ${formData?.NoofDays || ''}-Day Travel Plan`}
        subtitle={`Our AI is analyzing your preferences and crafting a comprehensive ${formData?.NoofDays || ''}-day itinerary with accommodations, activities, and local experiences tailored for ${formData?.traveler || 'your group'}.`}
      />

      {/* Main Content */}
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100">
        {/* Credit Status Banner */}
        {SessionManager.getCurrentUser() && (
          <div className="bg-white border-b border-slate-200 py-4">
            <div className="max-w-4xl mx-auto px-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Coins className="w-5 h-5 text-slate-600" />
                    <span className="text-sm font-medium text-slate-700">
                      {loadingCredits ? 'Loading credits...' : `${userCredits} credits available`}
                    </span>
                  </div>
                  {userCredits <= 1 && userCredits >= 0 && (
                    <div className="flex items-center space-x-2 text-amber-600">
                      <AlertTriangle className="w-4 h-4" />
                      <span className="text-sm font-medium">
                        {userCredits === 0 ? 'No credits remaining' : 'Only 1 credit remaining'}
                      </span>
                    </div>
                  )}
                </div>
                <CreditManager 
                  trigger={
                    <Button variant="outline" size="sm" className="gap-2">
                      <Plus className="w-4 h-4" />
                      {userCredits === 0 ? 'Get Credits' : 'Manage Credits'}
                    </Button>
                  }
                  onCreditUpdate={updateCredits}
                />
              </div>
              {userCredits === 0 && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                    <p className="text-sm text-red-700 font-medium">
                      You need credits to generate trips. Get more credits or use a promo code to continue.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-light text-slate-800 mb-4">
              Plan Your Perfect Journey
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Provide your travel preferences and our AI will create a detailed itinerary 
              tailored specifically for your needs.
            </p>
          </div>

          <div className="space-y-8">
            {/* Destination Section */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
              <div className="flex items-center gap-3 mb-6">
                <MapPin className="h-6 w-6 text-slate-600" />
                <h2 className="text-2xl font-medium text-slate-800">
                  Where would you like to go?
                </h2>
              </div>
              <LocationSearch onPlaceSelect={handlePlaceSelect} />
            </div>

            {/* Duration Section */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
              <div className="flex items-center gap-3 mb-6">
                <Calendar className="h-6 w-6 text-slate-600" />
                <h2 className="text-2xl font-medium text-slate-800">
                  How many days will you be traveling?
                </h2>
              </div>
              <p className="text-slate-600 mb-4">Choose between 1-15 days for optimal planning</p>
              <Input
                onChange={(e) => handlePlaceSelect("NoofDays", e.target.value)}
                placeholder="Enter number of days (1-15)"
                type="number"
                min="1"
                max="15"
                className="text-lg p-4 border-slate-300 focus:border-slate-500 focus:ring-slate-500"
              />
            </div>
          </div>

          {/* Budget Section */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
            <h2 className="text-2xl font-medium text-slate-800 mb-6">Select your budget range</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SetBudgetOptions.map((item, index) => {
                const IconComponent = getIcon(item.icon);
                const isSelected = formData?.Budget === item.title;
                return (
                  <div
                    key={index}
                    className={`relative cursor-pointer p-6 rounded-xl border-2 transition-all duration-200 hover:shadow-md ${
                      isSelected
                        ? "border-slate-400 bg-slate-50 shadow-md" 
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                    onClick={() => handlePlaceSelect("Budget", item.title)}
                  >
                    <div className="flex flex-col items-center text-center space-y-3">
                      <IconComponent className={`h-8 w-8 ${isSelected ? 'text-slate-700' : 'text-slate-500'}`} />
                      <h3 className="font-semibold text-lg text-slate-800">{item.title}</h3>
                      <p className="text-slate-600 text-sm leading-relaxed">{item.desc}</p>
                      {isSelected && (
                        <div className="absolute top-3 right-3">
                          <div className="w-5 h-5 bg-slate-700 rounded-full flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Traveler Type Section */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
            <h2 className="text-2xl font-medium text-slate-800 mb-6">
              Who will be traveling?
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {SelectTravelList.map((item, index) => {
                const IconComponent = getIcon(item.icon);
                const isSelected = formData?.traveler === item.people;
                return (
                  <div
                    key={index}
                    className={`relative cursor-pointer p-6 rounded-xl border-2 transition-all duration-200 hover:shadow-md ${
                      isSelected
                        ? "border-slate-400 bg-slate-50 shadow-md" 
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                    onClick={() => handlePlaceSelect("traveler", item.people)}
                  >
                    <div className="flex flex-col items-center text-center space-y-3">
                      <IconComponent className={`h-8 w-8 ${isSelected ? 'text-slate-700' : 'text-slate-500'}`} />
                      <h3 className="font-semibold text-lg text-slate-800">{item.title}</h3>
                      <p className="text-slate-600 text-xs leading-relaxed">{item.desc}</p>
                      {isSelected && (
                        <div className="absolute top-3 right-3">
                          <div className="w-5 h-5 bg-slate-700 rounded-full flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Generate Button */}
          <div className="flex justify-center pt-8">
            <Button 
              onClick={OnGenerateTrip} 
              disabled={loading || userCredits === 0}
              className="bg-slate-800 hover:bg-slate-900 text-white px-16 py-4 rounded-xl font-medium text-lg shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center space-x-3">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Creating Your Itinerary...</span>
                </div>
              ) : (
                <span>Create Travel Plan</span>
              )}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default Createtrip;
