import React, { useState, useEffect } from "react";
import ItemCard from "./ItemCard";
import EditItemModal from "./EditItemModal";
import DeleteConfirmModal from "./DeleteConfirmModal";
import { itemsAPI } from "../services/api";

export default function ItemList({
  items = [],
  isAdmin = false,
  isVendor = false,
  onItemsChange,
  filters = {},
  loading,
  onRentItem,  // ✅ NEW PROP FOR RENT BUTTON
}) {
  const [localItems, setLocalItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);

  const [selectedItem, setSelectedItem] = useState(null);
  const [showEdit, setShowEdit] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [justCreatedId, setJustCreatedId] = useState(null);

  
  // Keep localItems in sync with parent items
  useEffect(() => {
    setLocalItems(Array.isArray(items) ? items : []);
  }, [items]);

  const { city = "", category = "", search = "", sort = "", availability = "", subBranch = "" } = filters || {};

  // ----------------- Filter & Sort Items -----------------
  useEffect(() => {
    let temp = localItems.filter(item => item != null);

    if (city) {
      temp = temp.filter((item) => item?.city === city);
    }

    if (subBranch) {
      temp = temp.filter((item) => item?.subBranch === subBranch);
    }

    if (category) {
      temp = temp.filter((item) => item?.category === category);
    }

    if (search) {
      const term = search.toLowerCase();
      temp = temp.filter(
        (item) =>
          item?.name?.toLowerCase().includes(term) ||
          item?.description?.toLowerCase().includes(term)
      );
    }

    if (availability !== "") {
      const isAvailable = availability === "true" || availability === true;
      temp = temp.filter((item) => item?.availability === isAvailable);
    }

    if (sort) {
      switch (sort) {
        case "price-asc":
          temp.sort((a, b) => (a?.pricePerMonth || 0) - (b?.pricePerMonth || 0));
          break;
        case "price-desc":
          temp.sort((a, b) => (b?.pricePerMonth || 0) - (a?.pricePerMonth || 0));
          break;
        case "name":
          temp.sort((a, b) => (a?.name || "").localeCompare(b?.name || ""));
          break;
        default:
          break;
      }
    }

    setFilteredItems(temp.filter(item => item != null && item.id != null));
  }, [localItems, city, category, search, sort, availability, subBranch]);

  // ----------------- Modals -----------------
  const openAddModal = () => {
    const defaultId = `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    setSelectedItem({
      id: defaultId,
      name: "",
      category: "",
      pricePerMonth: "",
      deposit: "",
      description: "",
      images: [],
      availability: true,
      city: "",
      subBranch: "",
      condition: "new",
    });
    setIsAdding(true);
    setShowEdit(true);
  };

  const openEditModal = (item) => {
    console.log("Opening edit modal for:", item.name);
    if (!item || (!item._id && !item.id)) {
      alert("Cannot edit: Item data is missing!");
      return;
    }
    setSelectedItem(item);
    setIsAdding(false);
    setShowEdit(true);
  };

  const openDeleteModal = (item) => {
    if (!isAdmin) {
      alert("❌ Vendors are not allowed to delete items");
      return;
    }

    console.log("Opening delete modal for:", item.name);
    setSelectedItem(item);
    setShowDelete(true);
  };

  const closeAllModals = () => {
    setShowEdit(false);
    setShowDelete(false);
    setIsAdding(false);
    setSelectedItem(null);
  };

  // ----------------- Save Item -----------------
  const handleSave = async (itemData) => {
    try {
      console.log("💾 Saving item:", itemData);

      // Validation
      if (!itemData.name || !itemData.category || !itemData.city) {
        alert("❌ Please fill in all required fields (Name, Category, City)");
        return;
      }

      let savedItem;
      const isNewItem = isAdding || !itemData._id;

      if (isNewItem) {
        // CREATE
        console.log("➕ Creating new item");
        savedItem = await itemsAPI.createItem(itemData);
        
        // Add to local state optimistically
        const updatedItems = [...localItems, savedItem];
        onItemsChange(updatedItems);
        
        setJustCreatedId(savedItem.id || savedItem._id);
        
        alert(`✅ Item "${savedItem.name}" created successfully!`);
      } else {
        // UPDATE
        console.log("📝 Updating existing item:", itemData.id || itemData._id);
        savedItem = await itemsAPI.updateItem(itemData.id || itemData._id, itemData);
        
        // Update in local state
        const updatedItems = localItems.map(item => 
          (item.id === savedItem.id || item._id === savedItem._id) ? savedItem : item
        );
        onItemsChange(updatedItems);
        
        alert(`✅ Item "${savedItem.name}" updated successfully!`);
      }

      closeAllModals();

      // Clear loading state after a moment
      setTimeout(() => {
        setJustCreatedId(null);
      }, 2000);

    } catch (err) {
      console.error("❌ Save error:", err);
      alert(`❌ Failed to save item: ${err.message || "Unknown error"}`);
    }
  };

  // ----------------- Delete Item -----------------
  const handleConfirmDelete = async (itemId) => {
    try {
      console.log("🗑️ Deleting item:", itemId);
      
      await itemsAPI.deleteItem(itemId);
      
      // Remove from local state
      const updatedItems = localItems.filter(item => 
        item.id !== itemId && item._id !== itemId
      );
      onItemsChange(updatedItems);
      
      alert("✅ Item deleted successfully!");
      closeAllModals();
    } catch (err) {
      console.error("❌ Delete error:", err);
      alert(`❌ Failed to delete item: ${err.message || "Unknown error"}`);
    }
  };

  // ----------------- Render -----------------
  return (
    <>
      {/* Admin Controls */}
      {isAdmin && (
        <div className="d-flex justify-content-between align-items-center mt-3 gap-2">
          <div className="d-flex gap-2">
            <button 
              className="btn btn-outline-secondary"
              onClick={async () => {
                setIsSyncing(true);
                try {
                  const freshData = await itemsAPI.getItems({});
                  onItemsChange(Array.isArray(freshData) ? freshData : []);
                  alert(`✅ Synced! ${freshData?.length || 0} items`);
                } catch (err) {
                  console.error("Sync failed:", err);
                  alert("❌ Sync failed");
                } finally {
                  setIsSyncing(false);
                }
              }}
            >
              🔄 Sync
            </button>
            
            <button 
              className="btn btn-outline-danger btn-sm"
              onClick={async () => {
                const confirm = window.confirm("Clean up phantom items?");
                if (!confirm) return;
                
                setIsSyncing(true);
                try {
                  const backendItems = await itemsAPI.getItems({});
                  const backendIds = new Set(backendItems.map(item => item.id));
                  const currentItems = [...localItems];
                  const phantomItems = currentItems.filter(item => !backendIds.has(item.id));
                  
                  if (phantomItems.length === 0) {
                    alert("✅ No phantom items found!");
                  } else {
                    onItemsChange(backendItems);
                    alert(`✅ Removed ${phantomItems.length} phantom item(s)`);
                  }
                } catch (err) {
                  console.error("Cleanup failed:", err);
                  alert("❌ Cleanup failed");
                } finally {
                  setIsSyncing(false);
                }
              }}
              title="Remove items that don't exist in backend"
            >
              🧹 Clean Up
            </button>
          </div>
          
          <button className="btn btn-primary" onClick={openAddModal}>
            + Add Item
          </button>
        </div>
      )}

      {/* Vendor Badge */}
      {isVendor && !isAdmin && (
        <div className="alert alert-info mt-3">
          <strong>🏪 Vendor Mode:</strong> You can edit items but cannot create or delete them.
        </div>
      )}

      {/* Loading */}
      {(loading || isSyncing) && (
        <div className="text-center my-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">{isSyncing ? "Syncing..." : "Loading..."}</span>
          </div>
          {isSyncing && <p className="mt-2 text-muted">Syncing with backend...</p>}
        </div>
      )}

      {/* Empty States */}
      {!loading && !isSyncing && localItems.length === 0 && !showEdit && (
        <div className="text-center mt-5 text-body-secondary">
          <p>No items available</p>
        </div>
      )}

      {!loading && !isSyncing && localItems.length > 0 && filteredItems.length === 0 && !showEdit && (
        <div className="text-center mt-5 text-body-secondary">
          <p>No items match your filters</p>
        </div>
      )}

      {/* ✅ ITEMS GRID - PASS onRentItem TO ItemCard */}
      {!loading && !isSyncing && filteredItems.length > 0 && (
        <div className="row g-4 mt-2">
          {filteredItems.map((item) => (
            item && (item._id || item.id) ? (
              <div key={item._id || item.id} className="col-12 col-sm-6 col-lg-4">
                <ItemCard
                  item={item}
                  isAdmin={isAdmin}
                  isVendor={isVendor}
                  onEdit={openEditModal}  // ✅ Now receives item from ItemCard
                  onDelete={openDeleteModal}  // ✅ Now receives item from ItemCard
                  onRentItem={onRentItem}  // ✅ PASS RENT PROP
                  showSyncWarning={false}
                  isLoading={justCreatedId === item.id || justCreatedId === item._id}
                />
              </div>
            ) : null
          ))}
        </div>
      )}

      {/* Modals */}
      <EditItemModal
        show={showEdit}
        item={selectedItem}
        isAdding={isAdding}
        isVendor={isVendor}
        onSave={handleSave}
        onClose={closeAllModals}
      />

      <DeleteConfirmModal
        show={showDelete}
        item={selectedItem}
        onConfirm={handleConfirmDelete}
        onClose={closeAllModals}
      />
    </>
  );
}