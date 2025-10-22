import React, { useMemo } from "react";
import { DollarSign, Users, Calendar, MapPin, Info, TrendingUp, Hotel, Utensils, Car, ShoppingBag, Globe } from "lucide-react";
import { calculateTripCost, formatLocalCurrency } from "../services/PricingService";

function TripCostSummary({ trip }) {
  // Cost estimation logic using real location-based pricing
  const costEstimation = useMemo(() => {
    if (!trip?.userSelection) {
      return null;
    }

    const { Budget, traveler, NoofDays, location } = trip.userSelection;
    
    // Use real location-based pricing service
    return calculateTripCost(location, Budget, traveler, NoofDays);
  }, [trip]);

  // Format currency using location-specific formatting
  const formatCurrency = (amount) => {
    if (costEstimation?.currency && costEstimation?.symbol) {
      return formatLocalCurrency(amount, costEstimation.currency, costEstimation.symbol);
    }
    // Fallback formatting
    return `$${Math.round(amount).toLocaleString()}`;
  };

  const getBudgetColor = (budget) => {
    switch (budget) {
      case 'Economy': return 'from-green-500 to-emerald-600';
      case 'Moderate': return 'from-blue-500 to-indigo-600';
      case 'Luxury': return 'from-purple-500 to-pink-600';
      default: return 'from-gray-500 to-slate-600';
    }
  };

  const getTravelerEmoji = (traveler) => {
    switch (traveler) {
      case 'Solo': return '🧳';
      case 'Couple': return '💕';
      case 'Family': return '👨‍👩‍👧‍👦';
      case 'Friends': return '👥';
      default: return '🧳';
    }
  };

  if (!costEstimation) {
    return (
      <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <DollarSign className="h-6 w-6 text-gray-400" />
          <h3 className="text-xl font-bold text-gray-800">Trip Cost Summary</h3>
        </div>
        <p className="text-gray-600">Cost estimation will be available once your trip details are provided.</p>
      </div>
    );
  }

  const { breakdown, total, perPerson, perDay, groupSize, days, budget, traveler } = costEstimation;

  return (
    <div className="space-y-6">
      {/* Header with Trip Overview */}
      <div className={`bg-gradient-to-r ${getBudgetColor(budget)} rounded-xl p-6 text-white`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl">{getTravelerEmoji(traveler)}</span>
              <div>
                <h2 className="text-2xl font-bold">Trip Cost Estimation</h2>
                <p className="opacity-90">{budget} Budget • {traveler} • {days} Days</p>
                {costEstimation?.country && (
                  <div className="flex items-center gap-2 mt-2">
                    <Globe className="w-4 h-4 opacity-75" />
                    <span className="text-sm opacity-75">
                      Pricing for {costEstimation.country} ({costEstimation.currency})
                      {!costEstimation.detected && ' - Using default rates'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold">{formatCurrency(total)}</div>
            <p className="opacity-90">Total Estimated Cost</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3">
            <Users className="h-8 w-8 text-blue-600" />
            <div>
              <p className="text-2xl font-bold text-gray-800">{formatCurrency(perPerson)}</p>
              <p className="text-sm text-gray-600">Per Person</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3">
            <Calendar className="h-8 w-8 text-green-600" />
            <div>
              <p className="text-2xl font-bold text-gray-800">{formatCurrency(perDay)}</p>
              <p className="text-sm text-gray-600">Per Day</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3">
            <TrendingUp className="h-8 w-8 text-purple-600" />
            <div>
              <p className="text-2xl font-bold text-gray-800">{groupSize}</p>
              <p className="text-sm text-gray-600">{groupSize === 1 ? 'Traveler' : 'Travelers'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Cost Breakdown */}
      <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Cost Breakdown
        </h3>

        <div className="space-y-4">
          {/* Accommodation */}
          <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-100">
            <div className="flex items-center gap-3">
              <Hotel className="h-6 w-6 text-blue-600" />
              <div>
                <p className="font-semibold text-gray-800">Accommodation</p>
                <p className="text-sm text-gray-600">
                  Hotels, resorts, or lodging ({traveler === 'Solo' ? '1 room' : `${Math.ceil(groupSize / 2)} rooms`})
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-blue-700">{formatCurrency(breakdown.accommodation)}</p>
              <p className="text-sm text-gray-600">{Math.round((breakdown.accommodation / total) * 100)}% of total</p>
            </div>
          </div>

          {/* Food */}
          <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg border border-orange-100">
            <div className="flex items-center gap-3">
              <Utensils className="h-6 w-6 text-orange-600" />
              <div>
                <p className="font-semibold text-gray-800">Food & Dining</p>
                <p className="text-sm text-gray-600">Meals, restaurants, and local cuisine</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-orange-700">{formatCurrency(breakdown.food)}</p>
              <p className="text-sm text-gray-600">{Math.round((breakdown.food / total) * 100)}% of total</p>
            </div>
          </div>

          {/* Activities */}
          <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-100">
            <div className="flex items-center gap-3">
              <MapPin className="h-6 w-6 text-green-600" />
              <div>
                <p className="font-semibold text-gray-800">Activities & Attractions</p>
                <p className="text-sm text-gray-600">Tours, tickets, and experiences</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-green-700">{formatCurrency(breakdown.activities)}</p>
              <p className="text-sm text-gray-600">{Math.round((breakdown.activities / total) * 100)}% of total</p>
            </div>
          </div>

          {/* Transport */}
          <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-lg border border-indigo-100">
            <div className="flex items-center gap-3">
              <Car className="h-6 w-6 text-indigo-600" />
              <div>
                <p className="font-semibold text-gray-800">Local Transport</p>
                <p className="text-sm text-gray-600">Taxis, public transport, car rentals</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-indigo-700">{formatCurrency(breakdown.transport)}</p>
              <p className="text-sm text-gray-600">{Math.round((breakdown.transport / total) * 100)}% of total</p>
            </div>
          </div>

          {/* Shopping */}
          <div className="flex items-center justify-between p-4 bg-pink-50 rounded-lg border border-pink-100">
            <div className="flex items-center gap-3">
              <ShoppingBag className="h-6 w-6 text-pink-600" />
              <div>
                <p className="font-semibold text-gray-800">Shopping & Souvenirs</p>
                <p className="text-sm text-gray-600">Gifts, souvenirs, and personal purchases</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-pink-700">{formatCurrency(breakdown.shopping)}</p>
              <p className="text-sm text-gray-600">{Math.round((breakdown.shopping / total) * 100)}% of total</p>
            </div>
          </div>
        </div>
      </div>

      {/* Budget Explanation */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-yellow-800">
            <p className="font-medium mb-2">How we calculate these estimates:</p>
            <ul className="space-y-1 text-xs">
              <li>• <strong>{budget} Budget:</strong> {budget === 'Economy' ? 'Budget-friendly options with authentic local experiences' : budget === 'Moderate' ? 'Mid-range accommodations and popular attractions' : 'Premium accommodations and exclusive experiences'}</li>
              <li>• <strong>{traveler} Travel:</strong> Costs adjusted for {groupSize} {groupSize === 1 ? 'person' : 'people'} over {days} days</li>
              <li>• <strong>Not included:</strong> International flights, travel insurance, visas, and personal expenses beyond the categories shown</li>
              <li>• <strong>Note:</strong> Actual costs may vary based on season, location, and personal choices</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TripCostSummary;