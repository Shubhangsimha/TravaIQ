const express = require("express");
const mongoose = require("mongoose");

const TripRoutes = express.Router();
const { Tripmodel } = require("../db.js");
const { UserModel } = require("../models/User.js");

// ✅ CREATE TRIP
TripRoutes.post("/create", async (req, res) => {
  // Check database connection
  if (!req.dbConnected) {
    return res.status(503).json({ 
      error: "Database temporarily unavailable",
      message: "Please try again later or contact support"
    });
  }
  
  const { userSelection, Tripdata, email } = req.body;

  try {
    // Check user credits before creating trip
    const user = await UserModel.findByEmail(email);
    if (!user) {
      return res.status(404).json({ 
        error: "User not found",
        message: "Please register or login to create trips"
      });
    }

    // Check if user has credits available
    if (!user.hasCredits()) {
      return res.status(402).json({ 
        error: "Insufficient credits",
        message: "You need credits to generate trips. Please purchase more or use a promo code.",
        currentCredits: user.credits
      });
    }

    // Create the trip
    const Trip = await Tripmodel.create({
      userSelection,
      Tripdata,
      email,
    });

    // Deduct credit after successful trip creation
    console.log(`💰 CREDIT CHECK: User ${email} has ${user.credits} credits before trip creation`);
    
    try {
      await user.useCredit(`Trip generation - ${userSelection.location || 'Unknown destination'}`);
      console.log(`✅ CREDIT DEDUCTED: User ${email} now has ${user.credits} credits after deduction`);
      
      res.status(201).json({ 
        _id: Trip._id,
        creditsRemaining: user.credits // Show actual updated credit count
      });
    } catch (creditError) {
      console.error(`❌ CREDIT ERROR: Failed to deduct credit for user ${email}:`, creditError);
      console.log(`🚨 CRITICAL: Trip ${Trip._id} created for ${email} but credit not deducted`);
      
      // Since trip was created successfully, we should still return it but with a warning
      res.status(201).json({ 
        _id: Trip._id,
        creditsRemaining: user.credits,
        warning: "Trip created but credit deduction failed - please contact support"
      });
    }
  } catch (e) {
    console.log("Error saving trip to DB.", e);
    res.status(500).json({ error: "Error saving trip" });
  }
});

// ✅ GET TRIP BY ID
TripRoutes.get("/view-trip/:tripId", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  const { tripId } = req.params;

  try {
    const trip = await Tripmodel.findById(tripId); // tripid from URL
    if (!trip) {
      return res.status(404).json({ error: "Trip not found" });
    }
    res.status(200).json(trip);
  } catch (error) {
    console.error("Error fetching trip:", error);
    res.status(500).json({ error: "Failed to fetch trip" });
  }
});

// ✅ LIST TRIPS BY USER
TripRoutes.get("/my-trips/:email", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  const { email } = req.params;

  try {
    const trips = await Tripmodel.find({ email });
    res.status(200).json(trips);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch trips." });
  }
});

// ✅ DELETE TRIP BY ID
TripRoutes.delete("/:tripId", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  const { tripId } = req.params;
  try {
    const deleted = await Tripmodel.findByIdAndDelete(tripId);
    if (!deleted) return res.status(404).json({ error: "Trip not found" });
    return res.status(200).json({ success: true });
  } catch (e) {
    console.error("Error deleting trip:", e);
    return res.status(500).json({ error: "Failed to delete trip" });
  }
});

