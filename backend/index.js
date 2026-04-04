require('dotenv').config(); // Load .env variables

var express = require('express');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const cors = require('cors')

var taskRouter = require('./routes/taskRouter')
const dbConn = require('./db/dbConn');

var app = express();

app.use(logger('dev'));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

let origin = 'http://localhost:5173';
console.log('here env', process.env.NODE_ENV, process.env.CLIENT_ORIGIN);
if(process.env.NODE_ENV === 'production') {
    origin = process.env.CLIENT_ORIGIN;
}

app.use(
    cors({
        credentials: true,
        origin
    })
);

app.get('/', function(req, res) {
    res.status(200).send('Working');
  });

app.use('/task', taskRouter);

const PORT = process.env.PORT || 3000;

dbConn().then(() => {
    console.log("Database connected, server starting...");
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});

module.exports = app;