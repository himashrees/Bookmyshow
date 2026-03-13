const db = require("../config/db");

exports.addWatchlist = function(data,res){

const watch = JSON.parse(data);

const sql = "INSERT INTO watchlist(user_name,movie_id) VALUES (?,?)";

db.query(sql,
[watch.user_name,watch.movie_id],
function(err,result){

if(err){
res.write(JSON.stringify(err));
}else{
res.write("Added to Watchlist");
}

res.end();

});

};