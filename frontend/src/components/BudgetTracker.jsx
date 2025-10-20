import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { 
  PlusCircle, 
  Trash2, 
  TrendingUp, 
  DollarSign, 
  PieChart, 
  AlertTriangle,
  CheckCircle,
  Target,
  Calculator
} from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "./ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Progress } from "./ui/progress";
import { 
  PieChart as RechartsPieChart, 
  Pie,
  Cell, 
  ResponsiveContainer, 
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";
import { ExpenseApi } from "../services/GlobalApi.jsx";
import { SessionManager } from "../utils/sessionManager";

// Category configurations with colors and icons
const EXPENSE_CATEGORIES = [
  { value: "Food", label: "🍽️ Food", color: "#FF6B6B" },
  { value: "Activities", label: "🎯 Activities", color: "#4ECDC4" },
  { value: "Transport", label: "🚗 Transport", color: "#45B7D1" },
  { value: "Lodging", label: "🏨 Lodging", color: "#96CEB4" },
  { value: "Shopping", label: "🛍️ Shopping", color: "#FECA57" },
  { value: "Miscellaneous", label: "📝 Other", color: "#9B59B6" }
];

// Budget range mappings (expand based on your existing budget options)
const BUDGET_RANGES = {
  "Economy": { min: 0, max: 1000 },
  "Moderate": { min: 1000, max: 3000 },
  "Luxury": { min: 3000, max: 10000 }
};

function BudgetTracker({ tripId, tripData }) {
  const [expenses, setExpenses] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [addingExpense, setAddingExpense] = useState(false);
  
  // Form state for new expense
  const [newExpense, setNewExpense] = useState({
    description: "",
    amount: "",
    category: "",
    dayNumber: "",
    notes: ""
  });

  const user = SessionManager.getCurrentUser();
  const tripBudgetRange = BUDGET_RANGES[tripData?.userSelection?.Budget] || { min: 0, max: 5000 };
  
  // Calculate budget status
  const totalSpent = analytics?.summary?.[0]?.totalAmount || 0;
  const budgetUsedPercentage = Math.min((totalSpent / tripBudgetRange.max) * 100, 100);
  const remainingBudget = Math.max(tripBudgetRange.max - totalSpent, 0);
  const isOverBudget = totalSpent > tripBudgetRange.max;

  // Determine status color and message
  const getStatusConfig = () => {
    if (isOverBudget) {
      return {
        color: "text-red-600",
        bgColor: "bg-red-50",
        borderColor: "border-red-200",
        icon: AlertTriangle,
        message: "Over budget! Consider adjusting your spending."
      };
    } else if (budgetUsedPercentage > 80) {
      return {
        color: "text-orange-600",
        bgColor: "bg-orange-50",
        borderColor: "border-orange-200",
        icon: AlertTriangle,
        message: "Approaching budget limit. Monitor spending closely."
      };
    } else {
      return {
        color: "text-green-600",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
        icon: CheckCircle,
        message: "Budget is on track. Great spending management!"
      };
    }
  };

  const statusConfig = getStatusConfig();
  const StatusIcon = statusConfig.icon;

  // Load expenses and analytics
  useEffect(() => {
    if (tripId) {
      fetchExpenses();
      fetchAnalytics();
    }
  }, [tripId]);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const response = await ExpenseApi.getExpensesByTrip(tripId);
      setExpenses(response.data.expenses || []);
    } catch (error) {
      console.error("Error fetching expenses:", error);
      toast.error("Failed to load expenses");
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await ExpenseApi.getTripAnalytics(tripId);
      setAnalytics(response.data.analytics);
    } catch (error) {
      console.error("Error fetching analytics:", error);
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    
    if (!newExpense.description || !newExpense.amount || !newExpense.category) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (parseFloat(newExpense.amount) <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }

    try {
      setAddingExpense(true);
      
      await ExpenseApi.addExpense(tripId, {
        ...newExpense,
        amount: parseFloat(newExpense.amount),
        dayNumber: newExpense.dayNumber ? parseInt(newExpense.dayNumber) : undefined,
        userEmail: user?.email
      });

      // Reset form
      setNewExpense({
        description: "",
        amount: "",
        category: "",
        dayNumber: "",
        notes: ""
      });

      toast.success("Expense added successfully!");
      
      // Refresh data
      fetchExpenses();
      fetchAnalytics();
      
    } catch (error) {
      console.error("Error adding expense:", error);
      toast.error("Failed to add expense");
    } finally {
      setAddingExpense(false);
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    if (!confirm("Are you sure you want to delete this expense?")) return;

    try {
      await ExpenseApi.deleteExpense(expenseId, user?.email);
      toast.success("Expense deleted successfully!");
      
      // Refresh data
      fetchExpenses();
      fetchAnalytics();
      
    } catch (error) {
      console.error("Error deleting expense:", error);
      toast.error("Failed to delete expense");
    }
  };

  // Prepare data for visualizations
  const pieChartData = analytics?.categoryAnalysis?.map(cat => ({
    name: cat._id,
    value: cat.totalAmount,
    color: EXPENSE_CATEGORIES.find(c => c.value === cat._id)?.color || "#999999"
  })) || [];

  const barChartData = analytics?.dailyAnalysis?.map(day => ({
    day: `Day ${day._id}`,
    amount: day.totalAmount,
    expenses: day.count
  })) || [];

  return (
    <div className="space-y-6">
      {/* Budget Status Dashboard */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-800">
            <Target className="h-5 w-5" />
            Budget Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Status Banner */}
          <div className={`${statusConfig.bgColor} ${statusConfig.borderColor} border rounded-xl p-4`}>
            <div className="flex items-center gap-3">
              <StatusIcon className={`h-6 w-6 ${statusConfig.color}`} />
              <div>
                <p className={`font-semibold ${statusConfig.color}`}>
                  {isOverBudget ? "Over Budget" : budgetUsedPercentage > 80 ? "Budget Warning" : "On Track"}
                </p>
                <p className="text-sm text-gray-600">{statusConfig.message}</p>
              </div>
            </div>
          </div>

          {/* Budget Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-white/50 rounded-lg border">
              <DollarSign className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <p className="text-2xl font-bold text-slate-800">
                ${tripBudgetRange.max.toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">Total Budget</p>
            </div>

            <div className="text-center p-4 bg-white/50 rounded-lg border">
              <TrendingUp className={`h-8 w-8 mx-auto mb-2 ${isOverBudget ? 'text-red-500' : 'text-green-600'}`} />
              <p className={`text-2xl font-bold ${isOverBudget ? 'text-red-600' : 'text-slate-800'}`}>
                ${totalSpent.toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">Total Spent</p>
            </div>

            <div className="text-center p-4 bg-white/50 rounded-lg border">
              <Calculator className="h-8 w-8 mx-auto mb-2 text-purple-600" />
              <p className={`text-2xl font-bold ${remainingBudget > 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${Math.abs(remainingBudget).toLocaleString()}
              </p>
              <p className="text-sm text-gray-600">
                {remainingBudget > 0 ? "Remaining" : "Over Budget"}
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Budget Progress</span>
              <span>{budgetUsedPercentage.toFixed(1)}% used</span>
            </div>
            <Progress 
              value={Math.min(budgetUsedPercentage, 100)} 
              className={`h-3 ${isOverBudget ? 'bg-red-100' : 'bg-gray-200'}`}
            />
          </div>
        </CardContent>
      </Card>

      {/* Add New Expense */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-800">
            <PlusCircle className="h-5 w-5" />
            Add New Expense
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddExpense} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description *
                </label>
                <Input
                  type="text"
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                  placeholder="e.g., Museum tickets, Dinner"
                  className="glass"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Amount * ($)
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                  placeholder="0.00"
                  className="glass"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Category *
                </label>
                <Select 
                  value={newExpense.category} 
                  onValueChange={(value) => setNewExpense({...newExpense, category: value})}
                >
                  <SelectTrigger className="glass">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {EXPENSE_CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Day Number
                </label>
                <Input
                  type="number"
                  min="1"
                  max={tripData?.userSelection?.NoofDays || 30}
                  value={newExpense.dayNumber}
                  onChange={(e) => setNewExpense({...newExpense, dayNumber: e.target.value})}
                  placeholder="Optional"
                  className="glass"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Notes
              </label>
              <Input
                type="text"
                value={newExpense.notes}
                onChange={(e) => setNewExpense({...newExpense, notes: e.target.value})}
                placeholder="Additional details (optional)"
                className="glass"
              />
            </div>

            <Button 
              type="submit" 
              disabled={addingExpense}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
            >
              {addingExpense ? "Adding..." : "Add Expense"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Data Visualization */}
      {analytics && pieChartData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Category Breakdown (Pie Chart) */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-800">
                <PieChart className="h-5 w-5" />
                Spending by Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsPieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                </RechartsPieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Daily Spending (Bar Chart) */}
          {barChartData.length > 0 && (
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-slate-800">
                  <TrendingUp className="h-5 w-5" />
                  Daily Spending Pattern
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={barChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                    <Bar dataKey="amount" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Expenses List */}
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-slate-800">Recent Expenses</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse flex space-x-4 p-4 bg-gray-100 rounded-lg">
                  <div className="rounded-full bg-gray-300 h-10 w-10"></div>
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : expenses.length === 0 ? (
            <div className="text-center py-8">
              <DollarSign className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-500 mb-2">No expenses yet</p>
              <p className="text-sm text-gray-400">Add your first expense to start tracking your budget</p>
            </div>
          ) : (
            <div className="space-y-3">
              {expenses.map((expense) => {
                const category = EXPENSE_CATEGORIES.find(c => c.value === expense.category);
                return (
                  <div key={expense._id} className="flex items-center justify-between p-4 bg-white/50 rounded-lg border hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-medium"
                        style={{ backgroundColor: category?.color || '#999' }}
                      >
                        {category?.label?.split(' ')[0] || '📝'}
                      </div>
                      <div>
                        <p className="font-medium text-slate-800">{expense.description}</p>
                        <p className="text-sm text-gray-600">
                          {expense.category} 
                          {expense.dayNumber && ` • Day ${expense.dayNumber}`}
                          {expense.notes && ` • ${expense.notes}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-slate-800">
                        ${expense.amount.toLocaleString()}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteExpense(expense._id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default BudgetTracker;