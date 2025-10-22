import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { Coins, Clock, Plus, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';
import { SessionManager } from '../utils/sessionManager';
import { useCredits } from '../hooks/useCredits';
import { promoCodeStore } from '../utils/promoCodeStore';
import { UserApi } from '../services/GlobalApi';

const CreditManager = ({ trigger, onCreditUpdate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);

  const profile = SessionManager.getCurrentUser();
  const { credits, loading, incrementCredits } = useCredits();
  
  // Mock data for demo purposes
  const totalUsed = 0;
  const creditHistory = [];

  const handlePromoRedeem = async () => {
    if (!promoCode.trim()) {
      toast.error('Please enter a promo code');
      return;
    }

    setRedeeming(true);
    try {
      console.log('Redeeming promo code via backend API...');
      
      // First validate the promo code exists and is active
      const isValid = await promoCodeStore.isValidPromoCode(promoCode.toUpperCase());
      
      if (!isValid) {
        toast.error('Invalid or inactive promo code!');
        return;
      }

      // Get current user email from session
      if (!profile?.email) {
        toast.error('Please log in to redeem promo codes');
        return;
      }

      // Redeem promo code via backend API
      const response = await UserApi.redeemPromoCode(profile.email, promoCode.toUpperCase());
      
      const creditsAdded = response.data.creditsAdded || 0;
      const newTotalCredits = response.data.newCredits || (credits + creditsAdded);
      
      // Update credits in the hook
      incrementCredits(creditsAdded);
      
      console.log('Promo code redeemed successfully:', response.data);
      toast.success(`🎉 Success! ${creditsAdded} credits added via backend! Total: ${newTotalCredits}`);
      setPromoCode('');
      
      // Notify parent component of credit update
      if (onCreditUpdate) {
        onCreditUpdate(newTotalCredits);
      }
    } catch (error) {
      console.error('Error redeeming promo code:', error);
      
      if (error.response?.status === 400) {
        toast.error(error.response.data.message || 'Invalid promo code or already used');
      } else if (error.response?.status === 404) {
        toast.error('Promo code not found');
      } else {
        // Fallback to demo mode for development
        console.log('Falling back to demo promo code system...');
        const availableCodes = await promoCodeStore.getAllPromoCodes();
        const demoPromo = availableCodes.find(pc => pc.code.toUpperCase() === promoCode.toUpperCase());
        
        if (demoPromo) {
          const creditsToAdd = demoPromo.credits;
          incrementCredits(creditsToAdd);
          toast.success(`Demo mode: ${creditsToAdd} credits added for code "${promoCode.toUpperCase()}"`);
          setPromoCode('');
          
          if (onCreditUpdate) {
            onCreditUpdate(credits + creditsToAdd);
          }
        } else {
          toast.error('Failed to redeem promo code via backend');
        }
      }
    } finally {
      setRedeeming(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getActionIcon = (action) => {
    switch (action) {
      case 'used':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'added':
      case 'promo_redeemed':
      case 'admin_adjustment':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      default:
        return <Clock className="w-4 h-4 text-slate-500" />;
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'used':
        return 'text-red-600';
      case 'added':
      case 'promo_redeemed':
      case 'admin_adjustment':
        return 'text-green-600';
      default:
        return 'text-slate-600';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm" className="gap-2">
            <Coins className="w-4 h-4" />
            Manage Credits
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Coins className="w-5 h-5" />
            Credit Manager
          </DialogTitle>
          <DialogDescription>
            View your credit balance, history, and manage your account.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Credit Balance */}
          <div className="bg-slate-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600">Available Credits</p>
                <p className="text-2xl font-bold text-slate-800">
                  {loading ? '...' : credits}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-600">Total Used</p>
                <p className="text-lg font-semibold text-slate-700">
                  {loading ? '...' : totalUsed}
                </p>
              </div>
            </div>
          </div>

          {/* Promo Code Section */}
          <div className="space-y-3">
            <h4 className="font-medium text-slate-800">Redeem Promo Code</h4>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter promo code"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                className="flex-1 px-3 py-2 border border-slate-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-slate-500"
                disabled={redeeming}
              />
              <Button 
                onClick={handlePromoRedeem}
                disabled={redeeming || !promoCode.trim()}
                size="sm"
              >
                {redeeming ? 'Redeeming...' : 'Redeem'}
              </Button>
            </div>
          </div>

          {/* Credit History */}
          <div className="space-y-3">
            <h4 className="font-medium text-slate-800">Recent Activity</h4>
            {loading ? (
              <div className="text-center py-4">
                <div className="animate-spin w-6 h-6 border-2 border-slate-300 border-t-slate-600 rounded-full mx-auto"></div>
                <p className="text-sm text-slate-600 mt-2">Loading history...</p>
              </div>
            ) : creditHistory.length > 0 ? (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {creditHistory.map((transaction, index) => (
                  <div key={index} className="flex items-center gap-3 p-2 border border-slate-200 rounded-md">
                    {getActionIcon(transaction.action)}
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800">
                        {transaction.description}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatDate(transaction.timestamp)}
                      </p>
                    </div>
                    <span className={`text-sm font-semibold ${getActionColor(transaction.action)}`}>
                      {transaction.amount > 0 ? '+' : ''}{transaction.amount}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-600 text-center py-4">
                No credit activity yet
              </p>
            )}
          </div>

          {/* Get More Credits */}
          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">Need More Credits?</h4>
            <p className="text-sm text-blue-700 mb-3">
              Get additional credits to generate more amazing trips!
            </p>
            <Button 
              className="w-full bg-blue-600 hover:bg-blue-700"
              onClick={() => toast.info('Credit purchase feature coming soon!')}
            >
              <Plus className="w-4 h-4 mr-2" />
              Purchase Credits
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreditManager;