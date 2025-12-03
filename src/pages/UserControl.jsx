// Path: admin/src/pages/UserControl.jsx
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { 
  User, Trash2, Loader2, RefreshCw, AlertTriangle, 
  CheckCircle, Mail, Phone, MapPin, ChevronDown, ChevronUp
} from "lucide-react";

const API_URL = "http://localhost:5050/api/users";

// ❌ REMOVED: getAdminToken function

// Enhanced User Card
const UserCard = React.memo(({ user, onDelete, expanded, onToggleExpand }) => {
    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 transition duration-300 hover:shadow-xl overflow-hidden">
            <div className="p-6 flex items-center justify-between">
                <div className="flex items-center space-x-4 flex-1">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-full flex items-center justify-center">
                        <User className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                        <p className="text-lg font-semibold text-gray-800">{user.username}</p> 
                        <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                            <Mail className="w-4 h-4" />
                            {user.email}
                        </div>
                        {user.mobileNumber && (
                            <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                <Phone className="w-4 h-4" />
                                {user.mobileNumber}
                            </div>
                        )}
                        <p className="text-xs text-gray-400 mt-2">ID: {user._id}</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-2">
                    {user.address && user.address.address && (
                        <button
                            onClick={() => onToggleExpand(user._id)}
                            className="p-3 bg-emerald-100 text-emerald-700 rounded-full hover:bg-emerald-200 transition duration-200"
                            aria-label="Toggle address details"
                            title="View Address"
                        >
                            {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                    )}
                    
                    <button 
                        onClick={() => onDelete(user._id, user.username)} 
                        className="p-3 bg-red-500 text-white rounded-full hover:bg-red-600 transition duration-200 shadow-md"
                        aria-label={`Delete user ${user.username}`}
                        title="Delete User"
                    >
                        <Trash2 className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {expanded && user.address && user.address.address && (
                <div className="px-6 pb-6 pt-2 border-t border-gray-100 bg-gradient-to-br from-emerald-50 to-green-50">
                    <div className="flex items-center gap-2 mb-3 text-emerald-700 font-semibold">
                        <MapPin className="w-5 h-5" />
                        <h3>Shipping Address</h3>
                    </div>
                    <div className="space-y-2 text-sm text-gray-700">
                        <p><span className="font-medium">Name:</span> {user.address.name || 'N/A'}</p>
                        <p><span className="font-medium">Phone:</span> {user.address.mobileNumber || 'N/A'}</p>
                        <p><span className="font-medium">Address:</span> {user.address.address}</p>
                        <p><span className="font-medium">City:</span> {user.address.city}</p>
                        {user.address.state && (
                            <p><span className="font-medium">State:</span> {user.address.state}</p>
                        )}
                        {user.address.country && (
                            <p><span className="font-medium">Country:</span> {user.address.country}</p>
                        )}
                        <p><span className="font-medium">ZIP:</span> {user.address.zip}</p>
                        {user.address.latitude && user.address.longitude && (
                            <p className="text-xs text-gray-500 mt-2">
                                📍 Location: {user.address.latitude.toFixed(6)}, {user.address.longitude.toFixed(6)}
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
});

// Main UserControl Component
export default function UserControl() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [deletionStatus, setDeletionStatus] = useState({ 
        id: null, 
        loading: false, 
        success: false, 
        error: null 
    });
    const [expandedUsers, setExpandedUsers] = useState(new Set());

    const handleToggleExpand = useCallback((userId) => {
        setExpandedUsers(prev => {
            const newSet = new Set(prev);
            if (newSet.has(userId)) {
                newSet.delete(userId);
            } else {
                newSet.add(userId);
            }
            return newSet;
        });
    }, []);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        setError(null);
        
        // ❌ REMOVED: Token check and retrieval
        
        try {
            console.log("Fetching users from:", API_URL);
            
            // 🔑 MODIFIED: Removed Authorization Header
            const response = await axios.get(API_URL);
            
            console.log(`Successfully fetched ${response.data.length} users`);
            
            if (Array.isArray(response.data)) {
                setUsers(response.data);
            } else {
                throw new Error("Invalid response format");
            }
           
        } catch (err) {
            console.error("Fetch users error:", err);
            // 🔑 MODIFIED: Simplified error message since no token is used
            const errorMessage = err.response?.data?.message || err.message || "Failed to fetch users (Check if server is running)";
            setError(errorMessage);
            setUsers([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleDeleteUser = async (userId, userName) => {
        const confirmed = window.confirm(
            `⚠️ Are you sure you want to permanently delete user: ${userName}?\n\nThis action cannot be undone.`
        );
        
        if (!confirmed) return;

        // ❌ REMOVED: Token check
        
        setDeletionStatus({ 
            id: userId, 
            loading: true, 
            success: false, 
            error: null 
        });

        try {
            console.log(`Deleting user ${userId}...`);
            
            // 🔑 MODIFIED: Removed Authorization Header
            await axios.delete(`${API_URL}/${userId}`);
            
            console.log(`User ${userId} deleted successfully`);
            
            setUsers(prevUsers => prevUsers.filter(user => user._id !== userId));
            
            setDeletionStatus({ 
                id: userId, 
                loading: false, 
                success: true, 
                error: null 
            });
            
            setTimeout(() => {
                setDeletionStatus({ 
                    id: null, 
                    loading: false, 
                    success: false, 
                    error: null 
                });
            }, 3000);

        } catch (err) {
            console.error("Delete user error:", err);
            
            const errorMessage = err.response?.data?.message || err.message || "Failed to delete user";
                
            setDeletionStatus({ 
                id: userId, 
                loading: false, 
                success: false, 
                error: errorMessage
            });
            
            setTimeout(() => {
                setDeletionStatus({ 
                    id: null, 
                    loading: false, 
                    success: false, 
                    error: null 
                });
            }, 5000);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-6xl mx-auto space-y-8 p-6 bg-white rounded-3xl shadow-2xl border border-gray-100">
                <div className="border-b pb-6">
                    <h2 className="text-4xl font-black text-emerald-800 mb-2">
                        User Management Console
                    </h2>
                    <p className="text-gray-600">View and manage all registered users (Authorization Disabled)</p>
                </div>

                <div className="flex flex-wrap justify-between items-center pb-4 border-b bg-gradient-to-r from-emerald-50 to-green-50 -mx-6 px-6 py-4">
                    <div className="flex items-center gap-6">
                        <div>
                            <p className="text-sm text-gray-600">Total Users</p>
                            <p className="text-3xl font-bold text-emerald-600">{users.length}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">With Addresses</p>
                            <p className="text-3xl font-bold text-emerald-600">
                                {users.filter(u => u.address && u.address.address).length}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={fetchUsers}
                        disabled={loading}
                        className={`flex items-center gap-2 px-5 py-3 rounded-lg font-semibold transition shadow-md ${
                            loading 
                                ? 'bg-gray-400 text-white cursor-not-allowed' 
                                : 'bg-emerald-600 text-white hover:bg-emerald-700'
                        }`}
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        {loading ? 'Refreshing...' : 'Refresh'}
                    </button>
                </div>
                
                {loading && users.length === 0 ? (
                    <div className="flex justify-center items-center py-16 bg-emerald-50 rounded-xl">
                        <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mr-3" />
                        <p className="text-lg text-emerald-700 font-medium">Loading user data...</p>
                    </div>
                ) : error ? (
                    <div className="p-6 bg-red-100 text-red-700 rounded-lg flex items-start space-x-3 shadow-sm">
                        <AlertTriangle className="w-6 h-6 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="font-bold mb-1">Error Loading Users</p>
                            <p className="text-sm">{error}</p>
                            <button
                                onClick={fetchUsers}
                                className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm font-medium"
                            >
                                Try Again
                            </button>
                        </div>
                    </div>
                ) : users.length === 0 ? (
                    <div className="p-16 bg-gray-50 text-gray-500 rounded-xl text-center">
                        <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p className="text-xl font-medium">No users found in the database</p>
                        <p className="text-sm mt-2">Users will appear here once they sign up</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {users.map((user) => (
                            <div key={user._id} className="relative">
                                <UserCard 
                                    user={user} 
                                    onDelete={handleDeleteUser}
                                    expanded={expandedUsers.has(user._id)}
                                    onToggleExpand={handleToggleExpand}
                                />
                                
                                {deletionStatus.id === user._id && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-white/95 rounded-xl backdrop-blur-sm z-10">
                                        {deletionStatus.loading && (
                                            <div className="flex items-center text-emerald-600 font-bold px-6 py-3 bg-white rounded-lg shadow-lg border-2 border-emerald-200">
                                                <Loader2 className="w-5 h-5 animate-spin mr-2" /> 
                                                Deleting user...
                                            </div>
                                        )}
                                        {deletionStatus.success && (
                                            <div className="flex items-center text-green-600 font-bold px-6 py-3 bg-white rounded-lg shadow-lg border-2 border-green-200">
                                                <CheckCircle className="w-5 h-5 mr-2" /> 
                                                User deleted successfully!
                                            </div>
                                        )}
                                        {deletionStatus.error && (
                                            <div className="flex flex-col items-center text-red-600 font-bold px-6 py-3 bg-white rounded-lg shadow-lg border-2 border-red-200 max-w-md">
                                                <div className="flex items-center">
                                                    <AlertTriangle className="w-5 h-5 mr-2" /> 
                                                    Delete Failed
                                                </div>
                                                <p className="text-sm font-normal mt-2 text-center">
                                                    {deletionStatus.error}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}