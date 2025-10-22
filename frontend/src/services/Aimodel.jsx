import { GoogleGenAI } from '@google/genai';
import logger from '../utils/logger';

// Helper function for retry logic with exponential backoff
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateWithRetry({
  model,
  request,
  maxRetries = 4,
  baseDelayMs = 800,
  retryOn = (error) => {
    const code = error?.error?.code || error?.status || error?.code;
    const statusText = error?.error?.status || error?.statusText || "";
    // Retry on 503 (overloaded), UNAVAILABLE, or network errors
    return code === 503 || statusText === "UNAVAILABLE" || error?.name === "TypeError";
  },
}) {
  let lastError;
  
  const requestId = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  logger.info('AI Request Started', {
    requestId,
    model,
    maxRetries,
    baseDelayMs,
    requestConfig: {
      temperature: request.generationConfig?.temperature,
      maxTokens: request.generationConfig?.maxOutputTokens,
      contentLength: request.contents?.[0]?.parts?.[0]?.text?.length
    }
  });

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const attemptStart = Date.now();
    
    try {
      logger.debug('AI Request Attempt', {
        requestId,
        attempt: attempt + 1,
        maxAttempts: maxRetries + 1,
        model,
        timestamp: new Date().toISOString()
      });
      
      const response = await ai.models.generateContent(request);
      const attemptDuration = Date.now() - attemptStart;
      
      logger.info('AI Request Successful', {
        requestId,
        model,
        attempt: attempt + 1,
        duration: attemptDuration,
        responseSize: JSON.stringify(response).length,
        success: true
      });
      
      return response;
    } catch (error) {
      lastError = error;
      const attemptDuration = Date.now() - attemptStart;
      
      logger.warn('AI Request Attempt Failed', {
        requestId,
        model,
        attempt: attempt + 1,
        duration: attemptDuration,
        error: {
          message: error?.error?.message || error?.message,
          code: error?.error?.code || error?.code,
          status: error?.error?.status || error?.status,
          type: error?.name
        },
        willRetry: attempt < maxRetries && retryOn(error)
      });
      
      if (attempt === maxRetries || !retryOn(error)) {
        logger.error('AI Request Failed - No More Retries', {
          requestId,
          model,
          totalAttempts: attempt + 1,
          finalError: {
            message: error?.error?.message || error?.message,
            code: error?.error?.code || error?.code,
            status: error?.error?.status || error?.status,
            stack: error?.stack
          }
        });
        break;
      }
      
      const jitter = Math.floor(Math.random() * 250);
      const delay = baseDelayMs * Math.pow(2, attempt) + jitter;
      
      logger.info('AI Request Retry Scheduled', {
        requestId,
        model,
        attempt: attempt + 1,
        nextAttemptIn: `${Math.round(delay)}ms`,
        retryStrategy: 'exponential_backoff_with_jitter',
        baseDelay: baseDelayMs,
        calculatedDelay: delay
      });
      
      await sleep(delay);
    }
  }
  
  throw lastError;
}

const example = `
{
  "hotelOptions": [
    {
      "hotelName": "string",
      "hotelAddress": "string",
      "price": "string",
      "hotelImageUrl": "string",
      "geoCoordinates": {
        "latitude": 0,
        "longitude": 0
      },
      "rating": 0,
      "description": "string"
    }
  ],
  "itinerary": [
    {
      "day": "Day 1",
      "plan": [
        {
          "placeName": "string",
          "placeDetails": "string",
          "placeImageUrl": "string",
          "geoCoordinates": {
            "latitude": 0,
            "longitude": 0
          },
          "ticketPricing": "string",
          "rating": 0,
          "timeTravel": "string",
          "bestTimeToVisit": "string"
        }
      ]
    }
  ],
  "bestTimeToVisit": "string"
}
`.trim();


// TRIPMAVEN AI Configuration
const apiKey = import.meta.env.VITE_APP_GEMINI_API_KEY;
if (!apiKey) {
  logger.critical('Gemini API key missing', {
    environmentVariable: 'VITE_APP_GEMINI_API_KEY',
    suggestion: 'Set VITE_APP_GEMINI_API_KEY in your .env file'
  });
  throw new Error("TRIPMAVEN: Gemini API key missing! Set VITE_APP_GEMINI_API_KEY in your .env file");
}

logger.info('AI Service Initialized', {
  provider: 'Google Gemini',
  hasApiKey: !!apiKey,
  keyLength: apiKey ? apiKey.length : 0
});

// Initialize TRIPMAVEN AI client
const ai = new GoogleGenAI({ apiKey });

