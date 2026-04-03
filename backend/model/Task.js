const mongoose = require('mongoose')

const taskSchema = mongoose.Schema({
    //reference for which user created the task, can be used for authorization and filtering tasks by user
    userId: {
        type: mongoose.Schema.Types.ObjectId,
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