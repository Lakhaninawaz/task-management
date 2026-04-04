const Task = require('../model/task');

const addTask = (req, res) => {
    try {
        const { userId, title, description, status } = req.body;
        console.log('Received task data:', req.body);

        if (!userId) {
            return res.status(400).json({ message: 'User id is required' });
        }

        if(!title){
            return res.status(400).json({ message: 'Title is required' });
        }
        const task = new Task({ userId, title, description, status });
        task.save()
        .then((savedTask) => {
            res.status(201).json(savedTask);
        })
        .catch((err) => {
            res.status(500).json({ message: 'Error saving task', error: err });
        });

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error });
    }
}

const getTasks = (req, res) => {
    try {
        const { userId } = req.query;

        if (!userId) {
            return res.status(400).json({ message: 'User id is required' });
        }

        Task.find({ userId }).sort({ createdAt: -1 })
        .then((tasks) => {
            res.status(200).json(tasks);
        })
        .catch((err) => {
            res.status(500).json({ message: 'Error fetching tasks', error: err });
        });

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error });
    }
}

const deleteTask = (req, res) => {
    try {
        const { id, userId } = req.body;

        if (!userId) {
            return res.status(400).json({ message: 'User id is required' });
        }

        Task.findOneAndDelete({ _id: id, userId })
        .then((deletedTask) => {
            if (!deletedTask) {
                return res.status(404).json({ message: 'Task not found' });
            }
            res.status(200).json({ message: 'Task deleted successfully' });
        })
        .catch((err) => {
            res.status(500).json({ message: 'Error deleting task', error: err });
        });

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error });
    }
}

const updateTask = (req, res) => {
    try {
        const { id, userId, ...updateData } = req.body;

        if (!userId) {
            return res.status(400).json({ message: 'User id is required' });
        }

        Task.findOneAndUpdate({ _id: id, userId }, updateData, { new: true })
        .then((updatedTask) => {
            if (!updatedTask) {
                return res.status(404).json({ message: 'Task not found' });
            }
            res.status(200).json(updatedTask);
        })
        .catch((err) => {
            res.status(500).json({ message: 'Error updating task', error: err });
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error });
    }
}

module.exports = { addTask, getTasks, deleteTask, updateTask }