/**
 * TRIPMAVEN AI-Powered Travel Plan Generator
 * Creates personalized itineraries using Google Gemini AI
 */
export async function getTravelPlan({ location, days, budget, traveler, pace = 'Medium' }) {
  const planningId = `plan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const planningStart = Date.now();
  
  logger.info('Travel Plan Generation Started', {
    planningId,
    parameters: {
      location,
      days: parseInt(days),
      budget,
      traveler,
      pace
    },
    timestamp: new Date().toISOString()
  });
  
  // Validate input parameters
  const validation = {
    location: !!location && location.trim().length > 0,
    days: !isNaN(parseInt(days)) && parseInt(days) >= 1 && parseInt(days) <= 15,
    budget: ['Economy', 'Moderate', 'Luxury'].includes(budget),
    traveler: ['Solo', 'Couple', 'Family', 'Friends'].includes(traveler),
    pace: ['Relaxed', 'Medium', 'Fast'].includes(pace)
  };
  
  const validationErrors = Object.entries(validation)
    .filter(([key, isValid]) => !isValid)
    .map(([key]) => key);
    
  if (validationErrors.length > 0) {
    logger.error('Travel Plan Validation Failed', {
      planningId,
      validationErrors,
      parameters: { location, days, budget, traveler, pace }
    });
    throw new Error(`Invalid parameters: ${validationErrors.join(', ')}`);
  }
  
  logger.debug('Input Validation Passed', {
    planningId,
    validation
  });
  
  // Activity distribution based on pace
  const paceConfig = {
    'Relaxed': {
      activitiesPerDay: '2-3',
      description: 'leisurely pace with plenty of free time',
      guidance: 'Focus on quality over quantity. Include long breaks, optional activities, and allow time for spontaneous discoveries. Morning and afternoon activities with rest in between.'
    },
    'Medium': {
      activitiesPerDay: '4-5',
      description: 'balanced pace with moderate activity',
      guidance: 'Mix of structured activities and free time. Include breakfast, morning activities, lunch break, afternoon activities, and evening options. Leave room for flexibility.'
    },
    'Fast': {
      activitiesPerDay: '6-8',
      description: 'action-packed schedule maximizing experiences',
      guidance: 'Full day of activities from morning to evening. Include breakfast spots, multiple attractions, lunch on-the-go, afternoon adventures, evening activities, and nightlife options. Minimize downtime.'
    }
  };
  
  const currentPaceConfig = paceConfig[pace] || paceConfig['Medium'];
  
  // Generate special instructions based on trip duration AND pace
  const specialInstructions = (() => {
    let baseInstructions = '';
    
    if (days <= 3) {
      baseInstructions = '- Focus on must-see highlights and iconic experiences\n' +
        '- Prioritize central locations to minimize travel time\n' +
        '- Include signature local experiences';
    } else if (days <= 7) {
      baseInstructions = '- Balance major attractions with local neighborhood exploration\n' +
        '- Include day trips to nearby areas if applicable\n' +
        '- Add diverse dining experiences\n' +
        '- Consider different areas/districts of the city';
    } else {
      baseInstructions = '- Create themed days (culture, nature, adventure, relaxation, etc.)\n' +
        '- Include day trips to surrounding areas\n' +
        '- Explore multiple neighborhoods/districts\n' +
        '- Include seasonal/special local events if applicable\n' +
        '- Vary activity intensity to prevent fatigue';
    }
    
    return baseInstructions + `\n\nTRAVEL PACE: ${pace}\n` +
      `- Plan ${currentPaceConfig.activitiesPerDay} activities per day\n` +
      `- Maintain a ${currentPaceConfig.description}\n` +
      `- ${currentPaceConfig.guidance}`;
  })();
  
  logger.debug('Special Instructions Generated', {
    planningId,
    days: parseInt(days),
    instructionType: days <= 3 ? 'short_trip' : days <= 7 ? 'medium_trip' : 'extended_trip',
    instructionsLength: specialInstructions.length
  });

  // Maven Master Prompt Template
  const mavenPrompt = `
Your Persona: You are an expert travel agent and world-class itinerary planner named "Maven". Your specialty is creating personalized, logical, and inspiring travel plans that perfectly match a user's preferences and budget.

Your Task: Generate a detailed, day-by-day travel itinerary based on the specific user inputs provided below. Your response must be a single, valid JSON object and nothing else. Do not include any introductory text, conversation, or explanations outside of the JSON structure.

## User Preferences
Destination: ${location}

Trip Duration: ${days} days

Number of Travelers: ${traveler}

Budget Level: ${budget} (Options: Economy, Moderate, Luxury)

Traveler Type: ${traveler} (Options: Solo, Couple, Family with Kids, Friends)

Travel Pace: ${pace} (Options: Relaxed, Medium, Fast)
- Relaxed: ${paceConfig['Relaxed'].activitiesPerDay} activities/day, plenty of downtime
- Medium: ${paceConfig['Medium'].activitiesPerDay} activities/day, balanced schedule  
- Fast: ${paceConfig['Fast'].activitiesPerDay} activities/day, maximize experiences

## Core Instructions
Budget Adherence: You must strictly adhere to the user's Budget Level when selecting ALL suggestions (hotels, activities, food).

If Economy: Prioritize highly-rated hostels or budget hotels, free attractions (parks, walking tours), street food, local eateries, and public transportation.

If Moderate: Suggest 3-4 star hotels, popular restaurants with good value, major attractions, and a mix of public transport and occasional taxi/ride-sharing.

If Luxury: Suggest 5-star hotels, fine dining restaurants, private tours, exclusive experiences, and private transportation.

Traveler Type Personalization: The activities must be appropriate for the Traveler Type.

If Family with Kids: Include parks, interactive museums, beaches, and kid-friendly restaurants. Ensure the pacing is relaxed.

If Couple: Include romantic spots, scenic viewpoints, intimate dining experiences, and couples' activities.

If Solo: Suggest a mix of major tourist sites and unique, off-the-beaten-path experiences. Include some social opportunities like group tours or popular local cafes.

If Friends: Focus on vibrant, social activities, nightlife, group-friendly dining, and popular attractions.

Logical Pacing: Create a realistic and enjoyable schedule. Group activities by geographical location to minimize travel time within a day. Do not pack too many activities into a single day. Include designated times for meals.

Data Accuracy: Provide realistic price estimates. For each place, include its geographic coordinates (latitude and longitude) for mapping purposes.

## Required JSON Structure
Your response must exactly match this structure:

${example}

SPECIAL INSTRUCTIONS FOR ${days} DAYS:
${specialInstructions}

Generate the complete travel plan now as valid JSON only:
`.trim();

  logger.info('Maven Prompt Generated', {
    planningId,
    promptLength: mavenPrompt.length,
    location,
    days: parseInt(days),
    budget,
    traveler,
    specialInstructionsType: days <= 3 ? 'short_trip' : days <= 7 ? 'medium_trip' : 'extended_trip'
  });
  
  logger.debug('Full Maven Prompt Content', {
    planningId,
    prompt: mavenPrompt.substring(0, 500) + '...', // Log first 500 chars to avoid overwhelming logs
    fullPromptLength: mavenPrompt.length
  });

  // Model fallback strategy: try premium models first, then fallback to lighter ones
  const candidateModels = [
    'gemini-2.5-pro',      // Primary model (most capable)
    'gemini-2.5-flash',    // Fallback 1 (fast and efficient)
    'gemini-2.0-flash'     // Fallback 2 (lightweight and fast)
  ];
  
  logger.info('AI Model Fallback Strategy Initialized', {
    planningId,
    candidateModels,
    totalModels: candidateModels.length
  });

  let response;
  let lastError;
  let successfulModel = null;
  const modelAttemptStart = Date.now();

  for (let modelIndex = 0; modelIndex < candidateModels.length; modelIndex++) {
    const model = candidateModels[modelIndex];
    const modelStart = Date.now();
    
    logger.info('Attempting AI Model', {
      planningId,
      model,
      attempt: modelIndex + 1,
      totalModels: candidateModels.length,
      isPreferredModel: modelIndex === 0,
      isFallback: modelIndex > 0
    });
    
    try {
      const maxTokens = days > 10 ? 8192 : days > 5 ? 4096 : 2500;
      const request = {
        model,
        contents: [{ parts: [{ text: mavenPrompt }] }],
        generationConfig: {
          temperature: 0.1,
          topK: 1,
          topP: 0.95,
          maxOutputTokens: maxTokens
        }
      };
      
      logger.debug('AI Request Configuration', {
        planningId,
        model,
        requestConfig: {
          temperature: request.generationConfig.temperature,
          maxOutputTokens: maxTokens,
          promptLength: mavenPrompt.length
        }
      });

      response = await generateWithRetry({ model, request, maxRetries: 3, baseDelayMs: 1000 });
      successfulModel = model;
      const modelDuration = Date.now() - modelStart;
      
      logger.info('AI Model Success', {
        planningId,
        model,
        duration: modelDuration,
        attempt: modelIndex + 1,
        wasFirstChoice: modelIndex === 0,
        responseReceived: !!response
      });
      
      break; // Success! Exit the fallback loop
    } catch (error) {
      lastError = error;
      const modelDuration = Date.now() - modelStart;
      
      // Check if this is a transient error that warrants trying fallback models
      const code = error?.error?.code || error?.status || error?.code;
      const statusText = error?.error?.status || error?.statusText || "";
      const isTransient = code === 503 || statusText === "UNAVAILABLE" || error?.name === "TypeError";
      
      logger.warn('AI Model Failed', {
        planningId,
        model,
        attempt: modelIndex + 1,
        duration: modelDuration,
        error: {
          message: error?.error?.message || error?.message,
          code,
          status: statusText,
          isTransient
        },
        hasMoreModels: modelIndex < candidateModels.length - 1,
        willTryFallback: isTransient && modelIndex < candidateModels.length - 1
      });
      
      if (!isTransient) {
        logger.error('AI Model Non-Transient Error - Stopping Fallback', {
          planningId,
          model,
          error: {
            message: error?.error?.message || error?.message,
            code,
            status: statusText,
            stack: error?.stack
          }
        });
        break;
      }
      
      if (modelIndex < candidateModels.length - 1) {
        logger.info('Trying Next Fallback Model', {
          planningId,
          failedModel: model,
          nextModel: candidateModels[modelIndex + 1],
          remainingModels: candidateModels.length - modelIndex - 1
        });
      }
    }
  }

  const totalModelAttemptDuration = Date.now() - modelAttemptStart;
  
  if (!response) {
    logger.critical('All AI Models Failed', {
      planningId,
      totalDuration: totalModelAttemptDuration,
      attemptedModels: candidateModels,
      finalError: {
        message: lastError?.error?.message || lastError?.message,
        code: lastError?.error?.code || lastError?.code,
        stack: lastError?.stack
      }
    });
    throw lastError;
  }
  
  logger.info('AI Generation Successful', {
    planningId,
    successfulModel,
    totalDuration: totalModelAttemptDuration,
    responseReceived: true
  });

  try {
    const processingStart = Date.now();
    
    logger.info('Processing AI Response', {
      planningId,
      successfulModel,
      responseType: typeof response
    });

    // Handle different SDK shapes
    let text = typeof response?.text === 'function' ? response.text() : response?.text;
    if (!text && response?.response) {
      text = typeof response.response.text === 'function' ? response.response.text() : response.response.text;
    }
    if (typeof text !== 'string') {
      text = String(text || '').trim();
    }
    
    logger.debug('Raw AI Response Extracted', {
      planningId,
      responseLength: text ? text.length : 0,
      hasResponse: !!text,
      responsePreview: text ? text.substring(0, 200) + '...' : 'No response'
    });

    // Enhanced response cleaning to ensure JSON-only output
    const originalText = text;
    
    // Remove markdown code fences and any non-JSON content
    text = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
    
    // Remove any leading/trailing non-JSON text
    const jsonStart = text.indexOf('{');
    const jsonEnd = text.lastIndexOf('}');
    
    if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
      text = text.substring(jsonStart, jsonEnd + 1);
    }
    
    // Clean any remaining non-JSON characters at start/end
    text = text.replace(/^[^{]*/, '').replace(/[^}]*$/, '');
    
    if (originalText !== text) {
      logger.debug('Enhanced Response Cleaning Applied', {
        planningId,
        originalLength: originalText.length,
        cleanedLength: text.length,
        foundJsonBounds: jsonStart !== -1 && jsonEnd !== -1,
        cleaningSteps: [
          'removed_markdown_fences',
          'extracted_json_bounds',
          'cleaned_boundaries'
        ]
      });
    }
    
    logger.debug('Attempting JSON Parse', {
      planningId,
      textLength: text.length,
      startsWithBrace: text.startsWith('{'),
      endsWithBrace: text.endsWith('}')
    });

    const parsed = JSON.parse(text);
    
    logger.info('JSON Parse Successful', {
      planningId,
      parsedKeys: Object.keys(parsed || {}),
      hasHotelOptions: !!parsed?.hotelOptions,
      hasItinerary: !!parsed?.itinerary,
      hasBestTimeToVisit: !!parsed?.bestTimeToVisit
    });

    // Post-validate hotel addresses
    const invalidHotels = [];
    for (const hotel of parsed.hotelOptions) {
      if (!hotel.hotelAddress.toLowerCase().includes(location.toLowerCase())) {
        invalidHotels.push(hotel.hotelAddress);
      }
    }
    
    if (invalidHotels.length > 0) {
      logger.warn('Hotels may not be in correct location', {
        planningId,
        location,
        invalidHotels,
        totalHotels: parsed.hotelOptions.length
      });
    }

    // Enhanced schema validation for extended trips
    const schemaValidation = {
      hasHotelOptions: Array.isArray(parsed.hotelOptions),
      hasItinerary: Array.isArray(parsed.itinerary),
      hasBestTimeToVisit: typeof parsed.bestTimeToVisit === 'string',
      hotelCount: parsed.hotelOptions?.length || 0,
      itineraryLength: parsed.itinerary?.length || 0
    };
    
    logger.debug('Schema Validation', {
      planningId,
      schemaValidation
    });
    
    if (
      !schemaValidation.hasHotelOptions ||
      !schemaValidation.hasItinerary ||
      !schemaValidation.hasBestTimeToVisit
    ) {
      logger.error('Invalid JSON structure from AI', {
        planningId,
        schemaValidation,
        parsedKeys: Object.keys(parsed)
      });
      throw new Error('Invalid JSON structure returned by AI.');
    }

    // Validate correct number of days
    const expectedDays = parseInt(days);
    const actualDays = parsed.itinerary.length;
    
    if (actualDays !== expectedDays) {
      logger.warn('Itinerary day count mismatch', {
        planningId,
        expected: expectedDays,
        actual: actualDays,
        difference: actualDays - expectedDays
      });
      
      // Try to fix by adding/removing days if close
      if (Math.abs(actualDays - expectedDays) <= 2) {
        if (actualDays < expectedDays) {
          logger.info('Adding missing days to itinerary', {
            planningId,
            missingDays: expectedDays - actualDays
          });
          
          // Add missing days by duplicating the last day pattern
          const lastDay = parsed.itinerary[parsed.itinerary.length - 1];
          for (let i = actualDays; i < expectedDays; i++) {
            parsed.itinerary.push({
              day: `Day ${i + 1}`,
              plan: lastDay.plan.map(place => ({
                ...place,
                placeName: `${place.placeName} (Extended Stay)`,
                placeDetails: `Continue exploring this amazing destination with more time to enjoy the local culture and atmosphere.`
              }))
            });
          }
        } else {
          logger.info('Removing extra days from itinerary', {
            planningId,
            extraDays: actualDays - expectedDays
          });
          
          // Remove extra days
          parsed.itinerary = parsed.itinerary.slice(0, expectedDays);
        }
      }
    }

    // Validate each day has activities
    const daysWithoutActivities = [];
    parsed.itinerary.forEach((day, index) => {
      if (!Array.isArray(day.plan) || day.plan.length === 0) {
        daysWithoutActivities.push(index + 1);
      }
    });
    
    if (daysWithoutActivities.length > 0) {
      logger.warn('Days without activities detected', {
        planningId,
        daysWithoutActivities,
        totalDays: parsed.itinerary.length
      });
    }

    // Validate hotels
    if (parsed.hotelOptions.length < 3) {
      logger.warn('Insufficient hotel options', {
        planningId,
        hotelCount: parsed.hotelOptions.length,
        minimum: 3
      });
    }
    
    const totalPlanningDuration = Date.now() - planningStart;
    const processingDuration = Date.now() - processingStart;
    
    // Final validation summary
    const finalStats = {
      totalDays: parsed.itinerary.length,
      totalHotels: parsed.hotelOptions.length,
      totalActivities: parsed.itinerary.reduce((sum, day) => sum + (day.plan?.length || 0), 0),
      averageActivitiesPerDay: Math.round((parsed.itinerary.reduce((sum, day) => sum + (day.plan?.length || 0), 0) / parsed.itinerary.length) * 10) / 10
    };
    
    logger.info('Travel Plan Generation Completed Successfully', {
      planningId,
      location,
      days: expectedDays,
      budget,
      traveler,
      successfulModel,
      totalDuration: totalPlanningDuration,
      processingDuration,
      finalStats,
      timestamp: new Date().toISOString()
    });

    return parsed;

  } catch (err) {
    const totalPlanningDuration = Date.now() - planningStart;
    
    logger.error('Travel Plan Generation Failed', {
      planningId,
      location,
      days,
      budget,
      traveler,
      totalDuration: totalPlanningDuration,
      error: {
        message: err.message,
        name: err.name,
        stack: err.stack
      }
    });
    
    throw new Error("TRIPMAVEN: Failed to generate your personalized travel plan. Please check your connection and try again.");
  }
}

export default getTravelPlan;
