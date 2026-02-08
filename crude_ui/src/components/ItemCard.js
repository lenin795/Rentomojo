import React, { useState } from "react";
import { CONDITIONS } from "../utils/constants";

export default function ItemCard({ 
  item, 
  isAdmin = false, 
  isVendor = false, 
  onEdit, 
  onDelete, 
  onRentItem,
  showSyncWarning = false, 
  isLoading = false 
}) {
  const [imageError, setImageError] = useState(false);
  const condition = CONDITIONS.find((c) => c.value === item.condition) || {};

  // ✅ Fallback image that works
  const imageSrc = imageError || !item.images?.[0]
    ? "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='160' viewBox='0 0 300 160'%3E%3Crect fill='%23e9ecef' width='300' height='160'/%3E%3Ctext fill='%236c757d' font-family='Arial' font-size='14' x='50%25' y='50%25' text-anchor='middle' dy='.3em'%3ENo Image%3C/text%3E%3C/svg%3E"
    : item.images[0];

  return (
    <div className={`card h-100 shadow-sm position-relative ${isLoading ? 'opacity-50' : ''}`}>
      {/* Loading Overlay */}
      {isLoading && (
        <div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center bg-white bg-opacity-90" style={{ zIndex: 10 }}>
          <div className="spinner-border text-primary mb-2" role="status">
            <span className="visually-hidden">Syncing...</span>
          </div>
          <small className="text-muted fw-bold">Syncing with backend...</small>
        </div>
      )}
      
      {/* Sync Warning Badge */}
      {showSyncWarning && (
        <div className="position-absolute top-0 end-0 m-2" style={{ zIndex: 5 }}>
          <span className="badge bg-warning text-dark" title="This item may not be synced with the backend">
            ⚠️ Not Synced
          </span>
        </div>
      )}

      {/* Availability Badge */}
      {!showSyncWarning && (
        <div className="position-absolute top-0 end-0 m-2" style={{ zIndex: 5 }}>
          <span className={`badge ${item.availability ? 'bg-success' : 'bg-danger'}`}>
            {item.availability ? '✅ Available' : '❌ Unavailable'}
          </span>
        </div>
      )}

      {/* Image */}
      <img
        src={imageSrc}
        alt={item.name}
        className="card-img-top"
        style={{ height: "160px", objectFit: "cover" }}
        onError={() => setImageError(true)}
      />

      <div className="card-body d-flex flex-column">
        {/* Title */}
        <h5 className="card-title fw-bold text-truncate" title={item.name}>
          {item.name}
        </h5>

        {/* Description */}
        <p className="card-text text-body-secondary small" style={{ 
          overflow: "hidden",
          textOverflow: "ellipsis",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical"
        }}>
          {item.description || "No description available"}
        </p>

        {/* Price & Condition */}
        <div className="d-flex justify-content-between align-items-center mb-2">
          <span className="fw-semibold text-primary h6 mb-0">
            ₹{item.pricePerMonth?.toLocaleString()}/month
          </span>
          <span className={`badge ${condition.bsClass || "bg-secondary"}`}>
            {condition.label || item.condition}
          </span>
        </div>

        {/* Deposit (Admin only) */}
        {isAdmin && item.deposit > 0 && (
          <small className="text-body-secondary d-block mb-1">
            💰 Deposit: ₹{item.deposit?.toLocaleString()}
          </small>
        )}

        {/* City */}
        <small className="text-body-secondary mb-3 d-block">
          📍 {item.city}{item.subBranch ? `, ${item.subBranch}` : ''}
        </small>

        {/* Item ID (Admin only) */}
        {isAdmin && (
          <small className="text-muted mb-3 font-monospace" style={{ fontSize: "0.7rem" }}>
            ID: {item.id || item._id}
          </small>
        )}

        {/* Action Buttons */}
        <div className="mt-auto pt-2">
          {/* ✅ RENT BUTTON - Non-admin/vendor only */}
          {!isAdmin && !isVendor && onRentItem && item.availability && (
            <button 
              className="btn btn-success w-100 mb-2"
              onClick={() => onRentItem(item)}
              disabled={isLoading}
            >
              💰 Rent Now
            </button>
          )}

          {/* ✅ ADMIN/VENDOR BUTTONS */}
          {(isAdmin || isVendor) && (
            <div className="d-grid gap-1">
              <button
                onClick={() => onEdit(item)}
                className="btn btn-outline-primary btn-sm"
                disabled={isLoading}
              >
                ✏️ Edit
              </button>
              {isAdmin && (
                <button
                  onClick={() => onDelete(item)}
                  className="btn btn-outline-danger btn-sm"
                  disabled={isLoading}
                >
                  🗑️ Delete
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}