// Real-world pricing data by country/region with local currencies
const LOCATION_PRICING_DATA = {
  // Asia
  'Japan': {
    currency: 'JPY',
    symbol: '¥',
    economy: { accommodation: 3500, food: 2000, activities: 3000, transport: 800, shopping: 1500 },
    moderate: { accommodation: 8000, food: 4500, activities: 6000, transport: 1500, shopping: 3000 },
    luxury: { accommodation: 25000, food: 12000, activities: 15000, transport: 4000, shopping: 8000 }
  },
  'Thailand': {
    currency: 'THB',
    symbol: '฿',
    economy: { accommodation: 800, food: 300, activities: 600, transport: 150, shopping: 400 },
    moderate: { accommodation: 2000, food: 800, activities: 1200, transport: 300, shopping: 800 },
    luxury: { accommodation: 6000, food: 2500, activities: 3500, transport: 800, shopping: 2000 }
  },
  'India': {
    currency: 'INR',
    symbol: '₹',
    economy: { accommodation: 1200, food: 400, activities: 800, transport: 200, shopping: 600 },
    moderate: { accommodation: 3500, food: 1200, activities: 2000, transport: 500, shopping: 1500 },
    luxury: { accommodation: 12000, food: 4000, activities: 6000, transport: 1500, shopping: 4000 }
  },
  'Singapore': {
    currency: 'SGD',
    symbol: 'S$',
    economy: { accommodation: 80, food: 25, activities: 40, transport: 15, shopping: 30 },
    moderate: { accommodation: 180, food: 60, activities: 80, transport: 25, shopping: 60 },
    luxury: { accommodation: 450, food: 150, activities: 200, transport: 60, shopping: 150 }
  },
  'China': {
    currency: 'CNY',
    symbol: '¥',
    economy: { accommodation: 200, food: 80, activities: 120, transport: 30, shopping: 100 },
    moderate: { accommodation: 400, food: 180, activities: 250, transport: 60, shopping: 200 },
    luxury: { accommodation: 1000, food: 450, activities: 600, transport: 150, shopping: 500 }
  },

  // Europe
  'United Kingdom': {
    currency: 'GBP',
    symbol: '£',
    economy: { accommodation: 60, food: 25, activities: 35, transport: 15, shopping: 25 },
    moderate: { accommodation: 120, food: 50, activities: 70, transport: 25, shopping: 50 },
    luxury: { accommodation: 300, food: 120, activities: 180, transport: 60, shopping: 120 }
  },
  'France': {
    currency: 'EUR',
    symbol: '€',
    economy: { accommodation: 70, food: 30, activities: 40, transport: 18, shopping: 30 },
    moderate: { accommodation: 140, food: 65, activities: 80, transport: 30, shopping: 60 },
    luxury: { accommodation: 350, food: 150, activities: 200, transport: 70, shopping: 140 }
  },
  'Germany': {
    currency: 'EUR',
    symbol: '€',
    economy: { accommodation: 65, food: 28, activities: 38, transport: 20, shopping: 28 },
    moderate: { accommodation: 130, food: 60, activities: 75, transport: 35, shopping: 55 },
    luxury: { accommodation: 320, food: 140, activities: 190, transport: 80, shopping: 130 }
  },
  'Italy': {
    currency: 'EUR',
    symbol: '€',
    economy: { accommodation: 60, food: 25, activities: 35, transport: 15, shopping: 25 },
    moderate: { accommodation: 120, food: 55, activities: 70, transport: 25, shopping: 50 },
    luxury: { accommodation: 280, food: 130, activities: 170, transport: 60, shopping: 120 }
  },
  'Spain': {
    currency: 'EUR',
    symbol: '€',
    economy: { accommodation: 55, food: 22, activities: 30, transport: 12, shopping: 22 },
    moderate: { accommodation: 110, food: 45, activities: 65, transport: 20, shopping: 45 },
    luxury: { accommodation: 250, food: 110, activities: 150, transport: 50, shopping: 100 }
  },
  'Netherlands': {
    currency: 'EUR',
    symbol: '€',
    economy: { accommodation: 75, food: 32, activities: 42, transport: 20, shopping: 32 },
    moderate: { accommodation: 150, food: 70, activities: 85, transport: 35, shopping: 65 },
    luxury: { accommodation: 380, food: 160, activities: 210, transport: 80, shopping: 150 }
  },
  'Switzerland': {
    currency: 'CHF',
    symbol: 'Fr',
    economy: { accommodation: 120, food: 50, activities: 60, transport: 25, shopping: 45 },
    moderate: { accommodation: 220, food: 100, activities: 120, transport: 45, shopping: 85 },
    luxury: { accommodation: 500, food: 200, activities: 280, transport: 100, shopping: 180 }
  },

  // North America
  'United States': {
    currency: 'USD',
    symbol: '$',
    economy: { accommodation: 80, food: 35, activities: 45, transport: 20, shopping: 35 },
    moderate: { accommodation: 150, food: 75, activities: 90, transport: 35, shopping: 70 },
    luxury: { accommodation: 350, food: 180, activities: 220, transport: 80, shopping: 160 }
  },
  'Canada': {
    currency: 'CAD',
    symbol: 'C$',
    economy: { accommodation: 90, food: 40, activities: 50, transport: 25, shopping: 40 },
    moderate: { accommodation: 160, food: 80, activities: 95, transport: 40, shopping: 75 },
    luxury: { accommodation: 380, food: 190, activities: 240, transport: 90, shopping: 170 }
  },

  // Australia & Oceania
  'Australia': {
    currency: 'AUD',
    symbol: 'A$',
    economy: { accommodation: 100, food: 45, activities: 55, transport: 25, shopping: 45 },
    moderate: { accommodation: 180, food: 90, activities: 110, transport: 45, shopping: 85 },
    luxury: { accommodation: 420, food: 200, activities: 260, transport: 100, shopping: 180 }
  },
  'New Zealand': {
    currency: 'NZD',
    symbol: 'NZ$',
    economy: { accommodation: 95, food: 42, activities: 52, transport: 22, shopping: 42 },
    moderate: { accommodation: 170, food: 85, activities: 105, transport: 40, shopping: 80 },
    luxury: { accommodation: 400, food: 190, activities: 250, transport: 95, shopping: 170 }
  },

  // South America
  'Brazil': {
    currency: 'BRL',
    symbol: 'R$',
    economy: { accommodation: 120, food: 40, activities: 60, transport: 20, shopping: 50 },
    moderate: { accommodation: 250, food: 90, activities: 130, transport: 40, shopping: 100 },
    luxury: { accommodation: 600, food: 220, activities: 320, transport: 100, shopping: 250 }
  },
  'Argentina': {
    currency: 'ARS',
    symbol: '$',
    economy: { accommodation: 3500, food: 1200, activities: 1800, transport: 600, shopping: 1500 },
    moderate: { accommodation: 7000, food: 2500, activities: 3500, transport: 1200, shopping: 3000 },
    luxury: { accommodation: 15000, food: 6000, activities: 8000, transport: 2800, shopping: 7000 }
  },

  // Africa
  'South Africa': {
    currency: 'ZAR',
    symbol: 'R',
    economy: { accommodation: 600, food: 200, activities: 300, transport: 100, shopping: 250 },
    moderate: { accommodation: 1200, food: 450, activities: 600, transport: 200, shopping: 500 },
    luxury: { accommodation: 2800, food: 1000, activities: 1400, transport: 500, shopping: 1100 }
  },

  // Middle East
  'United Arab Emirates': {
    currency: 'AED',
    symbol: 'د.إ',
    economy: { accommodation: 200, food: 80, activities: 120, transport: 30, shopping: 100 },
    moderate: { accommodation: 400, food: 180, activities: 250, transport: 60, shopping: 200 },
    luxury: { accommodation: 1000, food: 450, activities: 600, transport: 150, shopping: 500 }
  }
};

