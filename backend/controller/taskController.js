const Task = require('../model/task');

const addTask = (req, res) => {
    try {
        const { title, description, status} = req.body;
        console.log('Received task data:', req.body);

        if(!title){
            return res.status(400).json({ message: 'Title is required' });
        }
        const task = new Task({ title, description, status });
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
        Task.find()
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
        const { id } = req.body;
        Task.findByIdAndDelete(id)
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
        const { id, ...updateData } = req.body;
        Task.findByIdAndUpdate(id, updateData, { new: true })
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