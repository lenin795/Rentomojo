const RentalContract = require('./contractSchema');

// ✅ GET all contracts with full population (Admin view)
const getAllRecords = async () => {
    return await RentalContract.find()
        .populate('userId', 'username fullname email role') // User details
        .populate({
            path: 'subscriptionId',
            model: 'Item',
            select: 'id name category pricePerMonth deposit images city condition availability'
        })
        .sort({ createdAt: -1 });
};

// ✅ CREATE new contract
const createRecord = async (newRecord) => {
    const contract = new RentalContract(newRecord);
    await contract.save();
    
    // Populate before returning
    return await RentalContract.findById(contract._id)
        .populate('userId', 'username fullname email')
        .populate({
            path: 'subscriptionId',
            model: 'Item',
            select: 'id name category pricePerMonth deposit images city condition'
        });
};

// ✅ GET user's contracts with item details
const getUserContracts = async (userId) => {
    return await RentalContract.find({ userId })
        .populate('userId', 'username fullname email')
        .populate({
            path: 'subscriptionId',
            model: 'Item',
            select: 'id name category pricePerMonth deposit images city condition availability'
        })
        .sort({ createdAt: -1 });
};

// ✅ UPDATE contract
const updateRecord = async (id, updatedRecord) => {
    try {
        // Try both _id and custom id
        const updated = await RentalContract.findOneAndUpdate(
            { $or: [{ _id: id }, { id: id }] },
            updatedRecord,
            { new: true, runValidators: true }
        )
        .populate('userId', 'username fullname email')
        .populate({
            path: 'subscriptionId',
            model: 'Item',
            select: 'id name category pricePerMonth deposit images city condition'
        });
        
        return updated;
    } catch (err) {
        console.error('❌ Update error:', err);
        return null;
    }
};

// ✅ DELETE contract
const deleteRecord = async (id) => {
    try {
        // Try both _id and custom id
        const deleted = await RentalContract.findOneAndDelete({
            $or: [{ _id: id }, { id: id }]
        });
        
        return deleted;
    } catch (err) {
        console.error('❌ Delete error:', err);
        return null;
    }
};

module.exports = { 
    getAllRecords, 
    getUserContracts, 
    createRecord, 
    updateRecord, 
    deleteRecord 
};