// Country detection patterns for location strings
const COUNTRY_PATTERNS = {
  'Japan': ['japan', 'tokyo', 'osaka', 'kyoto', 'hiroshima', 'nagoya', 'fukuoka'],
  'Thailand': ['thailand', 'bangkok', 'phuket', 'chiang mai', 'pattaya', 'krabi'],
  'India': ['india', 'delhi', 'mumbai', 'bangalore', 'chennai', 'kolkata', 'pune', 'hyderabad', 'goa'],
  'Singapore': ['singapore'],
  'China': ['china', 'beijing', 'shanghai', 'guangzhou', 'shenzhen', 'chengdu', 'xi\'an'],
  'United Kingdom': ['uk', 'england', 'london', 'manchester', 'birmingham', 'glasgow', 'edinburgh', 'liverpool', 'bristol'],
  'France': ['france', 'paris', 'marseille', 'lyon', 'toulouse', 'nice', 'nantes', 'strasbourg'],
  'Germany': ['germany', 'berlin', 'munich', 'hamburg', 'cologne', 'frankfurt', 'stuttgart', 'düsseldorf'],
  'Italy': ['italy', 'rome', 'milan', 'naples', 'turin', 'palermo', 'genoa', 'bologna', 'florence', 'venice'],
  'Spain': ['spain', 'madrid', 'barcelona', 'valencia', 'seville', 'bilbao', 'málaga'],
  'Netherlands': ['netherlands', 'amsterdam', 'rotterdam', 'hague', 'utrecht', 'eindhoven'],
  'Switzerland': ['switzerland', 'zurich', 'geneva', 'basel', 'bern', 'lausanne'],
  'United States': ['usa', 'america', 'new york', 'los angeles', 'chicago', 'houston', 'phoenix', 'philadelphia', 'san antonio', 'san diego', 'dallas', 'san jose', 'austin', 'jacksonville', 'san francisco', 'columbus', 'fort worth', 'indianapolis', 'charlotte', 'seattle', 'denver', 'boston', 'el paso', 'detroit', 'nashville', 'portland', 'oklahoma city', 'las vegas', 'memphis', 'louisville', 'baltimore', 'milwaukee', 'albuquerque', 'tucson', 'fresno', 'sacramento', 'mesa', 'kansas city', 'atlanta', 'long beach', 'colorado springs', 'raleigh', 'miami', 'virginia beach', 'omaha', 'oakland', 'minneapolis', 'tulsa', 'arlington', 'tampa', 'new orleans', 'wichita', 'cleveland', 'bakersfield', 'aurora', 'anaheim', 'honolulu', 'santa ana', 'corpus christi', 'riverside', 'lexington', 'stockton', 'toledo', 'st. paul', 'newark', 'greensboro', 'plano', 'henderson', 'lincoln', 'buffalo', 'jersey city', 'chula vista', 'fort wayne', 'orlando', 'st. petersburg', 'chandler', 'laredo', 'norfolk', 'durham', 'madison', 'lubbock', 'irvine', 'winston-salem', 'glendale', 'garland', 'hialeah', 'reno', 'chesapeake', 'gilbert', 'baton rouge', 'irving', 'scottsdale', 'north las vegas', 'fremont', 'boise', 'richmond', 'san bernardino', 'birmingham', 'spokane', 'rochester', 'des moines', 'modesto', 'fayetteville', 'tacoma', 'oxnard', 'fontana', 'columbus', 'montgomery', 'moreno valley', 'shreveport', 'aurora', 'yonkers', 'akron', 'huntington beach', 'little rock', 'augusta', 'amarillo', 'glendale', 'mobile', 'grand rapids', 'salt lake city', 'tallahassee', 'huntsville', 'grand prairie', 'knoxville', 'worcester', 'newport news', 'brownsville', 'overland park', 'santa clarita', 'providence', 'garden grove', 'chattanooga', 'oceanside', 'jackson', 'fort lauderdale', 'santa rosa', 'rancho cucamonga', 'port st. lucie', 'tempe', 'ontario', 'vancouver', 'cape coral', 'sioux falls', 'springfield', 'peoria', 'pembroke pines', 'elk grove', 'salem', 'lancaster', 'corona', 'eugene', 'palmdale', 'salinas', 'springfield', 'pasadena', 'fort collins', 'hayward', 'pomona', 'cary', 'rockford', 'alexandria', 'escondido', 'mckinney', 'kansas city', 'joliet', 'sunnyvale', 'torrance', 'bridgeport', 'lakewood', 'hollywood', 'paterson', 'naperville', 'syracuse', 'mesquite', 'dayton', 'savannah', 'clarksville', 'orange', 'pasadena', 'fullerton', 'killeen', 'frisco', 'hampton', 'mcallen', 'warren', 'bellevue', 'west valley city', 'columbia', 'olathe', 'sterling heights', 'new haven', 'miramar', 'waco', 'thousand oaks', 'cedar rapids', 'charleston', 'visalia', 'topeka', 'elizabeth', 'gainesville', 'thornton', 'roseville', 'carrollton', 'coral springs', 'stamford', 'simi valley', 'concord', 'hartford', 'kent', 'lafayette', 'midland', 'surprise', 'denton', 'victorville', 'evansville', 'santa clara', 'abilene', 'athens', 'vallejo', 'allentown', 'norman', 'beaumont', 'independence', 'murfreesboro', 'ann arbor', 'fargo', 'wilmington', 'provo', 'lowell', 'arvada', 'pueblo', 'richmond', 'fairfield', 'waterbury'],
  'Canada': ['canada', 'toronto', 'montreal', 'vancouver', 'ottawa', 'calgary', 'edmonton', 'quebec city', 'winnipeg', 'hamilton'],
  'Australia': ['australia', 'sydney', 'melbourne', 'brisbane', 'perth', 'adelaide', 'gold coast', 'newcastle', 'canberra'],
  'New Zealand': ['new zealand', 'auckland', 'wellington', 'christchurch', 'hamilton', 'dunedin'],
  'Brazil': ['brazil', 'são paulo', 'rio de janeiro', 'brasília', 'salvador', 'fortaleza', 'belo horizonte', 'manaus', 'curitiba'],
  'Argentina': ['argentina', 'buenos aires', 'córdoba', 'rosario', 'mendoza', 'tucumán', 'la plata', 'mar del plata'],
  'South Africa': ['south africa', 'cape town', 'johannesburg', 'durban', 'pretoria', 'port elizabeth', 'bloemfontein'],
  'United Arab Emirates': ['uae', 'dubai', 'abu dhabi', 'sharjah', 'ajman', 'ras al khaimah', 'fujairah']
};

