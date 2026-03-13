const db = require("../config/db");

exports.bookTicket = function(data,res){

const booking = JSON.parse(data);

const sql = "INSERT INTO bookings(user_name,show_id,seat_number,total_amount) VALUES (?,?,?,?)";

db.query(sql,
[booking.user_name,booking.show_id,booking.seat_number,booking.total_amount],
function(err,result){

if(err){
res.write(JSON.stringify(err));
}else{
res.write("Ticket Booked");
}

res.end();

});

};

exports.getBookings = function(res){

db.query("SELECT * FROM bookings",function(err,result){

if(err){
res.write(JSON.stringify(err));
}else{
res.write(JSON.stringify(result));
}

res.end();

});

};