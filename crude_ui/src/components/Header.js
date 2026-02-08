import React from "react";
import { Package, User, LogOut } from "lucide-react";

export default function Header({ role, activeTab, setActiveTab, onLogout }) {
  return (
    <header className="bg-primary text-white shadow-sm">
      <div className="container py-3">
        {/* Top Bar: Logo + Role */}
        <div className="d-flex align-items-center justify-content-between">
          {/* Logo */}
          <div className="d-flex align-items-center gap-3">
            <div className="p-2 bg-white bg-opacity-10 rounded-circle">
              <Package size={24} />
            </div>
            <div>
              <h1 className="h4 mb-1 fw-bold">Rental Hub</h1>
              <small> Rental Platform</small>
            </div>
          </div>

          {/* Role + Logout */}
          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-light text-dark px-3 py-2 fs-6">
              {role || 'Guest'}
            </span>
            <button onClick={onLogout} className="btn btn-outline-light btn-sm">
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>

        {/* Bottom Nav Tabs: Items | Contracts - controlled by parent */}
        <nav className="mt-3">
          <div className="d-flex gap-1 bg-white bg-opacity-10 rounded-pill px-3 py-1">
            <button 
              className={`flex-fill py-2 px-3 rounded-pill border-0 text-white fw-semibold transition-all ${
                activeTab === 'items' 
                  ? 'bg-primary shadow-sm' 
                  : 'bg-transparent hover-bg-primary'
              }`}
              onClick={() => setActiveTab('items')}
            >
              📦 Items
            </button>
            <button 
              className={`flex-fill py-2 px-3 rounded-pill border-0 text-white fw-semibold transition-all ${
                activeTab === 'contracts' 
                  ? 'bg-success shadow-sm' 
                  : 'bg-transparent hover-bg-success'
              }`}
              onClick={() => setActiveTab('contracts')}
            >
              📝 Contracts
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