// ✅ PDF: Generate and stream PDF for a trip
TripRoutes.get("/pdf/:tripId", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }
  
  const { tripId } = req.params;
  try {
    const trip = await Tripmodel.findById(tripId);
    if (!trip) return res.status(404).json({ error: "Trip not found" });

    // Build HTML (no gradients/oklab; all HEX colors)
    const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    
    // Real location-based pricing calculation for PDF
    const calculateLocationCost = (userSelection) => {
      if (!userSelection) return null;
      
      const { Budget, traveler, NoofDays, location } = userSelection;
      const days = parseInt(NoofDays) || 1;
      
      // Location pricing data (same as frontend service)
      const locationPricingData = {
        'Japan': { currency: 'JPY', symbol: '¥', economy: { accommodation: 3500, food: 2000, activities: 3000, transport: 800, shopping: 1500 }, moderate: { accommodation: 8000, food: 4500, activities: 6000, transport: 1500, shopping: 3000 }, luxury: { accommodation: 25000, food: 12000, activities: 15000, transport: 4000, shopping: 8000 } },
        'Thailand': { currency: 'THB', symbol: '฿', economy: { accommodation: 800, food: 300, activities: 600, transport: 150, shopping: 400 }, moderate: { accommodation: 2000, food: 800, activities: 1200, transport: 300, shopping: 800 }, luxury: { accommodation: 6000, food: 2500, activities: 3500, transport: 800, shopping: 2000 } },
        'India': { currency: 'INR', symbol: '₹', economy: { accommodation: 1200, food: 400, activities: 800, transport: 200, shopping: 600 }, moderate: { accommodation: 3500, food: 1200, activities: 2000, transport: 500, shopping: 1500 }, luxury: { accommodation: 12000, food: 4000, activities: 6000, transport: 1500, shopping: 4000 } },
        'United Kingdom': { currency: 'GBP', symbol: '£', economy: { accommodation: 60, food: 25, activities: 35, transport: 15, shopping: 25 }, moderate: { accommodation: 120, food: 50, activities: 70, transport: 25, shopping: 50 }, luxury: { accommodation: 300, food: 120, activities: 180, transport: 60, shopping: 120 } },
        'France': { currency: 'EUR', symbol: '€', economy: { accommodation: 70, food: 30, activities: 40, transport: 18, shopping: 30 }, moderate: { accommodation: 140, food: 65, activities: 80, transport: 30, shopping: 60 }, luxury: { accommodation: 350, food: 150, activities: 200, transport: 70, shopping: 140 } },
        'United States': { currency: 'USD', symbol: '$', economy: { accommodation: 80, food: 35, activities: 45, transport: 20, shopping: 35 }, moderate: { accommodation: 150, food: 75, activities: 90, transport: 35, shopping: 70 }, luxury: { accommodation: 350, food: 180, activities: 220, transport: 80, shopping: 160 } }
      };
      
      // Country detection patterns
      const detectCountry = (loc) => {
        if (!loc) return 'United States';
        const locLower = loc.toLowerCase();
        if (locLower.includes('japan') || locLower.includes('tokyo') || locLower.includes('osaka')) return 'Japan';
        if (locLower.includes('thailand') || locLower.includes('bangkok') || locLower.includes('phuket')) return 'Thailand';
        if (locLower.includes('india') || locLower.includes('delhi') || locLower.includes('mumbai')) return 'India';
        if (locLower.includes('uk') || locLower.includes('london') || locLower.includes('england')) return 'United Kingdom';
        if (locLower.includes('france') || locLower.includes('paris')) return 'France';
        return 'United States';
      };
      
      const country = detectCountry(location);
      const countryData = locationPricingData[country] || locationPricingData['United States'];
      const budgetKey = Budget?.toLowerCase() || 'moderate';
      const pricing = countryData[budgetKey] || countryData['moderate'];
      
      const groupSizes = { 'Solo': 1, 'Couple': 2, 'Family': 4, 'Friends': 4 };
      const groupSize = groupSizes[traveler] || 2;
      
      const accommodationCost = pricing.accommodation * days * (traveler === 'Solo' ? 1 : Math.ceil(groupSize / 2));
      const foodCost = pricing.food * days * groupSize;
      const activitiesCost = pricing.activities * days * groupSize;
      const transportCost = pricing.transport * days * groupSize;
      const shoppingCost = pricing.shopping * days * groupSize;
      const totalCost = accommodationCost + foodCost + activitiesCost + transportCost + shoppingCost;
      
      return {
        country,
        currency: countryData.currency,
        symbol: countryData.symbol,
        accommodation: accommodationCost,
        food: foodCost,
        activities: activitiesCost,
        transport: transportCost,
        shopping: shoppingCost,
        total: totalCost,
        perPerson: totalCost / groupSize,
        perDay: totalCost / days,
        groupSize,
        days
      };
    };
    
    const costData = calculateLocationCost(trip.userSelection);
    const formatCurrency = (amount, symbol = '$') => `${symbol}${Math.round(amount).toLocaleString()}`;
    const hotelRows = (trip.Tripdata?.hotelOptions || []).map(h => `
      <div class="card">
        <div class="title">${esc(h.hotelName)}</div>
        <div class="meta">${esc(h.hotelAddress || "")}</div>
        <div class="meta">Price: ${esc(h.price || "-")}</div>
        <div class="meta">Rating: ${esc(h.rating || "-")}</div>
      </div>
    `).join("");

    const dayBlocks = (trip.Tripdata?.itinerary || []).map(d => `
      <div class="day">
        <div class="day-title">${esc(d.day)}</div>
        ${(d.plan || []).map(p => `
          <div class="plan">
            <div class="plan-name">${esc(p.placeName)}</div>
            <div class="plan-details">${esc(p.placeDetails || "")}</div>
            <div class="plan-meta">${esc(p.bestTimeToVisit || "")} ${esc(p.ticketPricing ? " • "+p.ticketPricing : "")} ${esc(p.rating ? " • ⭐ "+p.rating : "")}</div>
          </div>
        `).join("")}
      </div>
    `).join("");
    
    // Cost summary HTML with location-based currency
    const costSummaryHtml = costData ? `
      <div class="section-title">Estimated Trip Cost (${costData.country})</div>
      <div class="cost-summary">
        <div class="cost-header">
          <div class="cost-total">
            <div class="cost-amount">${formatCurrency(costData.total, costData.symbol)}</div>
            <div class="cost-label">Total Estimated Cost</div>
          </div>
          <div class="cost-stats">
            <div class="cost-stat">
              <div class="stat-value">${formatCurrency(costData.perPerson, costData.symbol)}</div>
              <div class="stat-label">Per Person</div>
            </div>
            <div class="cost-stat">
              <div class="stat-value">${formatCurrency(costData.perDay, costData.symbol)}</div>
              <div class="stat-label">Per Day</div>
            </div>
            <div class="cost-stat">
              <div class="stat-value">${costData.groupSize}</div>
              <div class="stat-label">${costData.groupSize === 1 ? 'Traveler' : 'Travelers'}</div>
            </div>
          </div>
        </div>
        <div class="cost-breakdown">
          <div class="breakdown-item">
            <span class="breakdown-label">🏨 Accommodation</span>
            <span class="breakdown-value">${formatCurrency(costData.accommodation, costData.symbol)}</span>
          </div>
          <div class="breakdown-item">
            <span class="breakdown-label">🍽️ Food & Dining</span>
            <span class="breakdown-value">${formatCurrency(costData.food, costData.symbol)}</span>
          </div>
          <div class="breakdown-item">
            <span class="breakdown-label">🎯 Activities</span>
            <span class="breakdown-value">${formatCurrency(costData.activities, costData.symbol)}</span>
          </div>
          <div class="breakdown-item">
            <span class="breakdown-label">🚗 Transport</span>
            <span class="breakdown-value">${formatCurrency(costData.transport, costData.symbol)}</span>
          </div>
          <div class="breakdown-item">
            <span class="breakdown-label">🛍️ Shopping</span>
            <span class="breakdown-value">${formatCurrency(costData.shopping, costData.symbol)}</span>
          </div>
        </div>
        <div class="cost-disclaimer">
          <strong>Pricing:</strong> Based on ${costData.country} market rates in ${costData.currency}. 
          <strong>Budget:</strong> ${trip.userSelection?.Budget || 'Moderate'} level for ${trip.userSelection?.traveler || 'travelers'}. 
          <strong>Note:</strong> Excludes flights, insurance, visas. Costs may vary by season and availability.
        </div>
      </div>
    ` : '';

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>TravaIQ — Trip ${esc(tripId)}</title>
  <style>
    @page { size: A4; margin: 24pt; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111827; }
    .brand { color: #2563eb; font-weight: 800; font-size: 20pt; }
    .header { display:flex; justify-content: space-between; align-items: center; margin-bottom: 8pt; }
    .sub { color: #374151; font-size: 10pt; }
    .chip { display:inline-block; padding: 3pt 7pt; background:#dbeafe; color:#1e40af; border-radius:9999px; margin-right:6pt; font-size:9pt; }
    .section-title { margin-top: 14pt; font-size: 14pt; font-weight: 700; color:#111827; border-bottom:1px solid #e5e7eb; padding-bottom:6pt; }
    .grid { display:grid; grid-template-columns: 1fr 1fr; gap: 8pt; }
    .card { border:1px solid #e5e7eb; border-radius:8pt; padding:8pt; }
    .title { font-weight: 600; color:#111827; }
    .meta { color:#4b5563; font-size:9pt; }
    .day { margin-top:8pt; }
    .day-title { font-weight:700; color:#1f2937; margin-bottom:4pt; }
    .plan { border-left: 3pt solid #2563eb; padding-left:6pt; margin:6pt 0; }
    .plan-name { font-weight:600; }
    .plan-details { color:#374151; font-size:9.5pt; }
    .plan-meta { color:#6b7280; font-size:9pt; }
    .cost-summary { margin-top: 8pt; }
    .cost-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12pt; }
    .cost-total { }
    .cost-amount { font-size: 24pt; font-weight: 700; color: #2563eb; }
    .cost-label { font-size: 10pt; color: #6b7280; }
    .cost-stats { display: flex; gap: 16pt; }
    .cost-stat { text-align: center; }
    .stat-value { font-size: 14pt; font-weight: 600; color: #111827; }
    .stat-label { font-size: 8pt; color: #6b7280; }
    .cost-breakdown { border: 1px solid #e5e7eb; border-radius: 8pt; padding: 8pt; margin-bottom: 8pt; }
    .breakdown-item { display: flex; justify-content: space-between; padding: 4pt 0; border-bottom: 1px solid #f3f4f6; }
    .breakdown-item:last-child { border-bottom: none; }
    .breakdown-label { font-size: 9pt; color: #374151; }
    .breakdown-value { font-size: 9pt; font-weight: 600; color: #111827; }
    .cost-disclaimer { font-size: 8pt; color: #6b7280; background: #f9fafb; padding: 6pt; border-radius: 4pt; }
    footer { margin-top: 12pt; text-align:center; color:#6b7280; font-size:8pt; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">TravaIQ</div>
    <div class="sub">Trip ID: ${esc(String(trip._id))}</div>
  </div>

  <div class="sub" style="margin-bottom:8pt;">
    <span class="chip">${esc(trip.userSelection?.location || "Unknown")}</span>
    <span class="chip">Days: ${esc(trip.userSelection?.NoofDays || "-")}</span>
    <span class="chip">Budget: ${esc(trip.userSelection?.Budget || "-")}</span>
    <span class="chip">Travelers: ${esc(trip.userSelection?.traveler || "-")}</span>
  </div>

  <div class="section-title">Hotel Recommendations</div>
  <div class="grid">${hotelRows}</div>

  ${costSummaryHtml}

  <div class="section-title">Itinerary</div>
  ${dayBlocks}

  <footer>Generated by TravaIQ</footer>
</body>
</html>`;

    // Launch puppeteer and produce PDF
    const puppeteer = require("puppeteer");
    const browser = await puppeteer.launch({ headless: "new" });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    const pdf = await page.pdf({ format: "A4", printBackground: true, margin: { top: "12mm", bottom: "12mm", left: "10mm", right: "10mm" } });
    await browser.close();

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=trip-${tripId}.pdf`);
    return res.end(pdf);
  } catch (e) {
    console.error("PDF generation error:", e);
    res.status(500).json({ error: "Failed to generate PDF" });
  }
});

module.exports = { TripRoutes };
