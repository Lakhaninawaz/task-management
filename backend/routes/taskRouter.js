const taskController = require('../controller/taskController');
const Router = require('express').Router();

Router.post('/addTask', taskController.addTask);
Router.get('/getTask', taskController.getTasks);
Router.delete('/deleteTask', taskController.deleteTask);
Router.put('/updateTask', taskController.updateTask);

module.exports = Router