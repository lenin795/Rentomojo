import React from "react";

export default function DeleteConfirmModal({ show, item, onConfirm, onClose }) {
  if (!show || !item) return null;

  // ✅ Handle both MongoDB _id and custom id
  const itemId = item.id || item._id;

  return (
    <div className="modal-backdrop-custom">
      <div className="modal d-block" tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header bg-danger text-white">
              <h5 className="modal-title">⚠️ Delete Item</h5>
              <button 
                className="btn-close btn-close-white" 
                onClick={onClose}
                aria-label="Close"
              ></button>
            </div>

            <div className="modal-body">
              <div className="alert alert-warning mb-3">
                <strong>Warning:</strong> This action cannot be undone!
              </div>
              
              <p className="mb-2">
                Are you sure you want to permanently delete:
              </p>
              
              <div className="card">
                <div className="card-body">
                  <h6 className="card-title mb-1">{item.name}</h6>
                  <small className="text-muted">
                    ID: {itemId}
                  </small>
                  {item.city && (
                    <small className="d-block text-muted">
                      📍 {item.city}
                    </small>
                  )}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={() => onConfirm(itemId)}
              >
                🗑️ Delete Permanently
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}