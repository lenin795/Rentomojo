import React, { useState } from 'react';
import { Trash2, Edit3, FileText, Calendar, User, DollarSign } from 'lucide-react';

const ContractList = ({ 
  contracts = [], 
  isAdmin = false, 
  onContractsChange, 
  user 
}) => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [contractToDelete, setContractToDelete] = useState(null);

  const getStatusBadge = (contract) => {
    const now = new Date();
    const endDate = new Date(contract.endDate);
    
    if (endDate < now) return 'bg-danger text-white';
    if (new Date(contract.startDate) > now) return 'bg-warning text-dark';
    return 'bg-success text-white';
  };

  const getStatusText = (contract) => {
    const now = new Date();
    const endDate = new Date(contract.endDate);
    const startDate = new Date(contract.startDate);
    
    if (endDate < now) return 'Expired';
    if (startDate > now) return 'Pending';
    return 'Active';
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const handleDelete = (contract) => {
    setContractToDelete(contract);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      // TODO: Call delete API
      console.log('Deleting contract:', contractToDelete._id);
      onContractsChange?.(contracts.filter(c => c._id !== contractToDelete._id));
      setShowDeleteModal(false);
      setContractToDelete(null);
    } catch (error) {
      alert('Failed to delete contract');
    }
  };

  if (!contracts.length) {
    return (
      <div className="text-center py-12">
        <FileText size={64} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          {isAdmin ? 'No contracts yet' : 'No rentals active'}
        </h3>
        <p className="text-gray-500">
          {isAdmin 
            ? 'Contracts will appear here when users rent items'
            : 'Rent an item from the Items tab to see your contracts'
          }
        </p>
      </div>
    );
  }

  return (
    <>
      {/* ADMIN VIEW: Detailed Table */}
      {isAdmin ? (
        <div className="card shadow-sm">
          <div className="card-header bg-primary text-white">
            <h5 className="mb-0">
              <FileText size={20} className="me-2" />
              All Contracts ({contracts.length})
            </h5>
          </div>
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>User</th>
                  <th>Item Details</th>
                  <th>Price</th>
                  <th>Period</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {contracts.map((contract) => (
                  <tr key={contract._id || contract.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <User size={20} className="me-2 text-muted" />
                        <div>
                          <strong>{contract.userId?.username || 'Unknown'}</strong>
                          <br />
                          <small className="text-muted">
                            ID: {contract.userId?._id?.slice(-6) || 'N/A'}
                          </small>
                        </div>
                      </div>
                    </td>
                    
                    <td>
                      <div>
                        <strong>{contract.subscriptionId?.name || 'N/A'}</strong>
                        <br />
                        <small className="text-muted">
                          {contract.subscriptionId?.category || 'N/A'} • 
                          {contract.subscriptionId?.images?.[0] && (
                            <img 
                              src={contract.subscriptionId.images[0]} 
                              alt="Item" 
                              className="rounded-circle ms-2"
                              style={{width: '24px', height: '24px'}}
                            />
                          )}
                        </small>
                      </div>
                    </td>
                    
                    <td>
                      
                      <strong>₹{contract.subscriptionId?.pricePerMonth || 0}/mo</strong>
                      <br />
                      <small className="text-muted">Deposit: ₹{contract.deposit || 0}</small>
                    </td>
                    
                    <td>
                      <Calendar size={16} className="me-1 text-info" />
                      <div>
                        <small>{formatDate(contract.startDate)} - {formatDate(contract.endDate)}</small>
                        <br />
                        <span className="badge bg-light text-dark">
                          {Math.ceil((new Date(contract.endDate) - new Date(contract.startDate)) / (1000 * 60 * 60 * 24))} days
                        </span>
                      </div>
                    </td>
                    
                    <td>
                      <span className={`badge px-3 py-2 fw-semibold ${getStatusBadge(contract)}`}>
                        {getStatusText(contract)}
                      </span>
                    </td>
                    
                    <td>
                      <div className="btn-group btn-group-sm" role="group">
                        <button className="btn btn-outline-primary">
                          <Edit3 size={14} /> Edit
                        </button>
                        <button 
                          className="btn btn-outline-danger"
                          onClick={() => handleDelete(contract)}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* USER VIEW: Contract Cards */
        <div className="row g-4">
          {contracts.map((contract) => (
            <div key={contract._id || contract.id} className="col-md-6 col-lg-4">
              <div className="card h-100 shadow-sm border-0">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <h6 className="card-title mb-2">
                      {contract.subscriptionId?.name || 'Rental Contract'}
                    </h6>
                    <span className={`badge fs-6 px-3 py-2 ${getStatusBadge(contract)}`}>
                      {getStatusText(contract)}
                    </span>
                  </div>
                  
                  <div className="mb-3">
                    <small className="text-muted">Monthly</small>
                    <div className="d-flex align-items-baseline">
                      <span className="h5 mb-0 text-success fw-bold">
                        ₹{contract.subscriptionId?.pricePerMonth || 0}
                      </span>
                      <span className="text-muted ms-1">/month</span>
                    </div>
                    <small className="text-muted">
                      Deposit: ₹{contract.deposit || 0}
                    </small>
                  </div>
                  
                  <hr />
                  
                  <div className="mb-3">
                    <small className="text-muted">Period</small>
                    <div className="d-flex justify-content-between">
                      <span>{formatDate(contract.startDate)}</span>
                      <span>{formatDate(contract.endDate)}</span>
                    </div>
                  </div>
                  
                  {contract.subscriptionId?.images?.[0] && (
                    <img 
                      src={contract.subscriptionId.images[0]} 
                      alt="Rented item" 
                      className="img-fluid rounded shadow-sm"
                      style={{height: '120px', objectFit: 'cover'}}
                    />
                  )}
                </div>
                
                <div className="card-footer bg-transparent border-0">
                  <button className="btn btn-outline-primary w-100 btn-sm">
                    <FileText size={14} className="me-1" /> View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && (
        <div className="modal fade show" style={{display: 'block', backgroundColor: 'rgba(0,0,0,0.5)'}}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Delete Contract?</h5>
                <button 
                  className="btn-close" 
                  onClick={() => setShowDeleteModal(false)}
                />
              </div>
              <div className="modal-body">
                <p>Are you sure you want to delete this contract?</p>
                <p className="text-danger">
                  <strong>{contractToDelete?.subscriptionId?.name}</strong>
                </p>
              </div>
              <div className="modal-footer">
                <button 
                  className="btn btn-secondary" 
                  onClick={() => setShowDeleteModal(false)}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-danger" 
                  onClick={confirmDelete}
                >
                  Delete Contract
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ContractList;
