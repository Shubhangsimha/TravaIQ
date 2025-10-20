const express = require("express");
const mongoose = require("mongoose");
const { ExpenseModel } = require("../models/Expense");

const ExpenseRoutes = express.Router();

// 🏷️ GET /api/trips/:tripId/expenses
// Fetch all expenses for a specific trip with optional filtering
ExpenseRoutes.get("/trips/:tripId/expenses", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ 
      error: "Database temporarily unavailable",
      message: "Please try again later"
    });
  }

  const { tripId } = req.params;
  const { category, dayNumber, sortBy = "createdAt", sortOrder = "desc" } = req.query;

  // Validate tripId format
  if (!mongoose.Types.ObjectId.isValid(tripId)) {
    return res.status(400).json({ 
      error: "Invalid trip ID format",
      tripId: tripId
    });
  }

  try {
    // Build query filters
    const filters = { tripId: new mongoose.Types.ObjectId(tripId) };
    if (category) filters.category = category;
    if (dayNumber) filters.dayNumber = parseInt(dayNumber);

    // Build sort options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === "asc" ? 1 : -1;

    const expenses = await ExpenseModel
      .find(filters)
      .sort(sortOptions)
      .lean();

    // Calculate summary statistics
    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const categoryStats = expenses.reduce((stats, exp) => {
      stats[exp.category] = (stats[exp.category] || 0) + exp.amount;
      return stats;
    }, {});

    res.status(200).json({
      expenses,
      summary: {
        totalExpenses: expenses.length,
        totalAmount,
        categoryBreakdown: categoryStats,
        currency: expenses[0]?.currency || "USD"
      }
    });

  } catch (error) {
    console.error("Error fetching expenses:", error);
    res.status(500).json({ 
      error: "Failed to fetch expenses",
      details: process.env.NODE_ENV === "development" ? error.message : undefined
    });
  }
});

// 🏷️ POST /api/trips/:tripId/expenses  
// Add a new expense to a specific trip
ExpenseRoutes.post("/trips/:tripId/expenses", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }

  const { tripId } = req.params;
  const { description, amount, category, dayNumber, currency = "USD", notes, userEmail } = req.body;

  // Validation
  if (!mongoose.Types.ObjectId.isValid(tripId)) {
    return res.status(400).json({ error: "Invalid trip ID format" });
  }

  if (!description || !amount || !category || !userEmail) {
    return res.status(400).json({ 
      error: "Missing required fields",
      required: ["description", "amount", "category", "userEmail"]
    });
  }

  if (amount <= 0) {
    return res.status(400).json({ error: "Amount must be greater than 0" });
  }

  const validCategories = ["Food", "Activities", "Transport", "Lodging", "Shopping", "Miscellaneous"];
  if (!validCategories.includes(category)) {
    return res.status(400).json({ 
      error: "Invalid category",
      validCategories 
    });
  }

  try {
    const newExpense = new ExpenseModel({
      tripId: new mongoose.Types.ObjectId(tripId),
      description: description.trim(),
      amount: parseFloat(amount),
      category,
      dayNumber: dayNumber ? parseInt(dayNumber) : undefined,
      currency: currency.toUpperCase(),
      notes: notes?.trim(),
      createdBy: userEmail
    });

    const savedExpense = await newExpense.save();
    
    res.status(201).json({
      success: true,
      expense: savedExpense,
      message: "Expense added successfully"
    });

  } catch (error) {
    console.error("Error creating expense:", error);
    
    if (error.name === "ValidationError") {
      return res.status(400).json({ 
        error: "Validation failed",
        details: Object.keys(error.errors).map(key => ({
          field: key,
          message: error.errors[key].message
        }))
      });
    }

    res.status(500).json({ 
      error: "Failed to create expense",
      details: process.env.NODE_ENV === "development" ? error.message : undefined
    });
  }
});

