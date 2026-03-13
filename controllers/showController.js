const db = require("../config/db");


// GET ALL SHOWS
// exports.getShows = function(res){

// db.query("SELECT * FROM shows",function(err,result){

// if(err){
// res.write(JSON.stringify(err));
// }else{
// res.write(JSON.stringify(result));
// }

// res.end();

// });

// };



// // GET SHOWS BY MOVIE (IMPORTANT FOR THEATRE LIST PAGE)
// exports.getShowsByMovie = function(movieId,res){

// const sql = `
// SELECT 
// t.name AS theatre,
// t.city,
// t.location,
// s.show_id,
// s.show_time,
// s.ticket_price
// FROM shows s
// JOIN screens sc ON s.screen_id = sc.screen_id
// JOIN theatres t ON sc.theatre_id = t.theatre_id
// WHERE s.movie_id = ?
// ORDER BY t.name
// `;

// db.query(sql,[movieId],function(err,result){

// if(err){
// res.write(JSON.stringify(err));
// }else{
// res.write(JSON.stringify(result));
// }

// res.end();

// });

// };



// // ADD SHOW
// exports.addShow = function(data,res){

// const show = JSON.parse(data);

// const sql = `
// INSERT INTO shows(movie_id,screen_id,show_date,show_time,ticket_price)
// VALUES (?,?,?,?,?)
// `;

// db.query(
// sql,
// [
// show.movie_id,
// show.screen_id,
// show.show_date,
// show.show_time,
// show.ticket_price
// ],
// function(err,result){

// if(err){
// res.write(JSON.stringify(err));
// }else{
// res.write(JSON.stringify({message:"Show Created"}));
// }

// res.end();

// });

// };


exports.getShowsByMovie = function(movieId,city,res){

let sql = `
SELECT 
t.name AS theatre,
t.city,
t.location,
s.show_id,
s.show_time,
s.ticket_price
FROM shows s
JOIN screens sc ON s.screen_id = sc.screen_id
JOIN theatres t ON sc.theatre_id = t.theatre_id
WHERE s.movie_id = ?
`;

let params = [movieId];

if(city){
sql += " AND t.city = ?";
params.push(city);
}

sql += " ORDER BY t.name";

db.query(sql,params,function(err,result){

if(err){
res.write(JSON.stringify(err));
}else{
res.write(JSON.stringify(result));
}

res.end();

});
};