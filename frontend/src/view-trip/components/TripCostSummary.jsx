import React, { useMemo } from "react";
import { DollarSign, Hotel, MapPin, Info, Calculator } from "lucide-react";

function TripCostSummary({ trip }) {
  // Price parsing utility function
  const parsePrice = (priceString) => {
    if (!priceString) return 0;
    
    // Extract numeric value from strings like "$150", "₹5000", "€200 per night", "Free", etc.
    const numericMatch = priceString.toString().match(/[\d,]+\.?\d*/);
    if (!numericMatch) return 0;
    
    const cleanedNumber = numericMatch[0].replace(/,/g, '');
    return parseFloat(cleanedNumber) || 0;
  };

  // Calculate costs with memoization for performance
  const costCalculations = useMemo(() => {
    if (!trip?.Tripdata) {
      return { hotelCost: 0, activityCost: 0, total: 0, currency: 'USD' };
    }

    const { hotelOptions = [], itinerary = [] } = trip.Tripdata;
    const { NoofDays = 1, traveler = 'Solo' } = trip.userSelection || {};
    
    // Determine number of people based on traveler type
    const getNumberOfPeople = (travelerType) => {
      switch(travelerType?.toLowerCase()) {
        case 'solo': return 1;
        case 'couple': return 2;
        case 'family': return 4; // Average family size
        case 'friends': return 4; // Average friend group
        default: return 2;
      }
    };
    
    const numPeople = getNumberOfPeople(traveler);
    const numDays = parseInt(NoofDays) || 1;

    // Calculate hotel costs (using the first/cheapest hotel option)
    let hotelCost = 0;
    if (hotelOptions.length > 0) {
      const selectedHotel = hotelOptions[0]; // Use first hotel option
      const pricePerNight = parsePrice(selectedHotel.price);
      hotelCost = pricePerNight * numDays;
    }

    // Calculate activity costs
    let activityCost = 0;
    itinerary.forEach(day => {
      if (day.plan && Array.isArray(day.plan)) {
        day.plan.forEach(activity => {
          const ticketPrice = parsePrice(activity.ticketPricing);
          
          // Determine if price is per person or total
          const priceText = (activity.ticketPricing || '').toLowerCase();
          const isPerPerson = priceText.includes('per person') || 
                             priceText.includes('each') || 
                             priceText.includes('individual') ||
                             !priceText.includes('group') && ticketPrice > 0;
          
          if (isPerPerson) {
            activityCost += ticketPrice * numPeople;
          } else {
            activityCost += ticketPrice;
          }
        });
      }
    });

    // Detect currency from hotel prices or activity prices
    const detectCurrency = () => {
      const hotelPrice = hotelOptions[0]?.price || '';
      const activityPrice = itinerary[0]?.plan?.[0]?.ticketPricing || '';
      
      if (hotelPrice.includes('₹') || activityPrice.includes('₹')) return '₹';
      if (hotelPrice.includes('€') || activityPrice.includes('€')) return '€';
      if (hotelPrice.includes('£') || activityPrice.includes('£')) return '£';
      if (hotelPrice.includes('¥') || activityPrice.includes('¥')) return '¥';
      return '$'; // Default to USD
    };

    const currency = detectCurrency();
    const total = hotelCost + activityCost;

    return {
      hotelCost,
      activityCost,
      total,
      currency,
      numDays,
      numPeople,
      avgCostPerDay: total / numDays,
      avgCostPerPerson: total / numPeople
    };
  }, [trip]);

  const formatCurrency = (amount, currency = '$') => {
    return `${currency}${Math.round(amount).toLocaleString()}`;
  };

  if (!trip?.Tripdata) {
    return (
      <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border border-orange-200">
        <div className="flex items-center gap-3 mb-4">
          <Calculator className="h-6 w-6 text-orange-600" />
          <h3 className="text-xl font-bold text-gray-800">Trip Cost Summary</h3>
        </div>
        <p className="text-gray-600">Cost information will be available once your trip is generated.</p>
      </div>
    );
  }

  const { 
    hotelCost, 
    activityCost, 
    total, 
    currency, 
    numDays, 
    numPeople,
    avgCostPerDay,
    avgCostPerPerson 
  } = costCalculations;

  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200 shadow-lg">
      <div className="flex items-center gap-3 mb-6">
        <Calculator className="h-6 w-6 text-blue-600" />
        <h3 className="text-2xl font-bold text-gray-800">Estimated Trip Cost</h3>
      </div>

      {/* Cost Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* Hotel Costs */}
        <div className="bg-white/70 rounded-lg p-4 border border-white/50">
          <div className="flex items-center gap-3 mb-2">
            <Hotel className="h-5 w-5 text-purple-600" />
            <h4 className="font-semibold text-gray-700">Accommodation</h4>
          </div>
          <div className="text-2xl font-bold text-purple-700">
            {formatCurrency(hotelCost, currency)}
          </div>
          <p className="text-sm text-gray-600">
            {numDays} nights • Based on selected hotel option
          </p>
        </div>

        {/* Activity Costs */}
        <div className="bg-white/70 rounded-lg p-4 border border-white/50">
          <div className="flex items-center gap-3 mb-2">
            <MapPin className="h-5 w-5 text-green-600" />
            <h4 className="font-semibold text-gray-700">Activities & Attractions</h4>
          </div>
          <div className="text-2xl font-bold text-green-700">
            {formatCurrency(activityCost, currency)}
          </div>
          <p className="text-sm text-gray-600">
            Tickets and experiences • {numPeople} {numPeople === 1 ? 'person' : 'people'}
          </p>
        </div>
      </div>

      {/* Total Cost */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 text-white mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-lg font-medium opacity-90">Total Estimated Cost</h4>
            <div className="text-4xl font-bold">
              {formatCurrency(total, currency)}
            </div>
          </div>
          <DollarSign className="h-12 w-12 opacity-70" />
        </div>
        
        <div className="mt-4 grid grid-cols-2 gap-4 text-sm opacity-90">
          <div>
            <span className="block font-medium">Per Day</span>
            <span className="text-xl font-semibold">
              {formatCurrency(avgCostPerDay, currency)}
            </span>
          </div>
          <div>
            <span className="block font-medium">Per Person</span>
            <span className="text-xl font-semibold">
              {formatCurrency(avgCostPerPerson, currency)}
            </span>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-yellow-800">
            <p className="font-medium mb-1">Cost Estimate Disclaimer</p>
            <p>
              This estimate includes accommodation and attraction costs only. 
              Not included: flights, meals, transportation, shopping, tips, and personal expenses. 
              Actual costs may vary based on season, availability, and personal choices.
            </p>
          </div>
        </div>
      </div>

      {/* Cost Breakdown Details */}
      {total > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <h5 className="font-medium text-gray-700 mb-2">Cost Distribution</h5>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Hotels ({Math.round((hotelCost/total)*100)}%)</span>
              <span className="font-medium">{formatCurrency(hotelCost, currency)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Activities ({Math.round((activityCost/total)*100)}%)</span>
              <span className="font-medium">{formatCurrency(activityCost, currency)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TripCostSummary;