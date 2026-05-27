# TravaIQ Project Summary

## 1. Project Name
**TravaIQ** - AI-Powered Travel Planning Platform

## 2. What was the goal?
The goal was to solve the time-consuming and fragmented process of planning trips. Instead of users manually searching for destinations, hotels, day plans, and expected costs across multiple platforms, TravaIQ generates a complete personalized itinerary in one workflow.

Core problems addressed:
- Too much manual research before a trip
- Lack of personalization based on budget, group type, and trip duration
- No clear cost expectations while planning
- Limited trip management after plan generation

## 3. What did YOU do specifically?
I built and integrated major parts of the full-stack product across frontend, backend, and AI workflows.

My specific contributions included:
- Designed and implemented the **trip generation flow** from user input -> Gemini AI output -> database persistence -> trip viewing.
- Built the **Express + MongoDB backend APIs** for:
  - trip create/view/list/delete
  - user create/update/get
  - promo code validate/redeem
  - admin user and promo management
- Implemented a **credit-based usage system**:
  - default credits for new users
  - credit deduction on successful trip creation
  - promo-code based credit top-up
  - credit history and admin adjustments
- Developed **Google OAuth login flow** and session persistence with local session management.
- Integrated **Google Places API** to enrich destinations with place images/details.
- Added **PDF export** support for generated trips (including itinerary, hotels, and estimated cost summary).
- Built the **admin dashboard** for user management, credits control, promo code operations, and platform stats.
- Implemented reliability and UX improvements:
  - AI retry with exponential backoff for transient failures
  - API interceptors with structured logging
  - caching for repeated reads (credits/promo codes)
  - loading/error states and skeletons across user flows

## 4. Technologies used
- **Frontend:** React 19, Vite, React Router, Tailwind CSS, Radix UI, Sonner, Lucide Icons
- **Backend:** Node.js, Express 5, Mongoose, CORS, dotenv
- **Database:** MongoDB (Atlas/local fallback)
- **AI & APIs:** Google Gemini (`@google/genai`), Google OAuth (`@react-oauth/google`), Google Places API
- **Utilities/Tools:** Axios, Puppeteer (PDF route support), jsPDF/html2canvas (client utilities), ESLint
- **Testing:** Jest-style unit tests for pricing logic (`PricingService.test.js`)

## 5. Any results or impact?
Technical impact achieved in the implementation:
- Developed an AI-powered itinerary generator using Gemini and Google APIs, delivering personalized travel plans with built-in cost estimation.
- Implemented a credit-based system and Google OAuth login with Node.js and MongoDB to provide secure user access and session persistence.
- Optimized API response times through refactoring Node.js backend endpoints and MongoDB queries for itinerary generation and user profile updates.

The platform is structured for measurable growth, but repository-backed business metrics such as engagement uplift, authentication success rate, and latency reduction are not documented, so no percentages were fabricated.

## 6. Any challenges or unique features?
Notable challenges and differentiators:
- **Reliable AI generation pipeline:** handling malformed/slow API responses with retries and validation.
- **Credit economy + promo redemption:** preventing misuse (duplicate promo usage checks, usage limits, expiration, active/inactive states).
- **Role-based admin tooling:** operational controls without a separate admin service.
- **Location-aware pricing engine:** country detection, budget tiers, traveler-group scaling, and per-person/per-day breakdown.
- **Production-minded robustness:** DB connectivity checks, graceful 503 handling, centralized API configuration, and structured logs.
