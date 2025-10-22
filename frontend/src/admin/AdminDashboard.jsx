import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import { 
  Users, 
  Coins, 
  Plus, 
  Minus, 
  Shield, 
  User, 
  Calendar, 
  TrendingUp,
  Search,
  Filter,
  MoreVertical,
  Edit3,
  Trash2,
  Gift,
  Tag,
  Eye,
  Copy,
  CheckCircle,
  XCircle,
  Clock,
  Percent
} from 'lucide-react';
import { toast } from 'sonner';
import { SessionManager } from '../utils/sessionManager';
import { UserApi } from '../services/GlobalApi';
import { promoCodeStore } from '../utils/promoCodeStore';
import { userStore } from '../utils/userStore';
import Header from '../components/ui/Header';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [creditAmount, setCreditAmount] = useState('');
  const [creditDescription, setCreditDescription] = useState('');
  const [isAddingCredits, setIsAddingCredits] = useState(false);
  const [activeTab, setActiveTab] = useState('users'); // 'users' or 'promocodes'
  
  // Promo code states
  const [promoCodes, setPromoCodes] = useState([]);
  const [loadingPromoCodes, setLoadingPromoCodes] = useState(false);
  const [showCreatePromo, setShowCreatePromo] = useState(false);
  const [selectedPromoCode, setSelectedPromoCode] = useState(null);
  const [selectedUserForDetails, setSelectedUserForDetails] = useState(null);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [promoFormData, setPromoFormData] = useState({
    code: '',
    name: '',
    description: '',
    credits: '',
    maxUses: '',
    expiresAt: '',
    campaign: '',
    tags: ''
  });
  
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalCredits: 0,
    totalTrips: 0,
    totalPromoCodes: 0,
    activePromoCodes: 0,
    totalPromoUses: 0
  });

  const currentUser = SessionManager.getCurrentUser();

  // Check if user is admin
  const isAdmin = () => {
    // For now, you can manually set admin emails here
    // Later, this should check the user's role from the database
    const adminEmails = [
      'shubhangsimha@gmail.com', // Your admin email
      'admin@travaiq.com'
    ];
    return adminEmails.includes(currentUser?.email);
  };

  useEffect(() => {
    if (!isAdmin()) {
      toast.error('Access denied. Admin privileges required.');
      return;
    }
    
    // Immediate API test to verify connection
    console.log('🔴 ADMIN DASHBOARD: Testing direct API connection...');
    fetch('http://localhost:5000/admin/users')
      .then(response => {
        console.log('🔗 DIRECT API TEST: Response status:', response.status);
        return response.json();
      })
      .then(data => {
        console.log('📊 DIRECT API TEST: Raw backend data:', data);
        console.log('👥 DIRECT API TEST: Number of users from backend:', data.users?.length || 0);
        if (data.users?.[0]) {
          console.log('👤 DIRECT API TEST: First user from backend:', data.users[0]);
        }
      })
      .catch(error => {
        console.error('❌ DIRECT API TEST: Failed:', error);
      });
    
    fetchUsers();
    fetchPromoCodes();
    fetchStats();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      console.log('🔄 ADMIN DASHBOARD: Starting user fetch...');
      console.log('🌐 API Base URL:', window.location.origin);
      console.log('🎯 Expected backend URL: http://localhost:5000');
      
      // Get users from backend API via user store
      const allUsers = await userStore.getAllUsers(true); // Force refresh
      
      console.log('📊 ADMIN DASHBOARD: Fetched users count:', allUsers?.length || 0);
      console.log('👥 ADMIN DASHBOARD: First user sample:', allUsers?.[0] || 'No users');
      console.log('🔍 ADMIN DASHBOARD: All users:', allUsers);
      setUsers(allUsers);
      
      if (allUsers.length > 0) {
        toast.success(`Loaded ${allUsers.length} users from backend`);
      } else {
        toast.info('No users found in database');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users from backend');
      // Set empty array to show "no users" state
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPromoCodes = async () => {
    setLoadingPromoCodes(true);
    try {
      console.log('Fetching promo codes from backend...');
      // Get promo codes from backend API via promo code store
      const allPromoCodes = await promoCodeStore.getAllPromoCodes(true); // Force refresh
      console.log('Fetched promo codes:', allPromoCodes);
      setPromoCodes(allPromoCodes);
      
      if (allPromoCodes.length > 0) {
        toast.success(`Loaded ${allPromoCodes.length} promo codes from backend`);
      } else {
        toast.info('No promo codes found in database');
      }
    } catch (error) {
      console.error('Error fetching promo codes:', error);
      toast.error('Failed to fetch promo codes from backend');
      // Set empty array to show "no promo codes" state
      setPromoCodes([]);
    } finally {
      setLoadingPromoCodes(false);
    }
  };

  const fetchStats = async () => {
    try {
      console.log('Fetching admin statistics from backend...');
      
      // Get user stats from backend via user store
      const userStats = await userStore.getStats();
      
      // Get promo code stats from backend via promo code store
      const promoStats = await promoCodeStore.getPromoCodeStats();
      
      console.log('User stats:', userStats);
      console.log('Promo stats:', promoStats);
      
      setStats({
        ...userStats,
        totalPromoCodes: promoStats.totalCodes || 0,
        activePromoCodes: promoStats.activeCodes || 0,
        totalPromoUses: promoStats.totalRedemptions || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      toast.error('Failed to fetch admin statistics');
    }
  };

  const handleAddCredits = async () => {
    if (!selectedUser || !creditAmount || !creditDescription) {
      toast.error('Please fill all fields');
      return;
    }

    const amount = parseInt(creditAmount);
    if (isNaN(amount) || amount === 0) {
      toast.error('Please enter a valid credit amount');
      return;
    }

    setIsAddingCredits(true);
    try {
      console.log('Updating user credits via backend API...');
      
      // Update user credits via backend API
      const updatedUser = await userStore.addCreditsToUser(
        selectedUser._id, 
        amount, 
        creditDescription, 
        currentUser?.email
      );
      
      console.log('Credit update successful:', updatedUser);
      toast.success(
        `${amount > 0 ? 'Added' : 'Removed'} ${Math.abs(amount)} credits ${amount > 0 ? 'to' : 'from'} ${selectedUser.name}. Updated via backend API.`
      );
      
      // Clear form and refresh data
      setCreditAmount('');
      setCreditDescription('');
      setSelectedUser(null);
      
      // Refresh all data from backend
      await fetchUsers();
      await fetchStats();
    } catch (error) {
      console.error('Error managing credits:', error);
      toast.error(`Failed to update credits: ${error.message}`);
    } finally {
      setIsAddingCredits(false);
    }
  };

  const generatePromoCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPromoFormData({ ...promoFormData, code: result });
  };

  const handleCreatePromoCode = async () => {
    try {
      const requiredFields = ['code', 'name', 'description', 'credits'];
      const missingFields = requiredFields.filter(field => !promoFormData[field]);
      
      if (missingFields.length > 0) {
        toast.error(`Please fill required fields: ${missingFields.join(', ')}`);
        return;
      }

      const credits = parseInt(promoFormData.credits);
      if (isNaN(credits) || credits <= 0) {
        toast.error('Credits must be a positive number');
        return;
      }

      console.log('Creating promo code via backend API...');
      
      // Create promo code via backend API
      const newPromoCode = await promoCodeStore.addPromoCode(promoFormData.code.toUpperCase(), {
        name: promoFormData.name,
        description: promoFormData.description,
        credits: credits,
        maxUses: promoFormData.maxUses ? parseInt(promoFormData.maxUses) : null,
        expiresAt: promoFormData.expiresAt ? new Date(promoFormData.expiresAt) : null,
        campaign: promoFormData.campaign || 'Custom',
        createdBy: currentUser?.email || 'admin@travaiq.com'
      });
      
      console.log('Promo code created successfully:', newPromoCode);
      toast.success(`Promo code "${promoFormData.code}" created successfully via backend API!`);
      
      // Clear form
      setShowCreatePromo(false);
      setPromoFormData({
        code: '',
        name: '',
        description: '',
        credits: '',
        maxUses: '',
        expiresAt: '',
        campaign: '',
        tags: ''
      });
      
      // Refresh data from backend
      await fetchPromoCodes();
      await fetchStats();
    } catch (error) {
      console.error('Error creating promo code:', error);
      toast.error(`Failed to create promo code: ${error.message}`);
    }
  };

  const handleTogglePromoCode = async (promoCode) => {
    try {
      console.log('Toggling promo code status via backend API...');
      
      // Toggle promo code status via backend API
      const updatedPromoCode = await promoCodeStore.togglePromoCode(promoCode._id);
      
      console.log('Promo code toggle successful:', updatedPromoCode);
      toast.success(
        `Promo code "${promoCode.code}" ${promoCode.isActive ? 'deactivated' : 'activated'} via backend API`
      );
      
      // Refresh data from backend
      await fetchPromoCodes();
      await fetchStats();
    } catch (error) {
      console.error('Error toggling promo code:', error);
      toast.error(`Failed to update promo code: ${error.message}`);
    }
  };

  const copyPromoCode = (code) => {
    navigator.clipboard.writeText(code);
    toast.success('Promo code copied to clipboard!');
  };

  const getRemainingUses = (promoCode) => {
    if (!promoCode.maxUses) return 'Unlimited';
    return Math.max(0, promoCode.maxUses - promoCode.currentUses);
  };

  const isPromoExpired = (promoCode) => {
    return promoCode.expiresAt && new Date() > new Date(promoCode.expiresAt);
  };

  const handleToggleUserStatus = async (user) => {
    try {
      console.log('Toggling user status via backend API...');
      
      // Toggle user status via backend API
      const updatedUser = await userStore.toggleUserStatus(user._id);
      
      console.log('User status toggle successful:', updatedUser);
      toast.success(
        `User ${user.name} ${user.isActive ? 'deactivated' : 'activated'} via backend API`
      );
      
      // Refresh all data from backend
      await fetchUsers();
      await fetchStats();
    } catch (error) {
      console.error('Error toggling user status:', error);
      toast.error(`Failed to update user status: ${error.message}`);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredUsers = searchTerm 
    ? users.filter(user => 
        (user.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.email || '').toLowerCase().includes(searchTerm.toLowerCase())
      )
    : users;

  if (!isAdmin()) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full text-center">
            <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h1>
            <p className="text-gray-600">You need administrator privileges to access this page.</p>
            <Button 
              onClick={() => window.history.back()} 
              className="mt-4"
              variant="outline"
            >
              Go Back
            </Button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Shield className="w-8 h-8 text-blue-600" />
              Admin Dashboard
            </h1>
            <p className="text-gray-600 mt-2">Manage users, credits, and system settings</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
            <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div className="ml-3">
                  <p className="text-xs font-medium text-gray-500">Total Users</p>
                  <p className="text-xl font-semibold text-gray-900">{stats.totalUsers}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <User className="w-6 h-6 text-green-600" />
                </div>
                <div className="ml-3">
                  <p className="text-xs font-medium text-gray-500">Active Users</p>
                  <p className="text-xl font-semibold text-gray-900">{stats.activeUsers}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Coins className="w-6 h-6 text-yellow-600" />
                </div>
                <div className="ml-3">
                  <p className="text-xs font-medium text-gray-500">Total Credits</p>
                  <p className="text-xl font-semibold text-gray-900">{stats.totalCredits}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
                <div className="ml-3">
                  <p className="text-xs font-medium text-gray-500">Total Trips</p>
                  <p className="text-xl font-semibold text-gray-900">{stats.totalTrips}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Gift className="w-6 h-6 text-pink-600" />
                </div>
                <div className="ml-3">
                  <p className="text-xs font-medium text-gray-500">Promo Codes</p>
                  <p className="text-xl font-semibold text-gray-900">{stats.totalPromoCodes}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Percent className="w-6 h-6 text-orange-600" />
                </div>
                <div className="ml-3">
                  <p className="text-xs font-medium text-gray-500">Promo Uses</p>
                  <p className="text-xl font-semibold text-gray-900">{stats.totalPromoUses}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="mb-6">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                <button
                  onClick={() => setActiveTab('users')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'users'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Users className="w-4 h-4 inline mr-2" />
                  User Management
                </button>
                <button
                  onClick={() => setActiveTab('promocodes')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'promocodes'
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Gift className="w-4 h-4 inline mr-2" />
                  Promo Codes
                </button>
              </nav>
            </div>
          </div>

          {/* Content based on active tab */}
          {activeTab === 'users' ? (
            /* User Management Section */
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900">User Management</h2>
                <Button onClick={fetchUsers} variant="outline" size="sm">
                  Refresh
                </Button>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center space-x-4">
                <div className="flex-1 relative">
                  <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="Search users by name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button variant="outline" size="sm" className="gap-2">
                  <Filter className="w-4 h-4" />
                  Filter
                </Button>
              </div>
            </div>

            {/* Users Table */}
            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-8 text-center">
                  <div className="animate-spin w-8 h-8 border-2 border-gray-300 border-t-gray-600 rounded-full mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading users...</p>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="p-8 text-center">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">No users found</p>
                  <p className="text-sm text-gray-500">
                    Try adjusting your search criteria or check back later.
                  </p>
                </div>
              ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            User
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Credits
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Trips
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Last Login
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredUsers.map((user) => (
                          <tr key={user._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <img
                                  className="h-10 w-10 rounded-full"
                                  src={user.picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random`}
                                  alt=""
                                />
                                <div className="ml-3">
                                  <div className="text-sm font-medium text-gray-900 flex items-center">
                                    {user.name}
                                    {user.role === 'admin' && (
                                      <Shield className="w-3 h-3 text-blue-500 ml-1" title="Admin" />
                                    )}
                                  </div>
                                  <div className="text-sm text-gray-500">{user.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <Coins className="w-4 h-4 text-yellow-500 mr-1" />
                                <span className="text-sm font-semibold text-gray-900">{user.credits || 0}</span>
                                <span className="text-xs text-gray-500 ml-1">({user.totalCreditsUsed || 0} used)</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {user.tripCount || 0}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex flex-col space-y-1">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  user.isActive 
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {user.isActive ? 'Active' : 'Inactive'}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {formatDate(user.lastLoginAt)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex items-center justify-end space-x-2">
                                {/* View Details Button */}
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => setSelectedUserForDetails(user)}
                                      className="gap-1"
                                    >
                                      <Eye className="w-3 h-3" />
                                      View
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-2xl">
                                    <DialogHeader>
                                      <DialogTitle className="flex items-center gap-2">
                                        <img
                                          className="h-8 w-8 rounded-full"
                                          src={selectedUserForDetails?.picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedUserForDetails?.name || '')}&background=random`}
                                          alt=""
                                        />
                                        {selectedUserForDetails?.name}
                                        {selectedUserForDetails?.role === 'admin' && (
                                          <Shield className="w-4 h-4 text-blue-500" title="Admin" />
                                        )}
                                      </DialogTitle>
                                      <DialogDescription>
                                        Detailed information about this user account.
                                      </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-6">
                                      {/* User Info */}
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <label className="text-sm font-medium text-gray-700">Email</label>
                                          <p className="text-sm text-gray-900">{selectedUserForDetails?.email}</p>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium text-gray-700">Role</label>
                                          <p className="text-sm text-gray-900 capitalize">{selectedUserForDetails?.role}</p>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium text-gray-700">Credits</label>
                                          <p className="text-sm text-gray-900">{selectedUserForDetails?.credits || 0}</p>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium text-gray-700">Total Credits Used</label>
                                          <p className="text-sm text-gray-900">{selectedUserForDetails?.totalCreditsUsed || 0}</p>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium text-gray-700">Total Trips</label>
                                          <p className="text-sm text-gray-900">{selectedUserForDetails?.tripCount || 0}</p>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium text-gray-700">Account Status</label>
                                          <p className={`text-sm font-medium ${
                                            selectedUserForDetails?.isActive ? 'text-green-600' : 'text-red-600'
                                          }`}>
                                            {selectedUserForDetails?.isActive ? 'Active' : 'Inactive'}
                                          </p>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium text-gray-700">Joined</label>
                                          <p className="text-sm text-gray-900">{formatDate(selectedUserForDetails?.createdAt)}</p>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium text-gray-700">Last Login</label>
                                          <p className="text-sm text-gray-900">{formatDate(selectedUserForDetails?.lastLoginAt)}</p>
                                        </div>
                                      </div>

                                      {/* Credit History */}
                                      <div>
                                        <label className="text-sm font-medium text-gray-700 mb-3 block">Credit History</label>
                                        {selectedUserForDetails?.creditHistory?.length > 0 ? (
                                          <div className="max-h-40 overflow-y-auto space-y-2">
                                            {selectedUserForDetails.creditHistory.slice(-5).map((transaction, index) => (
                                              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-md">
                                                <div>
                                                  <p className="text-sm font-medium text-gray-900">{transaction.description}</p>
                                                  <p className="text-xs text-gray-500">{formatDate(transaction.timestamp)}</p>
                                                </div>
                                                <span className={`text-sm font-semibold ${
                                                  transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                                                }`}>
                                                  {transaction.amount > 0 ? '+' : ''}{transaction.amount}
                                                </span>
                                              </div>
                                            ))}
                                          </div>
                                        ) : (
                                          <p className="text-sm text-gray-500">No credit history available.</p>
                                        )}
                                      </div>
                                    </div>
                                  </DialogContent>
                                </Dialog>

                                {/* Manage Credits Button */}
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => setSelectedUser(user)}
                                      className="gap-1"
                                    >
                                      <Coins className="w-3 h-3" />
                                      Credits
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent>
                                    <DialogHeader>
                                      <DialogTitle>Manage Credits for {selectedUser?.name}</DialogTitle>
                                      <DialogDescription>
                                        Add or remove credits from this user's account.
                                      </DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-4">
                                      <div className="bg-gray-50 p-3 rounded-md">
                                        <p className="text-sm text-gray-600">Current Credits: <span className="font-semibold">{selectedUser?.credits || 0}</span></p>
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium text-gray-700">
                                          Credit Amount (use negative numbers to remove credits)
                                        </label>
                                        <Input
                                          type="number"
                                          placeholder="e.g., 5 or -2"
                                          value={creditAmount}
                                          onChange={(e) => setCreditAmount(e.target.value)}
                                        />
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium text-gray-700">
                                          Reason/Description
                                        </label>
                                        <Input
                                          placeholder="e.g., Admin credit adjustment"
                                          value={creditDescription}
                                          onChange={(e) => setCreditDescription(e.target.value)}
                                        />
                                      </div>
                                      <Button
                                        onClick={handleAddCredits}
                                        disabled={isAddingCredits}
                                        className="w-full"
                                      >
                                        {isAddingCredits ? 'Processing...' : 'Update Credits'}
                                      </Button>
                                    </div>
                                  </DialogContent>
                                </Dialog>

                                {/* Toggle Status Button */}
                                <Button
                                  onClick={() => handleToggleUserStatus(user)}
                                  variant={user.isActive ? "outline" : "default"}
                                  size="sm"
                                  className={`gap-1 ${
                                    user.isActive ? 'text-red-600 hover:text-red-700' : 'text-green-600 hover:text-green-700'
                                  }`}
                                >
                                  {user.isActive ? <XCircle className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
                                  {user.isActive ? 'Deactivate' : 'Activate'}
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
            </div>
          </div>
          ) : (
            /* Promo Code Management Section */
            <div className="space-y-6">
              {/* Promo Code Header */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                      <Gift className="w-5 h-5" />
                      Promo Code Management
                    </h2>
                    <div className="flex items-center space-x-3">
                      <Button onClick={fetchPromoCodes} variant="outline" size="sm">
                        Refresh
                      </Button>
                      <Dialog open={showCreatePromo} onOpenChange={setShowCreatePromo}>
                        <DialogTrigger asChild>
                          <Button size="sm" className="gap-2">
                            <Plus className="w-4 h-4" />
                            Create Promo Code
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-lg">
                          <DialogHeader>
                            <DialogTitle>Create New Promo Code</DialogTitle>
                            <DialogDescription>
                              Create a new promotional code to distribute credits to users.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="flex gap-2">
                              <Input
                                placeholder="Enter code (e.g., WELCOME10)"
                                value={promoFormData.code}
                                onChange={(e) => setPromoFormData({ ...promoFormData, code: e.target.value.toUpperCase() })}
                                className="flex-1"
                              />
                              <Button onClick={generatePromoCode} variant="outline" size="sm">
                                Generate
                              </Button>
                            </div>
                            <Input
                              placeholder="Promo name (e.g., Welcome Bonus)"
                              value={promoFormData.name}
                              onChange={(e) => setPromoFormData({ ...promoFormData, name: e.target.value })}
                            />
                            <Input
                              placeholder="Description"
                              value={promoFormData.description}
                              onChange={(e) => setPromoFormData({ ...promoFormData, description: e.target.value })}
                            />
                            <div className="grid grid-cols-2 gap-4">
                              <Input
                                type="number"
                                placeholder="Credits to grant"
                                value={promoFormData.credits}
                                onChange={(e) => setPromoFormData({ ...promoFormData, credits: e.target.value })}
                              />
                              <Input
                                type="number"
                                placeholder="Max uses (optional)"
                                value={promoFormData.maxUses}
                                onChange={(e) => setPromoFormData({ ...promoFormData, maxUses: e.target.value })}
                              />
                            </div>
                            <Input
                              type="datetime-local"
                              placeholder="Expires at (optional)"
                              value={promoFormData.expiresAt}
                              onChange={(e) => setPromoFormData({ ...promoFormData, expiresAt: e.target.value })}
                            />
                            <div className="grid grid-cols-2 gap-4">
                              <Input
                                placeholder="Campaign (optional)"
                                value={promoFormData.campaign}
                                onChange={(e) => setPromoFormData({ ...promoFormData, campaign: e.target.value })}
                              />
                              <Input
                                placeholder="Tags (comma separated)"
                                value={promoFormData.tags}
                                onChange={(e) => setPromoFormData({ ...promoFormData, tags: e.target.value })}
                              />
                            </div>
                            <Button onClick={handleCreatePromoCode} className="w-full">
                              Create Promo Code
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </div>

                {/* Promo Codes Table */}
                <div className="overflow-x-auto">
                  {loadingPromoCodes ? (
                    <div className="p-8 text-center">
                      <div className="animate-spin w-8 h-8 border-2 border-gray-300 border-t-gray-600 rounded-full mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading promo codes...</p>
                    </div>
                  ) : promoCodes.length === 0 ? (
                    <div className="p-8 text-center">
                      <Gift className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-2">No promo codes found</p>
                      <p className="text-sm text-gray-500">
                        Create your first promotional code to start distributing credits.
                      </p>
                    </div>
                  ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Code
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Details
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Credits
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Usage
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Expires
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {promoCodes.map((promoCode) => (
                          <tr key={promoCode._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="flex-shrink-0">
                                  <Tag className="w-5 h-5 text-pink-500" />
                                </div>
                                <div className="ml-3">
                                  <div className="text-sm font-bold text-gray-900 font-mono">{promoCode.code}</div>
                                  <div className="text-sm text-gray-500">{promoCode.campaign || 'No campaign'}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm font-medium text-gray-900">{promoCode.name}</div>
                              <div className="text-sm text-gray-500 max-w-xs truncate">{promoCode.description}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <Coins className="w-4 h-4 text-yellow-500 mr-1" />
                                <span className="text-sm font-semibold text-gray-900">{promoCode.credits}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {promoCode.currentUses} / {promoCode.maxUses || '∞'}
                              </div>
                              <div className="text-xs text-gray-500">
                                {getRemainingUses(promoCode)} remaining
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex flex-col space-y-1">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  !promoCode.isActive
                                    ? 'bg-red-100 text-red-800'
                                    : isPromoExpired(promoCode)
                                    ? 'bg-yellow-100 text-yellow-800'
                                    : 'bg-green-100 text-green-800'
                                }`}>
                                  {!promoCode.isActive ? 'Inactive' : isPromoExpired(promoCode) ? 'Expired' : 'Active'}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {promoCode.expiresAt ? (
                                <div className="flex items-center">
                                  <Clock className="w-4 h-4 mr-1" />
                                  {new Date(promoCode.expiresAt).toLocaleDateString()}
                                </div>
                              ) : (
                                'Never'
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex items-center justify-end space-x-2">
                                <Button
                                  onClick={() => copyPromoCode(promoCode.code)}
                                  variant="outline"
                                  size="sm"
                                  className="gap-1"
                                >
                                  <Copy className="w-3 h-3" />
                                </Button>
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => setSelectedPromoCode(promoCode)}
                                      className="gap-1"
                                    >
                                      <Eye className="w-3 h-3" />
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent>
                                    <DialogHeader>
                                      <DialogTitle>Promo Code Details: {selectedPromoCode?.code}</DialogTitle>
                                    </DialogHeader>
                                    <div className="space-y-4">
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <label className="text-sm font-medium text-gray-700">Code</label>
                                          <p className="text-lg font-mono font-bold">{selectedPromoCode?.code}</p>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium text-gray-700">Credits</label>
                                          <p className="text-lg font-semibold">{selectedPromoCode?.credits}</p>
                                        </div>
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium text-gray-700">Description</label>
                                        <p className="text-sm text-gray-600">{selectedPromoCode?.description}</p>
                                      </div>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <label className="text-sm font-medium text-gray-700">Usage</label>
                                          <p className="text-sm">{selectedPromoCode?.currentUses} / {selectedPromoCode?.maxUses || 'Unlimited'}</p>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium text-gray-700">Created</label>
                                          <p className="text-sm">{selectedPromoCode?.createdAt && new Date(selectedPromoCode.createdAt).toLocaleDateString()}</p>
                                        </div>
                                      </div>
                                    </div>
                                  </DialogContent>
                                </Dialog>
                                <Button
                                  onClick={() => handleTogglePromoCode(promoCode)}
                                  variant={promoCode.isActive ? "outline" : "default"}
                                  size="sm"
                                  className={`gap-1 ${
                                    promoCode.isActive ? 'text-red-600 hover:text-red-700' : 'text-green-600 hover:text-green-700'
                                  }`}
                                >
                                  {promoCode.isActive ? <XCircle className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </>
  );
};

export default AdminDashboard;