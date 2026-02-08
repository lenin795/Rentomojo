import React, { useState, useEffect } from 'react';
import { contractAPI } from '../../services/api';

export default function ContractModal({ show, item, user, onClose, onContractCreated }) {
  const [formData, setFormData] = useState({
    subscriptionId: '',
    deposit: 0,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
    renewalAllowed: true
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (item) {
      console.log('📝 Contract Modal - Item:', item);
      
      const itemId = item._id || item.id;
      
      setFormData({
        subscriptionId: itemId,  
        deposit: item.deposit || 0,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
        renewalAllowed: true
      });
      
      console.log('📝 Contract data prepared:', { subscriptionId: itemId, deposit: item.deposit });
    }
  }, [item]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      console.log('📤 Submitting contract:', formData);
      
      const result = await contractAPI.createContract(formData);
      
      console.log('✅ Contract created:', result);
      
      onContractCreated();
      
      alert(`✅ Rental contract created successfully!\n\nItem: ${item.name}\nPeriod: ${formData.startDate} to ${formData.endDate}`);
      
      onClose();
    } catch (error) {
      console.error('❌ Contract creation failed:', error);
      alert(`❌ Failed to create contract: ${error.response?.data?.error || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (!show || !item) return null;

  const calculateDuration = () => {
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const months = Math.floor(days / 30);
    return { days, months };
  };

  const duration = calculateDuration();
  const totalCost = duration.months * (item.pricePerMonth || 0);

  return (
    <div className="modal fade show d-block" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header bg-success text-white">
            <h5 className="modal-title">📝 Create Rental Contract</h5>
            <button 
              type="button"
              className="btn-close btn-close-white" 
              onClick={onClose}
              disabled={loading}
            ></button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="row">
                {/* Item Image */}
                <div className="col-md-4">
                  <img 
                    src={item.images?.[0] || 'https://via.placeholder.com/200'} 
                    alt={item.name} 
                    className="img-fluid rounded shadow-sm mb-3"
                    style={{width: '100%', height: '200px', objectFit: 'cover'}}
                  />
                  <div className="badge bg-primary w-100 p-2">
                    {item.city}{item.subBranch ? `, ${item.subBranch}` : ''}
                  </div>
                </div>
                
                {/* Contract Details */}
                <div className="col-md-8">
                  <h6 className="mb-3 fw-bold">{item.name}</h6>
                  
                  {/* Pricing */}
                  <div className="row mb-3">
                    <div className="col-6">
                      <div className="card bg-light">
                        <div className="card-body p-2">
                          <small className="text-muted d-block">Monthly Rental</small>
                          <div className="text-success fw-bold h5 mb-0">
                            ₹{item.pricePerMonth?.toLocaleString()}/mo
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="card bg-light">
                        <div className="card-body p-2">
                          <small className="text-muted d-block">Deposit</small>
                          <div className="text-warning fw-bold h5 mb-0">
                            ₹{item.deposit?.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Date Selection */}
                  <div className="row mb-3">
                    <div className="col-md-6 mb-2">
                      <label className="form-label fw-semibold">
                        Start Date <span className="text-danger">*</span>
                      </label>
                      <input 
                        type="date" 
                        className="form-control"
                        value={formData.startDate}
                        onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                        min={new Date().toISOString().split('T')[0]}
                        required
                      />
                    </div>
                    <div className="col-md-6 mb-2">
                      <label className="form-label fw-semibold">
                        End Date <span className="text-danger">*</span>
                      </label>
                      <input 
                        type="date" 
                        className="form-control"
                        value={formData.endDate}
                        onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                        min={formData.startDate}
                        required
                      />
                    </div>
                  </div>
                  
                  {/* Rental Summary */}
                  <div className="alert alert-info mb-0">
                    <h6 className="mb-2">📊 Rental Summary</h6>
                    <div className="d-flex justify-content-between mb-1">
                      <span>Duration:</span>
                      <strong>{duration.days} days ({duration.months} months)</strong>
                    </div>
                    <div className="d-flex justify-content-between mb-1">
                      <span>Estimated Cost:</span>
                      <strong className="text-success">₹{totalCost.toLocaleString()}</strong>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span>Refundable Deposit:</span>
                      <strong className="text-warning">₹{item.deposit?.toLocaleString()}</strong>
                    </div>
                    <hr className="my-2"/>
                    <div className="d-flex justify-content-between">
                      <span className="fw-bold">Total Initial Payment:</span>
                      <strong className="text-primary fs-5">
                        ₹{(totalCost + (item.deposit || 0)).toLocaleString()}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-success" 
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Creating...
                  </>
                ) : (
                  '✅ Create Contract'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}