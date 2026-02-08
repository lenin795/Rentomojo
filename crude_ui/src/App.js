import React, { useState, useEffect, useCallback } from "react";
import Login from "./pages/Login";
import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import FilterPanel from "./components/FilterPanel";
import ItemList from "./components/ItemList";
import Loading from "./components/Loading";
import ContractList from "./components/Contracts/ContractList";
import ContractModal from "./components/Contracts/ContractModal";
import { itemsAPI, contractAPI } from "./services/api";

export default function App() {
  const [user, setUser] = useState(null);
  const [filters, setFilters] = useState({ city: "", category: "", search: "", sort: "" });
  const [items, setItems] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState('items');
  const [showContractModal, setShowContractModal] = useState(false);
  const [selectedItemForRent, setSelectedItemForRent] = useState(null);

  const { city, category, search, sort } = filters;

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      console.log('🔄 Fetching items:', { city, category });
      const data = await itemsAPI.getItems({ city, category, search, sort });
      console.log('📦 Items loaded:', data?.length || 0);
      setItems(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      console.error('❌ Items error:', err.response?.status || err.message);
      setItems([]);  // Always set something
    } finally {
      setLoading(false);  // ✅ ALWAYS STOP LOADING
    }
  }, [city, category, search, sort]);

  const fetchContracts = useCallback(async () => {
    try {
      console.log('🔄 Fetching contracts...');
      const data = user?.role === 'admin' 
        ? await contractAPI.getAllContracts()
        : await contractAPI.getMyContracts();
      console.log('📋 Contracts loaded:', data?.length || 0);
      setContracts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('❌ Contracts error:', error.response?.status || error.message);
      setContracts([]);
    }
  }, [user?.role]);

  // Load user from localStorage
  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const username = localStorage.getItem("username");
    if (token && role) {
      setUser({ role, username });
    }
  }, []);

  // Fetch data when tab/user changes
  useEffect(() => {
    if (!user) return;
    
    if (activeTab === 'items') {
      fetchItems();
    } else {
      fetchContracts();
    }
  }, [activeTab, user, fetchItems, fetchContracts]);

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setItems([]);
    setContracts([]);
  };

  const handleRentItem = (item) => {
    setSelectedItemForRent(item);
    setShowContractModal(true);
  };

  if (!user) return <Login onLogin={setUser} />;

  return (
    <div className="min-vh-100 bg-light">
      <Header 
        role={user.role} 
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <main className="container-fluid py-4">
        {activeTab === 'items' && (
          <>
            <SearchBar
              searchTerm={filters.search}
              onSearchChange={(val) => setFilters(prev => ({ ...prev, search: val }))}
              onFilterToggle={() => setShowFilters(!showFilters)}
              showFilters={showFilters}
            />
            {showFilters && (
              <FilterPanel
                filters={filters}
                onFilterChange={setFilters}
                onClearFilters={() => setFilters({ city: "", category: "", search: "", sort: "" })}
              />
            )}
            <div className="row">
              <div className="col-12">
                <h2 className="mb-4">
                  📦 Rental Items ({city || 'All Cities'}) 
                  <span className="badge bg-primary ms-2">({items.length})</span>
                </h2>
                {loading ? <Loading /> : (
                  <ItemList
                    items={items}
                    isAdmin={user.role === "admin"}
                    onItemsChange={setItems}
                    filters={filters}
                    onRentItem={handleRentItem}
                  />
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === 'contracts' && (
          <div className="row">
            <div className="col-12">
              <h2 className="mb-4">
                📋 {user.role === 'admin' ? 'All Contracts' : 'My Contracts'} 
                <span className="badge bg-primary ms-2">({contracts.length})</span>
              </h2>
              <p className="text-muted">Debug: {contracts.length} contracts loaded</p>
              <ContractList 
                contracts={contracts}
                isAdmin={user.role === 'admin'}
                onContractsChange={setContracts}
              />
            </div>
          </div>
        )}
      </main>

      <ContractModal
        show={showContractModal}
        item={selectedItemForRent}
        user={user}
        onClose={() => {
          setShowContractModal(false);
          setSelectedItemForRent(null);
        }}
        onContractCreated={fetchContracts}
      />
    </div>
  );
}
