// Path: admin/pages/AdminOrdersPage.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Package, Search, Loader2, Eye, Edit, CheckCircle, Clock, Truck, XCircle } from "lucide-react";

const formatImageUrl = (base64String) => {
    if (!base64String) return null;
    if (base64String.startsWith('data:')) return base64String;
    return `data:image/png;base64,${base64String}`;
};

const StatusBadge = ({ status }) => {
    const statusConfig = {
        'Pending': { icon: Clock, color: 'bg-yellow-100 text-yellow-800', iconColor: 'text-yellow-600' },
        'Processing': { icon: Package, color: 'bg-blue-100 text-blue-800', iconColor: 'text-blue-600' },
        'Shipped': { icon: Truck, color: 'bg-purple-100 text-purple-800', iconColor: 'text-purple-600' },
        'Delivered': { icon: CheckCircle, color: 'bg-green-100 text-green-800', iconColor: 'text-green-600' },
        'Cancelled': { icon: XCircle, color: 'bg-red-100 text-red-800', iconColor: 'text-red-600' }
    };

    const config = statusConfig[status] || statusConfig['Pending'];
    const Icon = config.icon;

    return (
        <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${config.color}`}>
            <Icon className={`w-3 h-3 ${config.iconColor}`} />
            {status}
        </span>
    );
};

export default function AdminOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [filteredOrders, setFilteredOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [editingStatus, setEditingStatus] = useState(null);
    const [newStatus, setNewStatus] = useState('');

    useEffect(() => {
        fetchOrders();
    }, []);

    useEffect(() => {
        filterOrders();
    }, [orders, searchTerm, statusFilter]);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const res = await axios.get('http://localhost:5050/api/orders');
            setOrders(res.data);
        } catch (err) {
            console.error("Failed to fetch orders", err);
            alert("Failed to fetch orders");
        } finally {
            setLoading(false);
        }
    };

    const filterOrders = () => {
        let filtered = [...orders];

        if (statusFilter !== 'All') {
            filtered = filtered.filter(order => order.status === statusFilter);
        }

        if (searchTerm) {
            filtered = filtered.filter(order => 
                order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                order.shipping?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                order.shipping?.email?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        setFilteredOrders(filtered);
    };

    const handleStatusUpdate = async (orderId) => {
        if (!newStatus) {
            alert("Please select a status");
            return;
        }

        try {
            await axios.put(`http://localhost:5050/api/orders/${orderId}/status`, {
                status: newStatus
            });
            
            setEditingStatus(null);
            setNewStatus('');
            fetchOrders();
            
            if (selectedOrder && selectedOrder._id === orderId) {
                const updated = await axios.get(`http://localhost:5050/api/orders/${orderId}`);
                setSelectedOrder(updated.data);
            }
        } catch (err) {
            console.error("Status update failed", err);
            alert(err.response?.data?.message || "Failed to update status");
        }
    };

    const viewOrderDetails = async (orderId) => {
        try {
            const res = await axios.get(`http://localhost:5050/api/orders/${orderId}`);
            setSelectedOrder(res.data);
        } catch (err) {
            console.error("Failed to fetch order details", err);
            alert("Failed to fetch order details");
        }
    };

    const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-8 pb-6 border-b">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center">
                                <Package className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-800">Orders Management</h1>
                                <p className="text-sm text-gray-500">Manage and track all customer orders</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-600">Total Orders</p>
                            <p className="text-3xl font-bold text-blue-600">{orders.length}</p>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search by Order ID, Name, or Email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="All">All Statuses</option>
                                {statuses.map(status => (
                                    <option key={status} value={status}>{status}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Orders List */}
                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                        </div>
                    ) : filteredOrders.length === 0 ? (
                        <div className="text-center py-20">
                            <Package className="w-20 h-20 text-gray-300 mx-auto mb-4" />
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">No orders found</h2>
                            <p className="text-gray-600">Try adjusting your search or filters</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b-2 border-gray-200">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Order ID</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Customer</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Items</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Total</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Date</th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {filteredOrders.map(order => (
                                        <tr key={order._id} className="hover:bg-gray-50">
                                            <td className="px-4 py-4">
                                                <span className="font-mono text-sm text-gray-900">
                                                    #{order._id.slice(-8).toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div>
                                                    <p className="font-medium text-gray-900">{order.shipping?.name}</p>
                                                    <p className="text-sm text-gray-500">{order.shipping?.email}</p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-2">
                                                    <Package className="w-4 h-4 text-gray-400" />
                                                    <span className="text-sm font-medium">{order.items?.length || 0} items</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <span className="font-bold text-green-600">₹{order.total?.toFixed(2)}</span>
                                            </td>
                                            <td className="px-4 py-4">
                                                {editingStatus === order._id ? (
                                                    <div className="flex items-center gap-2">
                                                        <select
                                                            value={newStatus}
                                                            onChange={(e) => setNewStatus(e.target.value)}
                                                            className="px-2 py-1 border border-gray-300 rounded text-sm"
                                                        >
                                                            <option value="">Select...</option>
                                                            {statuses.map(status => (
                                                                <option key={status} value={status}>{status}</option>
                                                            ))}
                                                        </select>
                                                        <button
                                                            onClick={() => handleStatusUpdate(order._id)}
                                                            className="p-1 bg-green-600 text-white rounded hover:bg-green-700"
                                                        >
                                                            <CheckCircle className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setEditingStatus(null);
                                                                setNewStatus('');
                                                            }}
                                                            className="p-1 bg-gray-200 text-gray-600 rounded hover:bg-gray-300"
                                                        >
                                                            <XCircle className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <StatusBadge status={order.status} />
                                                )}
                                            </td>
                                            <td className="px-4 py-4">
                                                <span className="text-sm text-gray-600">
                                                    {new Date(order.createdAt).toLocaleDateString('en-IN')}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => viewOrderDetails(order._id)}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded transition"
                                                        title="View Details"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setEditingStatus(order._id);
                                                            setNewStatus(order.status);
                                                        }}
                                                        className="p-2 text-green-600 hover:bg-green-50 rounded transition"
                                                        title="Edit Status"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Order Details Modal */}
                {selectedOrder && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                            <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-800">
                                            Order #{selectedOrder._id.slice(-8).toUpperCase()}
                                        </h2>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Placed on {new Date(selectedOrder.createdAt).toLocaleString('en-IN')}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => setSelectedOrder(null)}
                                        className="p-2 hover:bg-gray-100 rounded-full transition"
                                    >
                                        <XCircle className="w-6 h-6 text-gray-600" />
                                    </button>
                                </div>
                            </div>

                            <div className="p-6 space-y-6">
                                {/* Status */}
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <p className="text-sm font-semibold text-gray-700 mb-2">Order Status</p>
                                    <StatusBadge status={selectedOrder.status} />
                                </div>

                                {/* Items */}
                                <div>
                                    <h3 className="text-lg font-bold text-gray-800 mb-4">Order Items</h3>
                                    <div className="space-y-3">
                                        {selectedOrder.items?.map((item, idx) => (
                                            <div key={idx} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                                                <img 
                                                    src={formatImageUrl(item.images?.[0] || item.thumbnail)} 
                                                    alt={item.title}
                                                    className="w-20 h-20 object-cover rounded-lg border-2 border-white shadow"
                                                />
                                                <div className="flex-1">
                                                    <p className="font-semibold text-gray-900">{item.title}</p>
                                                    <p className="text-sm text-gray-600">
                                                        Quantity: {item.quantity} × ₹{(item.discountPrice || item.price).toFixed(2)}
                                                    </p>
                                                </div>
                                                <p className="font-bold text-gray-900">
                                                    ₹{((item.discountPrice || item.price) * item.quantity).toFixed(2)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Shipping */}
                                <div className="bg-blue-50 rounded-lg p-4">
                                    <h3 className="text-lg font-bold text-gray-800 mb-3">Shipping Address</h3>
                                    <div className="space-y-1 text-gray-700">
                                        <p className="font-semibold">{selectedOrder.shipping?.name}</p>
                                        <p>{selectedOrder.shipping?.email}</p>
                                        <p>{selectedOrder.shipping?.mobileNumber}</p>
                                        <p className="pt-2">
                                            {selectedOrder.shipping?.address}<br />
                                            {selectedOrder.shipping?.city}
                                            {selectedOrder.shipping?.state && `, ${selectedOrder.shipping?.state}`}
                                            {selectedOrder.shipping?.zip && ` - ${selectedOrder.shipping?.zip}`}
                                        </p>
                                    </div>
                                </div>

                                {/* Total */}
                                <div className="bg-green-50 rounded-lg p-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-xl font-bold text-gray-800">Order Total</span>
                                        <span className="text-3xl font-extrabold text-green-700">
                                            ₹{selectedOrder.total?.toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}