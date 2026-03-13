const db = require("../config/db");

exports.getTheatres = function(res){

db.query("SELECT * FROM theatres",function(err,result){

if(err){
res.write(JSON.stringify(err));
}else{
res.write(JSON.stringify(result));
}

res.end();

});

};


exports.addTheatre = function(data,res){

const theatre = JSON.parse(data);

const sql = `
INSERT INTO theatres(name,city,location)
VALUES (?,?,?)
`;

db.query(sql,
[
theatre.name,
theatre.city,
theatre.location
],
function(err,result){

if(err){
res.write(JSON.stringify(err));
}else{
res.write("Theatre Added");
}

res.end();

});

};