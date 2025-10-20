const mongoose = require("mongoose");
const { Schema } = mongoose;

// TRIPMAVEN Expense Schema for Budget Tracking
const ExpenseSchema = new Schema(
  {
    tripId: {
      type: Schema.Types.ObjectId,
      ref: "TravaIQ-Trip",
      required: true,
      index: true,
      description: "Reference to the associated trip"
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
      description: "Brief description of the expense (e.g., 'Museum tickets', 'Dinner at local restaurant')"
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: function(value) {
          return value >= 0;
        },
        message: "Amount must be a positive number"
      },
      description: "Expense amount in user's currency"
    },
    category: {
      type: String,
      required: true,
      enum: ["Food", "Activities", "Transport", "Lodging", "Shopping", "Miscellaneous"],
      description: "Expense category for analysis and visualization"
    },
    date: {
      type: Date,
      default: Date.now,
      description: "When the expense occurred (defaults to creation time)"
    },
    dayNumber: {
      type: Number,
      min: 1,
      description: "Which day of the trip this expense belongs to (optional, for daily breakdowns)"
    },
    currency: {
      type: String,
      default: "USD",
      maxlength: 3,
      uppercase: true,
      description: "Currency code (e.g., USD, EUR, GBP)"
    },
    notes: {
      type: String,
      maxlength: 500,
      description: "Additional notes about the expense (optional)"
    },
    createdBy: {
      type: String,
      required: true,
      description: "Email of user who created this expense"
    }
  },
  {
    timestamps: true,
    collection: "travaiq-expenses"
  }
);

// Indexes for efficient querying
ExpenseSchema.index({ tripId: 1, createdAt: -1 }); // Primary query pattern
ExpenseSchema.index({ tripId: 1, category: 1 }); // Category analysis
ExpenseSchema.index({ tripId: 1, dayNumber: 1 }); // Daily breakdown
ExpenseSchema.index({ createdBy: 1, createdAt: -1 }); // User's expense history

// Virtual for formatted amount
ExpenseSchema.virtual('formattedAmount').get(function() {
  return `${this.currency} ${this.amount.toFixed(2)}`;
});

// Static method to get expense summary for a trip
ExpenseSchema.statics.getTripSummary = function(tripId) {
  return this.aggregate([
    { $match: { tripId: new mongoose.Types.ObjectId(tripId) } },
    {
      $group: {
        _id: null,
        totalAmount: { $sum: "$amount" },
        totalExpenses: { $sum: 1 },
        categories: {
          $push: {
            category: "$category",
            amount: "$amount"
          }
        }
      }
    },
    {
      $addFields: {
        categoryBreakdown: {
          $reduce: {
            input: "$categories",
            initialValue: {},
            in: {
              $mergeObjects: [
                "$$value",
                {
                  $cond: [
                    { $ifNull: [`$$value.$$this.category`, false] },
                    {
                      $mergeObjects: [
                        "$$value",
                        {
                          [`$$this.category`]: {
                            $add: [`$$value.$$this.category`, "$$this.amount"]
                          }
                        }
                      ]
                    },
                    {
                      $mergeObjects: [
                        "$$value",
                        { [`$$this.category`]: "$$this.amount" }
                      ]
                    }
                  ]
                }
              ]
            }
          }
        }
      }
    }
  ]);
};

const ExpenseModel = mongoose.model("TravaIQ-Expense", ExpenseSchema);
module.exports = { ExpenseModel };