const mongoose = require('mongoose');

const ContractSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',  // ✅ Reference to User model
        required: true,
        index: true
    },
    subscriptionId: {
        type: mongoose.Schema.Types.ObjectId,  // ✅ Changed to ObjectId
        ref: 'Item',  // ✅ Reference to Item model
        required: true,
        index: true
    },
    deposit: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    startDate: {
        type: Date,
        required: true,
        default: Date.now
    },
    endDate: {
        type: Date,
        required: true,
        validate: {
            validator: function (value) {
                return value > this.startDate;
            },
            message: "End date must be after start date"
        }
    },
    renewalAllowed: {
        type: Boolean,
        default: true
    },
    signatureURL: {
        type: String,
        default: ""
    },
    tdsApplicable: {
        type: Boolean,
        default: false
    },
    status: {
        type: String,
        enum: ['pending', 'active', 'completed', 'cancelled'],
        default: 'pending'
    }
}, {
    timestamps: true
});

// Indexes for better query performance
ContractSchema.index({ userId: 1, createdAt: -1 });
ContractSchema.index({ subscriptionId: 1 });
ContractSchema.index({ startDate: 1, endDate: 1 });

module.exports = mongoose.model("RentalContract", ContractSchema);