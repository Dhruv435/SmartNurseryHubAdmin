// Path: admin/src/App.jsx

import { useState } from "react";
import AddProductPage from "./pages/AddProductPage";
import PlantListPage from "./pages/PlantListPage";
import UserControl from "./pages/UserControl";
import AdminOrderPage from "./pages/AdminOrdersPage"; // ⬅️ NEW IMPORT: AdminOrderPage

// --- Premium Design System ---
const BLUR_CLASS_HEADER = "backdrop-blur-2xl bg-gradient-to-r from-white/30 via-white/40 to-white/30 border-y border-white/50 shadow-2xl";
const BLUR_CLASS_CARD = "backdrop-blur-xl bg-white/40 border border-white/50 shadow-2xl";
const BUTTON_CLASS_BASE = `px-8 py-3 rounded-2xl font-bold transition-all duration-500 transform hover:scale-105 active:scale-95 shadow-lg`;

export default function App() {
  const [page, setPage] = useState("home");
  const [editingPlantId, setEditingPlantId] = useState(null);

  const handleEdit = (plantId) => {
    setEditingPlantId(plantId);
    setPage("add");
  };

  const handleAddNew = () => {
    setEditingPlantId(null);
    setPage("add");
  };

  const handleBackToList = () => {
    setEditingPlantId(null);
    setPage("list");
  };
  
  // ⬅️ NEW: handleBackToUserList is added for consistency
  const handleBackToUserList = () => {
    setPage("users");
  };
  
  // ⬅️ NEW: handleBackToOrderList is added for consistency
  const handleBackToOrderList = () => {
    setPage("orders");
  };

  const NavButton = ({ targetPage, label, icon }) => (
    <button
      onClick={() => {
        setPage(targetPage);
        setEditingPlantId(null);
      }}
      className={`${BUTTON_CLASS_BASE} flex items-center gap-3 relative overflow-hidden group ${
        page === targetPage 
          ? "bg-gradient-to-r from-emerald-600 to-green-600 text-white shadow-emerald-500/50" 
          : "bg-white/90 text-emerald-700 hover:bg-white shadow-emerald-200/50"
      }`}
    >
      {/* Animated background on hover */}
      <span className="absolute inset-0 bg-gradient-to-r from-emerald-400/20 to-green-400/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></span>
      
      <span className="text-2xl relative z-10 transform group-hover:rotate-12 transition-transform duration-300">{icon}</span>
      <span className="relative z-10 tracking-wide">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col font-sans antialiased relative overflow-hidden">
      
      {/* Animated Gradient Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-100 -z-20"></div>
      
      {/* Animated orbs in background */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute top-20 left-20 w-96 h-96 bg-emerald-300/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-[500px] h-[500px] bg-teal-300/30 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-green-200/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>

      {/* Floating particles effect */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-emerald-400/20 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${15 + Math.random() * 10}s`
            }}
          ></div>
        ))}
      </div>

      {/* Header - Premium Frosted Glass */}
      <header className={`sticky top-0 z-50 p-6 ${BLUR_CLASS_HEADER}`}>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center gap-4 group">
            <div className="text-5xl transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 drop-shadow-2xl">
              🌿
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-emerald-700 via-green-600 to-teal-600 bg-clip-text text-transparent drop-shadow-sm">
                Nursery Admin Portal
              </h1>
              <p className="text-sm text-emerald-600/80 font-semibold tracking-wide">Professional Plant Management</p>
            </div>
          </div>

          {/* Navigation - ORDER BUTTON ADDED HERE */}
          <nav className="flex space-x-4">
            <NavButton targetPage="home" label="Dashboard" icon="🏠" />
            <NavButton targetPage="list" label="Inventory" icon="🌱" />
            <NavButton targetPage="users" label="User Control" icon="👥" /> 
            <NavButton targetPage="orders" label="Admin Orders" icon="📦" /> {/* ⬅️ NEW NAV BUTTON */}
          </nav>
        </div>
      </header>

      {/* Page Body */}
      <main className="flex-grow p-6 md:p-12">
        {page === "add" ? (
          // 1. Add/Edit Product Page
          <AddProductPage 
            editId={editingPlantId} 
            onBackToList={handleBackToList}
          />
        ) : page === "list" ? (
          // 2. Plant Inventory List Page
          <PlantListPage 
            onEdit={handleEdit}
            onAddNew={handleAddNew}
          />
        ) : page === "users" ? ( 
          // 3. User Control Page
          <UserControl 
             onBackToList={handleBackToUserList} 
          />
        ) : page === "orders" ? (
           // 4. ⬅️ NEW: Admin Order Page
          <AdminOrderPage 
             onBackToList={handleBackToOrderList} // Placeholder prop, usually not needed for a list
          />
        ) : (
          /* 5. Home Dashboard Card - Premium Hero Section */
          <div className="max-w-6xl mx-auto">
            <div className={`p-16 rounded-[2.5rem] ${BLUR_CLASS_CARD} text-green-900 flex flex-col justify-center items-center min-h-[75vh] text-center relative overflow-hidden group`}>
              
              {/* Decorative corner accents */}
              <div className="absolute top-0 left-0 w-32 h-32 border-t-4 border-l-4 border-emerald-300/50 rounded-tl-[2.5rem]"></div>
              <div className="absolute bottom-0 right-0 w-32 h-32 border-b-4 border-r-4 border-emerald-300/50 rounded-br-[2.5rem]"></div>
              
              {/* Hero Icon with glow effect */}
              <div className="relative mb-8">
                <div className="absolute inset-0 bg-emerald-400/30 blur-3xl rounded-full animate-pulse"></div>
                <div className="text-[10rem] relative z-10 animate-bounce-slow drop-shadow-2xl transform group-hover:scale-110 transition-transform duration-700">
                  🪴
                </div>
              </div>
              
              <h2 className="text-6xl font-black mb-4 bg-gradient-to-r from-emerald-800 via-green-700 to-teal-700 bg-clip-text text-transparent leading-tight">
                Welcome to Your
                <br />
                <span className="text-7xl">Nursery Dashboard</span>
              </h2>
              
              <p className="text-2xl font-medium text-emerald-700/90 mt-6 max-w-2xl leading-relaxed">
                Manage your entire plant inventory with elegance and precision. 
                Add new products, update listings, and grow your business.
              </p>

              {/* Stats or features */}
              <div className="grid grid-cols-3 gap-8 mt-12 w-full max-w-3xl">
                <div className={`p-6 rounded-2xl ${BLUR_CLASS_CARD} transform hover:scale-105 transition-all duration-300`}>
                  <div className="text-4xl mb-2">📊</div>
                  <div className="text-3xl font-bold text-emerald-700">Analytics</div>
                  <div className="text-sm text-emerald-600 mt-1">Track Growth</div>
                </div>
                <div className={`p-6 rounded-2xl ${BLUR_CLASS_CARD} transform hover:scale-105 transition-all duration-300`}>
                  <div className="text-4xl mb-2">⚡</div>
                  <div className="text-3xl font-bold text-emerald-700">Fast</div>
                  <div className="text-sm text-emerald-600 mt-1">Quick Updates</div>
                </div>
                <div className={`p-6 rounded-2xl ${BLUR_CLASS_CARD} transform hover:scale-105 transition-all duration-300`}>
                  <div className="text-4xl mb-2">🔒</div>
                  <div className="text-3xl font-bold text-emerald-700">Secure</div>
                  <div className="text-sm text-emerald-600 mt-1">Protected Data</div>
                </div>
              </div>
              
              <button
                onClick={() => setPage("list")}
                className={`${BUTTON_CLASS_BASE} mt-12 bg-gradient-to-r from-emerald-600 to-green-600 text-white text-xl px-12 py-4 shadow-emerald-500/50 hover:shadow-emerald-500/70 hover:shadow-2xl group relative overflow-hidden`}
              >
                <span className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-green-400 translate-x-full group-hover:translate-x-0 transition-transform duration-500"></span>
                <span className="relative z-10 flex items-center gap-3">
                  Start Managing Inventory
                  <span className="text-2xl group-hover:translate-x-2 transition-transform duration-300">→</span>
                </span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer - Premium Design */}
      <footer className="p-6 text-center mt-12">
        <div className={`py-4 rounded-2xl ${BLUR_CLASS_HEADER} max-w-4xl mx-auto`}>
          <p className="text-emerald-700/90 font-semibold tracking-wide">
            Nursery Admin Portal © 2025
          </p>
          <p className="text-emerald-600/70 text-sm mt-1">
            Professional Plant Management System
          </p>
        </div>
      </footer>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); opacity: 0.3; }
          50% { transform: translateY(-100px) translateX(50px); opacity: 0.6; }
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
        .animate-float {
          animation: float linear infinite;
        }
        .animate-bounce-slow {
          animation: bounce-slow 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}