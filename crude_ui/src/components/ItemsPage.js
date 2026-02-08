import React, { useState, useEffect, useCallback } from "react";
import FilterPanel from "./FilterPanel";
import ItemList from "./ItemList";
import { itemsAPI } from "../services/api";

export default function ItemsPage({ user }) {
  const [filters, setFilters] = useState({
    city: "",
    category: "",
    search: "",
    sort: "",
    availability: "",
    subBranch: ""
  });
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch items from backend
  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await itemsAPI.getItems(filters);
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching items:", err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Fetch on filters change
  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // ✅ Handle rent item action
  const handleRentItem = (item) => {
    console.log("🛒 Renting item:", item);
    
    // Check if user is logged in
    if (!user) {
      alert("❌ Please log in to rent items");
      return;
    }

    // Show rental details
    const confirmMessage = `
🛒 RENT ITEM
━━━━━━━━━━━━━━━━━━━━━
📦 Item: ${item.name}
💰 Price: ₹${item.pricePerMonth}/month
🏦 Deposit: ₹${item.deposit || 0}
📍 Location: ${item.city}${item.subBranch ? `, ${item.subBranch}` : ''}

━━━━━━━━━━━━━━━━━━━━━
Continue with rental?
    `.trim();

    if (window.confirm(confirmMessage)) {
      // Option 1: Simple alert confirmation
      alert(`✅ Rental request submitted for "${item.name}"!\n\nOur team will contact you shortly.`);
      
      // Option 2: You can implement actual rental logic here:
      // - Create rental record in backend
      // - Navigate to payment/checkout page
      // - Open a rental confirmation modal
      
      /* Example API call:
      try {
        await rentalsAPI.createRental({
          itemId: item.id,
          userId: user._id,
          pricePerMonth: item.pricePerMonth,
          deposit: item.deposit,
          startDate: new Date(),
          status: 'pending'
        });
        alert("✅ Rental request created successfully!");
        // Optionally navigate to rentals page
        // navigate('/my-rentals');
      } catch (err) {
        console.error("Rental creation failed:", err);
        alert("❌ Failed to create rental request. Please try again.");
      }
      */
    }
  };

  return (
    <div className="container py-4">
      <div className="row g-4">
        {/* Filters */}
        <div className="col-12 col-md-4 col-lg-3">
          <FilterPanel
            filters={filters}
            onFilterChange={setFilters}
            onClearFilters={() =>
              setFilters({ 
                city: "", 
                category: "", 
                search: "", 
                sort: "", 
                availability: "",
                subBranch: ""
              })
            }
          />
        </div>

        {/* Item List */}
        <div className="col-12 col-md-8 col-lg-9">
          <ItemList
            items={items}
            isAdmin={user?.role === "admin"}
            isVendor={user?.role === "vendors"}
            onItemsChange={setItems}
            loading={loading}
            onRentItem={handleRentItem}  // ✅ PASS THE RENT HANDLER
            filters={filters}
          />
        </div>
      </div>
    </div>
  );
}