// 🏷️ PUT /api/expenses/:expenseId
// Update an existing expense
ExpenseRoutes.put("/expenses/:expenseId", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }

  const { expenseId } = req.params;
  const { description, amount, category, dayNumber, notes, userEmail } = req.body;

  if (!mongoose.Types.ObjectId.isValid(expenseId)) {
    return res.status(400).json({ error: "Invalid expense ID format" });
  }

  if (!userEmail) {
    return res.status(400).json({ error: "User email required for authorization" });
  }

  try {
    // Find expense and verify ownership
    const existingExpense = await ExpenseModel.findById(expenseId);
    
    if (!existingExpense) {
      return res.status(404).json({ error: "Expense not found" });
    }

    if (existingExpense.createdBy !== userEmail) {
      return res.status(403).json({ error: "Not authorized to modify this expense" });
    }

    // Build update object with only provided fields
    const updateData = {};
    if (description !== undefined) updateData.description = description.trim();
    if (amount !== undefined) {
      if (amount <= 0) {
        return res.status(400).json({ error: "Amount must be greater than 0" });
      }
      updateData.amount = parseFloat(amount);
    }
    if (category !== undefined) {
      const validCategories = ["Food", "Activities", "Transport", "Lodging", "Shopping", "Miscellaneous"];
      if (!validCategories.includes(category)) {
        return res.status(400).json({ error: "Invalid category", validCategories });
      }
      updateData.category = category;
    }
    if (dayNumber !== undefined) updateData.dayNumber = dayNumber ? parseInt(dayNumber) : null;
    if (notes !== undefined) updateData.notes = notes?.trim();

    const updatedExpense = await ExpenseModel.findByIdAndUpdate(
      expenseId,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      expense: updatedExpense,
      message: "Expense updated successfully"
    });

  } catch (error) {
    console.error("Error updating expense:", error);
    
    if (error.name === "ValidationError") {
      return res.status(400).json({ 
        error: "Validation failed",
        details: Object.keys(error.errors).map(key => ({
          field: key,
          message: error.errors[key].message
        }))
      });
    }

    res.status(500).json({ 
      error: "Failed to update expense",
      details: process.env.NODE_ENV === "development" ? error.message : undefined
    });
  }
});

// 🏷️ DELETE /api/expenses/:expenseId
// Delete a specific expense
ExpenseRoutes.delete("/expenses/:expenseId", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }

  const { expenseId } = req.params;
  const { userEmail } = req.body;

  if (!mongoose.Types.ObjectId.isValid(expenseId)) {
    return res.status(400).json({ error: "Invalid expense ID format" });
  }

  if (!userEmail) {
    return res.status(400).json({ error: "User email required for authorization" });
  }

  try {
    // Find expense and verify ownership
    const expense = await ExpenseModel.findById(expenseId);
    
    if (!expense) {
      return res.status(404).json({ error: "Expense not found" });
    }

    if (expense.createdBy !== userEmail) {
      return res.status(403).json({ error: "Not authorized to delete this expense" });
    }

    await ExpenseModel.findByIdAndDelete(expenseId);

    res.status(200).json({
      success: true,
      message: "Expense deleted successfully",
      deletedExpense: {
        id: expenseId,
        description: expense.description,
        amount: expense.amount
      }
    });

  } catch (error) {
    console.error("Error deleting expense:", error);
    res.status(500).json({ 
      error: "Failed to delete expense",
      details: process.env.NODE_ENV === "development" ? error.message : undefined
    });
  }
});

// 🏷️ GET /api/trips/:tripId/expenses/analytics
// Get detailed analytics for trip expenses
ExpenseRoutes.get("/trips/:tripId/expenses/analytics", async (req, res) => {
  if (!req.dbConnected) {
    return res.status(503).json({ error: "Database temporarily unavailable" });
  }

  const { tripId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(tripId)) {
    return res.status(400).json({ error: "Invalid trip ID format" });
  }

  try {
    const analytics = await ExpenseModel.aggregate([
      { $match: { tripId: new mongoose.Types.ObjectId(tripId) } },
      {
        $facet: {
          // Category breakdown
          categoryAnalysis: [
            {
              $group: {
                _id: "$category",
                totalAmount: { $sum: "$amount" },
                count: { $sum: 1 },
                avgAmount: { $avg: "$amount" }
              }
            },
            { $sort: { totalAmount: -1 } }
          ],
          // Daily spending pattern
          dailyAnalysis: [
            { $match: { dayNumber: { $exists: true, $ne: null } } },
            {
              $group: {
                _id: "$dayNumber",
                totalAmount: { $sum: "$amount" },
                count: { $sum: 1 }
              }
            },
            { $sort: { _id: 1 } }
          ],
          // Overall summary
          summary: [
            {
              $group: {
                _id: null,
                totalAmount: { $sum: "$amount" },
                totalExpenses: { $sum: 1 },
                avgExpense: { $avg: "$amount" },
                maxExpense: { $max: "$amount" },
                minExpense: { $min: "$amount" },
                currency: { $first: "$currency" }
              }
            }
          ],
          // Top expenses
          topExpenses: [
            { $sort: { amount: -1 } },
            { $limit: 5 },
            {
              $project: {
                description: 1,
                amount: 1,
                category: 1,
                date: 1,
                formattedAmount: { $concat: ["$currency", " ", { $toString: "$amount" }] }
              }
            }
          ]
        }
      }
    ]);

    res.status(200).json({
      success: true,
      analytics: analytics[0],
      generatedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error("Error generating analytics:", error);
    res.status(500).json({ 
      error: "Failed to generate analytics",
      details: process.env.NODE_ENV === "development" ? error.message : undefined
    });
  }
});

module.exports = { ExpenseRoutes };