const express = require("express");
const mongoose = require("mongoose");

const TripRoutes = express.Router();
const { Tripmodel } = require("../db.js");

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
    const Trip = await Tripmodel.create({
      userSelection,
      Tripdata,
      email,
    });
    res.status(201).json({ _id: Trip._id }); // Return the ObjectId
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
5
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
