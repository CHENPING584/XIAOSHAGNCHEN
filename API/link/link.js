const mysql = require('mysql')
const util = require('util')
const config = require('../config.js')


const db = mysql.createPool(config);
db.on("connection", connection => {
    connection.on("error", err => {
        console.error(new Date(), "MySQL error", err.code);
    });
    connection.on("close", err => {
        console.error(new Date(), "MySQL close", err);
    });
});
db.queryAsync = util.promisify(db.query).bind(db);
module.exports = db;




