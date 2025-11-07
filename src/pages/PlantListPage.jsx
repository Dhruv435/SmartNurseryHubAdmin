import { useEffect, useState } from "react";

// --- Premium Design System ---
const BLUR_CLASS_CARD = "backdrop-blur-xl bg-white/40 border border-white/50 shadow-2xl transition-all duration-500 transform hover:scale-[1.02] hover:shadow-3xl hover:-translate-y-1";
const BLUR_CLASS_HEADER = "backdrop-blur-2xl bg-gradient-to-r from-white/30 via-white/40 to-white/30 border-b border-white/50 shadow-2xl";
const BUTTON_BASE_CLASS = "px-5 py-2.5 rounded-xl font-bold transition-all duration-300 transform hover:scale-105 active:scale-95 flex items-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed text-sm";

export default function PlantListPage({ onEdit, onAddNew }) {
    const [plants, setPlants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState(null);
    const [message, setMessage] = useState("");
    const [filter, setFilter] = useState("all"); // all, inStock, outOfStock
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        fetchPlants();
    }, []);

    async function fetchPlants() {
        setLoading(true);
        setMessage("");
        try {
            const res = await fetch("http://localhost:5050/api/plants"); 
            if (!res.ok) throw new Error("Failed to fetch plants");
            
            const data = await res.json();
            setPlants(data);
            setMessage(`✅ Successfully loaded ${data.length} products.`);
            setTimeout(() => setMessage(""), 3000);
        } catch (error) {
            console.error("Error fetching plants:", error);
            setMessage(`❌ Error: ${error.message}. Check server status.`);
        } finally {
            setLoading(false);
        }
    }

    async function handleDelete(id, title) {
        if (!window.confirm(`Are you sure you want to permanently delete "${title}"?`)) {
            return;
        }

        setDeletingId(id);
        setMessage("");
        try {
            const res = await fetch(`http://localhost:5050/api/plants/${id}`, {
                method: "DELETE",
            });
            
            if (!res.ok) throw new Error("Failed to delete product");

            setPlants(prevPlants => prevPlants.filter(plant => plant._id !== id));
            setMessage(`🗑️ "${title}" deleted successfully.`);
            setTimeout(() => setMessage(""), 3000);
        } catch (error) {
            console.error("Error deleting plant:", error);
            setMessage(`❌ Failed to delete: ${error.message}`);
        } finally {
            setDeletingId(null);
        }
    }

    const getImageUrl = (plant) => {
        const base64Data = plant.thumbnail || plant.images?.[0]; 
        return base64Data ? `data:image/png;base64,${base64Data}` : null;
    };

    // Filter and search logic
    const filteredPlants = plants.filter(plant => {
        const matchesFilter = 
            filter === "all" ? true :
            filter === "inStock" ? plant.stock > 0 :
            filter === "outOfStock" ? plant.stock === 0 : true;
        
        const matchesSearch = 
            plant.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            plant.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            plant.subcategory?.toLowerCase().includes(searchTerm.toLowerCase());

        return matchesFilter && matchesSearch;
    });

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-32">
                <div className="relative">
                    <div className="absolute inset-0 bg-emerald-400/30 blur-3xl rounded-full animate-pulse"></div>
                    <div className="text-8xl relative z-10 animate-spin-slow">🌿</div>
                </div>
                <p className="text-2xl font-bold text-emerald-800 mt-8 animate-pulse">Loading inventory...</p>
            </div>
        );
    }

    return (
        <div className="relative">
            {/* Floating background elements */}
            <div className="fixed top-20 right-20 w-64 h-64 bg-emerald-300/20 rounded-full blur-3xl animate-pulse pointer-events-none"></div>
            <div className="fixed bottom-20 left-20 w-72 h-72 bg-teal-300/20 rounded-full blur-3xl animate-pulse pointer-events-none" style={{animationDelay: '1s'}}></div>

            {/* Premium Header */}
            <div className={`sticky top-0 z-40 -mx-8 px-8 py-6 mb-8 ${BLUR_CLASS_HEADER}`}>
                <div className="max-w-7xl mx-auto">
                    {/* Title and Add Button Row */}
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-4">
                            <div className="text-5xl transform hover:scale-110 hover:rotate-12 transition-all duration-300">🌱</div>
                            <div>
                                <h2 className="text-4xl font-black bg-gradient-to-r from-emerald-700 via-green-600 to-teal-600 bg-clip-text text-transparent">
                                    Plant Inventory
                                </h2>
                                <p className="text-sm text-emerald-600/80 font-semibold mt-1">
                                    {filteredPlants.length} of {plants.length} products
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onAddNew}
                            className={`${BUTTON_BASE_CLASS} bg-gradient-to-r from-emerald-600 to-green-600 text-white shadow-emerald-500/50 hover:shadow-emerald-500/70 group relative overflow-hidden`}
                        >
                            <span className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-green-400 translate-x-full group-hover:translate-x-0 transition-transform duration-500"></span>
                            <svg className="w-5 h-5 relative z-10 group-hover:rotate-90 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                            </svg>
                            <span className="relative z-10">Add Product</span>
                        </button>
                    </div>

                    {/* Search and Filter Row */}
                    <div className="flex flex-col sm:flex-row gap-4">
                        {/* Search Bar */}
                        <div className="flex-1 relative group">
                            <input
                                type="text"
                                placeholder="Search plants, categories..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-5 py-3 pl-12 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/70 shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-400 transition-all duration-300 text-emerald-900 placeholder-emerald-500/50 font-medium"
                            />
                            <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-emerald-600 group-focus-within:text-emerald-700 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>

                        {/* Filter Buttons */}
                        <div className="flex gap-2 backdrop-blur-xl bg-white/40 p-1 rounded-2xl border border-white/60 shadow-lg">
                            {[
                                { value: "all", label: "All", icon: "🌿" },
                                { value: "inStock", label: "In Stock", icon: "✅" },
                                { value: "outOfStock", label: "Out", icon: "⚠️" }
                            ].map(({ value, label, icon }) => (
                                <button
                                    key={value}
                                    onClick={() => setFilter(value)}
                                    className={`px-4 py-2 rounded-xl font-bold text-sm transition-all duration-300 flex items-center gap-2 ${
                                        filter === value
                                            ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/50 scale-105"
                                            : "bg-transparent text-emerald-700 hover:bg-white/50"
                                    }`}
                                >
                                    <span>{icon}</span>
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Message Display */}
                    {message && (
                        <div className={`mt-4 px-5 py-3 rounded-xl font-bold text-sm backdrop-blur-xl border shadow-lg animate-slide-down ${
                            message.startsWith("✅") || message.startsWith("🗑️")
                                ? "bg-emerald-100/70 text-emerald-800 border-emerald-300" 
                                : "bg-red-100/70 text-red-800 border-red-300"
                        }`}>
                            {message}
                        </div>
                    )}
                </div>
            </div>

            {/* Product Grid */}
            <div className="max-w-7xl mx-auto px-8">
                {filteredPlants.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="text-8xl mb-6 opacity-50">🔍</div>
                        <h3 className="text-2xl font-bold text-emerald-800 mb-2">No plants found</h3>
                        <p className="text-emerald-600">Try adjusting your search or filters</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-8">
                        {filteredPlants.map((plant) => {
                            const imageUrl = getImageUrl(plant);
                            const isDeleting = deletingId === plant._id;

                            return (
                                <div 
                                    key={plant._id} 
                                    className={`rounded-3xl overflow-hidden ${BLUR_CLASS_CARD} group ${isDeleting ? 'opacity-50 pointer-events-none' : ''}`}
                                >
                                    {/* Image Container with Overlay */}
                                    <div className="relative w-full h-56 bg-gradient-to-br from-emerald-50 to-teal-50 overflow-hidden">
                                        {imageUrl ? (
                                            <>
                                                <img 
                                                    src={imageUrl} 
                                                    alt={plant.title} 
                                                    className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
                                                    onError={(e) => {
                                                        e.target.onerror = null; 
                                                        e.target.src = "https://via.placeholder.com/400?text=Error";
                                                    }}
                                                />
                                                {/* Gradient overlay on hover */}
                                                <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                            </>
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <div className="text-7xl text-emerald-600/50 group-hover:scale-110 transition-transform duration-300">🌱</div>
                                            </div>
                                        )}
                                        
                                        {/* Stock Badge */}
                                        <div className={`absolute top-4 right-4 px-4 py-2 rounded-full font-black text-xs backdrop-blur-xl border shadow-lg ${
                                            plant.stock > 0 
                                                ? 'bg-emerald-500/90 text-white border-emerald-300/50' 
                                                : 'bg-red-500/90 text-white border-red-300/50'
                                        }`}>
                                            {plant.stock > 0 ? `${plant.stock} Available` : 'Out of Stock'}
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="p-5 space-y-3">
                                        <h3 className="text-xl font-black text-emerald-900 truncate group-hover:text-emerald-700 transition-colors" title={plant.title}>
                                            {plant.title}
                                        </h3>
                                        
                                        <div className="flex items-center gap-2">
                                            <span className="px-3 py-1 bg-emerald-100/70 backdrop-blur-xl text-emerald-700 text-xs font-bold rounded-full border border-emerald-200">
                                                {plant.category}
                                            </span>
                                            <span className="px-3 py-1 bg-teal-100/70 backdrop-blur-xl text-teal-700 text-xs font-bold rounded-full border border-teal-200">
                                                {plant.subcategory}
                                            </span>
                                        </div>
                                        
                                        <div className="flex items-baseline gap-3">
                                            <span className="text-3xl font-black bg-gradient-to-r from-emerald-700 to-green-600 bg-clip-text text-transparent">
                                                ₹{parseFloat(plant.price).toFixed(2)}
                                            </span>
                                            {plant.discountPrice > 0 && (
                                                <span className="text-sm text-emerald-500 line-through font-semibold">
                                                    ₹{parseFloat(plant.discountPrice).toFixed(2)}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="p-4 pt-0 flex gap-3">
                                        <button
                                            onClick={() => onEdit(plant._id)}
                                            className={`${BUTTON_BASE_CLASS} bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-emerald-400/50 hover:shadow-emerald-400/70 flex-1 group/btn relative overflow-hidden`}
                                        >
                                            <span className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-green-400 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300"></span>
                                            <svg className="w-4 h-4 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                            </svg>
                                            <span className="relative z-10">Edit</span>
                                        </button>
                                        <button
                                            onClick={() => handleDelete(plant._id, plant.title)}
                                            disabled={isDeleting}
                                            className={`${BUTTON_BASE_CLASS} bg-gradient-to-r from-red-500 to-red-600 text-white shadow-red-400/50 hover:shadow-red-400/70 flex-1 group/btn relative overflow-hidden`}
                                        >
                                            <span className="absolute inset-0 bg-gradient-to-r from-red-400 to-red-500 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300"></span>
                                            {isDeleting ? (
                                                <>
                                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin relative z-10"></div>
                                                    <span className="relative z-10">Deleting...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <svg className="w-4 h-4 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                    <span className="relative z-10">Delete</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <style jsx>{`
                @keyframes spin-slow {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                @keyframes slide-down {
                    from { transform: translateY(-20px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
                .animate-spin-slow {
                    animation: spin-slow 3s linear infinite;
                }
                .animate-slide-down {
                    animation: slide-down 0.3s ease-out;
                }
            `}</style>
        </div>
    );
}