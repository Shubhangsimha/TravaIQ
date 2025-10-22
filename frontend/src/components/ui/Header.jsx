import React, { useState, useEffect } from "react";
import { Button } from "./button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useGoogleLogin } from "@react-oauth/google";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import axios from "axios";
import { toast } from "sonner";
import { FcGoogle } from "react-icons/fc";
import { Menu, MapPin, User, LogOut, Loader2, Coins, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { SessionManager } from "../../utils/sessionManager";
import { useCredits } from "../../hooks/useCredits";
import CreditManager from "../CreditManager";
import { API_BASE_URL } from "../../config";

function Header() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [googleApiReady, setGoogleApiReady] = useState(false);
  const Navigate = useNavigate()

  const profile = SessionManager.getCurrentUser();
  const { credits, loading: loadingCredits, updateCredits } = useCredits();

  // Check if user is admin (same logic as AdminDashboard)
  const isAdmin = () => {
    const adminEmails = [
      'shubhangsimha@gmail.com', // Replace with your actual admin email
      'admin@travaiq.com'
    ];
    return adminEmails.includes(profile?.email);
  };

  // Wait for Google API to be ready
  useEffect(() => {
    const checkGoogleApi = () => {
      if (window.google && window.google.accounts) {
        setGoogleApiReady(true);
        console.log('✅ Google OAuth API ready for use');
        return true;
      }
      return false;
    };

    // Check immediately
    if (checkGoogleApi()) return;

    // Poll every 100ms until ready (max 10 seconds)
    let attempts = 0;
    const maxAttempts = 100;
    const interval = setInterval(() => {
      attempts++;
      if (checkGoogleApi() || attempts >= maxAttempts) {
        clearInterval(interval);
        if (attempts >= maxAttempts) {
          console.error('❌ Google OAuth API failed to load after 10 seconds');
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, []);


  const generateUser = async (access_token) => {
    try {
      const userDetails = await axios.get(
        "https://openidconnect.googleapis.com/v1/userinfo",
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
          },
        }
      );
      
      // Store user in local session
      SessionManager.setUser(userDetails.data);
      
      // Create/update user in backend database
      try {
        await axios.put(`${API_BASE_URL}/user/${userDetails.data.email}`, {
          name: userDetails.data.name,
          picture: userDetails.data.picture,
          preferences: {}
        });
        console.log('✅ User created/updated in backend database');
      } catch (backendError) {
        console.error('⚠️ Failed to create user in backend:', backendError);
        // Continue anyway - user can still use the app with local session
        toast.warning('Connected to Google, but backend user creation failed. Some features may be limited.');
      }
      
      window.location.reload();
    } catch (error) {
      console.error("Error fetching user info:", error);
      toast.error("Failed to sign in with Google");
    }
  };

  const login = useGoogleLogin({
    onSuccess: (res) => {
      generateUser(res.access_token);
      setDialogOpen(false);
      toast.success("Signed in successfully");
    },
    onError: () => {
      toast.error("Sign-in failed");
      setDialogOpen(false);
    },
  });

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => Navigate("/")}
          >
            <MapPin className="h-8 w-8 text-slate-700 group-hover:text-slate-900 transition-colors" />
            <h1 className="font-semibold text-2xl text-slate-800 group-hover:text-slate-900 transition-colors">
              TravaIQ
            </h1>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <button
              onClick={() => Navigate("/create-trip")}
              className="text-slate-600 hover:text-slate-800 font-medium transition-colors duration-200"
            >
              Create Trip
            </button>

            {profile ? (
              <div className="flex items-center space-x-4">
                {/* Credit Display */}
                <CreditManager 
                  trigger={
                    <div className={`flex items-center space-x-2 px-3 py-1.5 rounded-full cursor-pointer transition-colors ${
                      credits <= 0 
                        ? 'bg-red-100 hover:bg-red-200 border border-red-300' 
                        : credits <= 2 
                        ? 'bg-yellow-100 hover:bg-yellow-200 border border-yellow-300'
                        : 'bg-slate-100 hover:bg-slate-200'
                    }`}>
                      <Coins className={`w-4 h-4 ${
                        credits <= 0 ? 'text-red-600' : credits <= 2 ? 'text-yellow-600' : 'text-slate-600'
                      }`} />
                      <span className={`text-sm font-medium ${
                        credits <= 0 ? 'text-red-700' : credits <= 2 ? 'text-yellow-700' : 'text-slate-700'
                      }`}>
                        {loadingCredits ? '...' : credits} credits
                        {credits <= 0 && ' (out of credits!)'}
                      </span>
                    </div>
                  }
                  onCreditUpdate={updateCredits}
                />
                
                <button
                  onClick={() => Navigate("/profile")}
                  className="text-slate-600 hover:text-slate-800 font-medium transition-colors duration-200"
                >
                  My Trips
                </button>
                
                {/* Admin Link - only show for admin users */}
                {isAdmin() && (
                  <button
                    onClick={() => Navigate("/admin")}
                    className="flex items-center space-x-1 text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200"
                  >
                    <Shield className="w-4 h-4" />
                    <span>Admin</span>
                  </button>
                )}

                <Popover>
                  <PopoverTrigger>
                    <div className="relative group">
                      <img
                        src={profile?.picture}
                        alt="profile"
                        className="w-9 h-9 rounded-full object-cover cursor-pointer border-2 border-slate-300 group-hover:border-slate-400 transition-all duration-200"
                      />
                    </div>
                  </PopoverTrigger>
                  <PopoverContent className="w-56 p-4">
                    <div className="space-y-4">
                      <div className="text-center">
                        <p className="font-medium text-slate-800">{profile?.name}</p>
                        <p className="text-sm text-slate-600">{profile?.email}</p>
                        <CreditManager 
                          trigger={
                            <div className="flex items-center justify-center space-x-1 mt-2 text-sm text-slate-600 cursor-pointer hover:text-slate-800 transition-colors">
                              <Coins className="w-4 h-4" />
                              <span>{loadingCredits ? 'Loading...' : `${credits} credits`}</span>
                            </div>
                          }
                          onCreditUpdate={updateCredits}
                        />
                      {/* Admin Link in Dropdown */}
                      {isAdmin() && (
                        <>
                          <hr className="border-slate-200" />
                          <Button
                            onClick={() => Navigate("/admin")}
                            variant="outline"
                            size="sm"
                            className="w-full text-blue-600 hover:text-blue-800 border-blue-300"
                          >
                            <Shield className="w-4 h-4 mr-2" />
                            Admin Dashboard
                          </Button>
                        </>
                      )}
                      </div>
                      <hr className="border-slate-200" />
                      <Button
                        onClick={() => {
                          SessionManager.logout();
                        }}
                        variant="outline"
                        size="sm"
                        className="w-full text-slate-600 hover:text-slate-800 border-slate-300"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign Out
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            ) : (
              <Button
                onClick={() => googleApiReady ? setDialogOpen(true) : null}
                disabled={!googleApiReady}
                className={`${googleApiReady 
                  ? 'bg-slate-800 hover:bg-slate-900 cursor-pointer' 
                  : 'bg-slate-400 cursor-not-allowed'
                } text-white px-6 py-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50`}
              >
                {googleApiReady ? (
                  'Sign In'
                ) : (
                  <div className="flex items-center space-x-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Loading</span>
                  </div>
                )}
              </Button>

            )}
          </nav>
          
          {/* Mobile menu button */}
          <div className="md:hidden">
            <Menu
              className="w-6 h-6 cursor-pointer text-slate-600 hover:text-slate-800"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            />
          </div>
        </div>
        
        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 py-4">
            <div className="space-y-3">
              <button
                onClick={() => {
                  Navigate("/create-trip");
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left px-3 py-2 text-slate-600 hover:text-slate-800 font-medium"
              >
                Create Trip
              </button>
              
              {profile ? (
                  <>
                  <div className="px-3 py-2 text-center">
                    <CreditManager 
                      trigger={
                        <div className={`flex items-center justify-center space-x-2 px-3 py-1.5 rounded-full inline-flex cursor-pointer transition-colors ${
                          credits <= 0 
                            ? 'bg-red-100 hover:bg-red-200 border border-red-300' 
                            : credits <= 2 
                            ? 'bg-yellow-100 hover:bg-yellow-200 border border-yellow-300'
                            : 'bg-slate-100 hover:bg-slate-200'
                        }`}>
                          <Coins className={`w-4 h-4 ${
                            credits <= 0 ? 'text-red-600' : credits <= 2 ? 'text-yellow-600' : 'text-slate-600'
                          }`} />
                          <span className={`text-sm font-medium ${
                            credits <= 0 ? 'text-red-700' : credits <= 2 ? 'text-yellow-700' : 'text-slate-700'
                          }`}>
                            {loadingCredits ? '...' : credits} credits
                            {credits <= 0 && ' (out of credits!)'}
                          </span>
                        </div>
                      }
                      onCreditUpdate={updateCredits}
cl                    />
                  </div>
                  <button
                    onClick={() => {
                      Navigate("/profile");
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full text-left px-3 py-2 text-slate-600 hover:text-slate-800 font-medium"
                  >
                    My Trips
                  </button>
                  {/* Admin Link for Mobile */}
                  {isAdmin() && (
                    <button
                      onClick={() => {
                        Navigate("/admin");
                        setMobileMenuOpen(false);
                      }}
                      className="block w-full text-left px-3 py-2 text-blue-600 hover:text-blue-700 font-medium flex items-center space-x-2"
                    >
                      <Shield className="w-4 h-4" />
                      <span>Admin Dashboard</span>
                    </button>
                  )}
                  <button
                    onClick={() => {
                      SessionManager.logout();
                    }}
                    className="block w-full text-left px-3 py-2 text-red-600 hover:text-red-700 font-medium"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    if (googleApiReady) {
                      setDialogOpen(true);
                      setMobileMenuOpen(false);
                    }
                  }}
                  disabled={!googleApiReady}
                  className={`block w-full text-left px-3 py-2 font-medium ${
                    googleApiReady 
                      ? 'text-slate-600 hover:text-slate-800 cursor-pointer'
                      : 'text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {googleApiReady ? 'Sign In' : 'Loading...'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      
      {/* Sign in Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-center">
            <DialogTitle className="text-2xl font-semibold text-slate-800">
              Welcome to TravaIQ
            </DialogTitle>
            <DialogDescription className="text-slate-600 mt-2">
              Sign in with Google to access your travel plans and create new itineraries.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6">
            <Button 
              className="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 shadow-sm" 
              onClick={login}
            >
              <FcGoogle className="mr-3 text-xl" /> 
              <span className="font-medium">Continue with Google</span>
            </Button>
          </div>
          <p className="text-xs text-slate-500 text-center mt-4">
            Your data is secure and private.
          </p>
        </DialogContent>
      </Dialog>
    </header>
  );
}

export default Header;
