const mongoose = require('mongoose');

module.exports = async() => {
    await mongoose.connect(process.env.MONGODB_URI)
    .then(()=>{
        console.log("Connection Successfully");
    }).catch((err)=>{
        console.log(err);
    })
};