/**
 * Detect country from location string
 */
export const detectCountry = (location) => {
  if (!location || typeof location !== 'string') {
    return 'United States'; // Default fallback
  }

  const locationLower = location.toLowerCase();
  
  // Direct country detection
  for (const [country, patterns] of Object.entries(COUNTRY_PATTERNS)) {
    for (const pattern of patterns) {
      if (locationLower.includes(pattern.toLowerCase())) {
        return country;
      }
    }
  }
  
  // Fallback to United States if no match found
  return 'United States';
};

/**
 * Get pricing data for a location and budget category
 */
export const getLocationPricing = (location, budget = 'moderate') => {
  const country = detectCountry(location);
  const countryData = LOCATION_PRICING_DATA[country];
  
  if (!countryData) {
    // Fallback to US pricing if country not found
    return {
      country: 'United States',
      currency: 'USD',
      symbol: '$',
      pricing: LOCATION_PRICING_DATA['United States'][budget.toLowerCase()] || LOCATION_PRICING_DATA['United States']['moderate'],
      detected: false
    };
  }
  
  const budgetKey = budget.toLowerCase();
  const pricing = countryData[budgetKey] || countryData['moderate'];
  
  return {
    country,
    currency: countryData.currency,
    symbol: countryData.symbol,
    pricing,
    detected: true
  };
};

