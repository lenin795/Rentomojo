const { Items } = require('./model');

// GET all items
const getAllRecords = async () => {
  try {
    return await Items.find().sort({ createdAt: -1 });
  } catch (err) {
    console.error('getAllRecords error:', err);
    throw err;
  }
};

// GET by MongoDB _id
const getById = async (_id) => {
  try {
    return await Items.findById(_id);
  } catch (err) {
    console.error('getById error:', err);
    throw err;
  }
};

// GET by custom id
const getByCustomId = async (id) => {
  try {
    return await Items.findOne({ id });
  } catch (err) {
    console.error('getByCustomId error:', err);
    throw err;
  }
};

// CREATE item
const createRecord = async (data) => {
  try {
    const item = new Items(data);
    return await item.save();
  } catch (err) {
    console.error('createRecord error:', err);
    throw err;
  }
};

// UPDATE item by custom id
const updateRecord = async (id, updatedData) => {
  try {
    return await Items.findOneAndUpdate(
      { id }, 
      updatedData, 
      { new: true, runValidators: true }
    );
  } catch (err) {
    console.error('updateRecord error:', err);
    throw err;
  }
};

// DELETE item by custom id
const deleteRecord = async (id) => {
  try {
    return await Items.findOneAndDelete({ id });
  } catch (err) {
    console.error('deleteRecord error:', err);
    throw err;
  }
};

module.exports = {
  getAllRecords,
  getById,
  getByCustomId,
  createRecord,
  updateRecord,
  deleteRecord
};