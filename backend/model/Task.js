const mongoose = require('mongoose')

const taskSchema = mongoose.Schema({
    userId: {
        type: String,
        required: true,
        index: true,
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
    },
    status: {
        type: String,
        enum: ['pending', 'completed'],
        default: 'pending'
    },
}, {
    timestamps: true
})

module.exports = mongoose.model('task', taskSchema);