/**
 * Calculate total trip cost based on location, budget, travelers, and duration
 */
export const calculateTripCost = (location, budget, traveler, days) => {
  const locationData = getLocationPricing(location, budget);
  const { pricing, currency, symbol } = locationData;
  
  // Group sizes
  const groupSizes = {
    'Solo': 1,
    'Couple': 2,
    'Family': 4,
    'Friends': 4
  };
  
  const groupSize = groupSizes[traveler] || 2;
  const numDays = parseInt(days) || 1;
  
  // Calculate costs (pricing is already per person per day)
  const accommodationCost = pricing.accommodation * numDays * (traveler === 'Solo' ? 1 : Math.ceil(groupSize / 2)); // Rooms needed
  const foodCost = pricing.food * numDays * groupSize;
  const activitiesCost = pricing.activities * numDays * groupSize;
  const transportCost = pricing.transport * numDays * groupSize;
  const shoppingCost = pricing.shopping * numDays * groupSize;
  
  const totalCost = accommodationCost + foodCost + activitiesCost + transportCost + shoppingCost;
  
  return {
    ...locationData,
    breakdown: {
      accommodation: accommodationCost,
      food: foodCost,
      activities: activitiesCost,
      transport: transportCost,
      shopping: shoppingCost
    },
    total: totalCost,
    perPerson: totalCost / groupSize,
    perDay: totalCost / numDays,
    groupSize,
    days: numDays,
    budget,
    traveler
  };
};

