const router = require('express').Router();
const db = require('./atlasdao');
const { Items } = require('./model');
const { tokenVerify, roleVerify } = require('./middleware');

router.get('/', async (req, res) => {
  try {
    console.log('🔍 GET /db - Fetching all items');
    const records = await db.getAllRecords();
    console.log(`✅ Found ${records.length} items`);
    res.json(records);  
  } catch (err) {
    console.error('❌ GET /db error:', err);
    res.status(500).json({ error: 'Failed to fetch items' });
  }
});


router.post('/', tokenVerify, roleVerify(['vendors','admin']), async (req, res) => {
  try {
    const { name, city, deposit, category, pricePerMonth, description, images, availability, condition, subBranch } = req.body;
    
    
    if (!name || !city || !category) {
      return res.status(400).json({ error: 'Missing required fields: name, city, category' });
    }

    const id = `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const exists = await db.getByCustomId(id);
    if (exists) {
      return res.status(400).json({ error: 'Item ID conflict, please try again' });
    }

    const item = await db.createRecord({
      id,
      name,
      city,
      deposit: Number(deposit) || 0,
      category,
      pricePerMonth: Number(pricePerMonth) || 0,
      description: description || '',
      images: images || [],
      availability: availability !== undefined ? availability : true,
      condition: condition || 'new',
      subBranch: subBranch || '',
      createdBy: req.user._id,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    console.log('✅ Item created:', item.id);
    res.status(201).json(item);
  } catch (err) {
    console.error('❌ POST error:', err);
    res.status(500).json({ error: err.message || 'Failed to create item' });
  }
});


router.patch('/:id', tokenVerify, async (req, res) => {
  try {
    const item = await db.getByCustomId(req.params.id);
    
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    
    if (req.user.role !== 'admin' && item.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Unauthorized: You can only edit your own items' });
    }

    
    const updateData = {
      ...req.body,
      updatedAt: new Date()
    };

    delete updateData.id;  
    delete updateData._id;  
    delete updateData.createdBy;  // Creator cannot be changed
    delete updateData.createdAt;  // Creation date cannot be changed

    const updated = await db.updateRecord(req.params.id, updateData);
    
    console.log('✅ Item updated:', updated.id);
    res.json(updated);
  } catch (err) {
    console.error('❌ PATCH error:', err);
    res.status(500).json({ error: err.message || 'Failed to update item' });
  }
});

// ✅ DELETE - Delete item (Admin only)
router.delete('/:id', tokenVerify, roleVerify(['admin']), async (req, res) => {
  try {
    const item = await db.getByCustomId(req.params.id);
    
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    await db.deleteRecord(req.params.id);
    
    console.log('✅ Item deleted:', req.params.id);
    res.json({ message: 'Item deleted successfully', id: req.params.id });
  } catch (err) {
    console.error('❌ DELETE error:', err);
    res.status(500).json({ error: err.message || 'Failed to delete item' });
  }
});

// ✅ GET single item by ID (Public)
router.get('/:id', async (req, res) => {
  try {
    const item = await db.getByCustomId(req.params.id);
    
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json(item);
  } catch (err) {
    console.error('❌ GET /:id error:', err);
    res.status(500).json({ error: 'Failed to fetch item' });
  }
});

module.exports = router;