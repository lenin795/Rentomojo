const atlasrouter = require('express').Router();
const dao = require('./contractController');
const mongoose = require('mongoose');
const { tokenVerify, roleVerify } = require('./middleware');

// ✅ GET user's own contracts (authenticated users)
atlasrouter.get('/my', tokenVerify, async(req, res) => {
    try {
        // ✅ Use the actual logged-in user's ID from token
        const userId = req.user._id;
        console.log('🔍 GET /my - userId:', userId);
        console.log('🔍 GET /my - username:', req.user.username);
        
        const contracts = await dao.getUserContracts(userId);
        console.log('📋 Found contracts for user:', contracts.length);
        
        return res.json(contracts);
    } catch (err) {
        console.error('❌ GET /my error:', err);
        return res.status(500).json({ error: err.message });
    }
});

// ✅ CREATE new contract (authenticated users only)
atlasrouter.post('/', tokenVerify, async(req, res) => {
    try {
        console.log('📝 Creating contract for user:', req.user.username);
        console.log('📝 Contract data:', req.body);
        
        const newRecord = {
            ...req.body,
            userId: req.user._id  // ✅ Use actual logged-in user ID
        };
        
        const createdRecord = await dao.createRecord(newRecord);
        console.log('✅ CONTRACT CREATED:', createdRecord);
        
        return res.status(201).json(createdRecord);
    } catch (err) {
        console.error('❌ Contract creation error:', err);
        return res.status(400).json({ error: err.message });
    }
});

// ✅ GET all contracts (admin only)
atlasrouter.get('/', tokenVerify, roleVerify(['admin']), async(req, res) => {
    try {
        console.log('🔍 GET / - Admin fetching all contracts');
        const records = await dao.getAllRecords();
        console.log('📋 Found total contracts:', records.length);
        
        return res.json(records);
    } catch (err) {
        console.error('❌ GET / error:', err);
        return res.status(500).json({ error: err.message });
    }
});

// ✅ UPDATE contract (admin only)
atlasrouter.patch('/:id', tokenVerify, roleVerify(['admin']), async(req, res) => {
    try {
        const id = req.params.id;
        console.log('📝 Updating contract:', id);
        
        const result = await dao.updateRecord(id, req.body);
        
        if (result) {
            console.log('✅ Contract updated');
            return res.json(result);
        }
        
        console.log('❌ Contract not found');
        return res.status(404).json({ message: 'Record not found' });
    } catch (err) {
        console.error('❌ Update error:', err);
        return res.status(400).json({ error: err.message });
    }
});

// ✅ DELETE contract (admin only)
atlasrouter.delete('/:id', tokenVerify, roleVerify(['admin']), async(req, res) => {
    try {
        const id = req.params.id;
        console.log('🗑️ Deleting contract:', id);
        
        const result = await dao.deleteRecord(id);
        
        if (result) {
            console.log('✅ Contract deleted');
            return res.json({ message: 'Contract deleted' });
        }
        
        console.log('❌ Contract not found');
        return res.status(404).json({ message: 'Contract not found' });
    } catch (err) {
        console.error('❌ Delete error:', err);
        return res.status(500).json({ error: err.message });
    }
});

module.exports = atlasrouter;