/**
 * Format currency with proper local formatting
 */
export const formatLocalCurrency = (amount, currency, symbol) => {
  // Use consistent international formatting (comma for thousands, period for decimals)
  const formatters = {
    'JPY': (amt) => `¥${Math.round(amt).toLocaleString('en-US')}`,
    'THB': (amt) => `฿${Math.round(amt).toLocaleString('en-US')}`,
    'INR': (amt) => `₹${Math.round(amt).toLocaleString('en-US')}`,
    'SGD': (amt) => `S$${Math.round(amt).toLocaleString('en-US')}`,
    'CNY': (amt) => `¥${Math.round(amt).toLocaleString('en-US')}`,
    'GBP': (amt) => `£${Math.round(amt).toLocaleString('en-US')}`,
    'EUR': (amt) => `€${Math.round(amt).toLocaleString('en-US')}`,
    'CHF': (amt) => `Fr${Math.round(amt).toLocaleString('en-US')}`,
    'USD': (amt) => `$${Math.round(amt).toLocaleString('en-US')}`,
    'CAD': (amt) => `C$${Math.round(amt).toLocaleString('en-US')}`,
    'AUD': (amt) => `A$${Math.round(amt).toLocaleString('en-US')}`,
    'NZD': (amt) => `NZ$${Math.round(amt).toLocaleString('en-US')}`,
    'BRL': (amt) => `R$${Math.round(amt).toLocaleString('en-US')}`,
    'ARS': (amt) => `$${Math.round(amt).toLocaleString('en-US')}`,
    'ZAR': (amt) => `R${Math.round(amt).toLocaleString('en-US')}`,
    'AED': (amt) => `د.إ${Math.round(amt).toLocaleString('en-US')}`
  };
  
  const formatter = formatters[currency];
  if (formatter) {
    return formatter(amount);
  }
  
  // Default formatting
  return `${symbol}${Math.round(amount).toLocaleString()}`;
};

export default {
  detectCountry,
  getLocationPricing,
  calculateTripCost,
  formatLocalCurrency
};