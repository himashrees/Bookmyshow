const db = require("../config/db");

// Get all movies
exports.getMovies = function(res){

db.query("SELECT * FROM movies",function(err,result){

if(err){
res.write(JSON.stringify(err));
res.end();
}else{
res.write(JSON.stringify(result));
res.end();
}

});

};


// Add new movie (with poster)
exports.addMovie = function(data,res){

const movie = JSON.parse(data);

const sql = `
INSERT INTO movies(title,genre,language,duration,description,poster)
VALUES (?,?,?,?,?,?)
`;

db.query(sql,
[
movie.title,
movie.genre,
movie.language,
movie.duration,
movie.description,
movie.poster
],
function(err,result){

if(err){
res.write(JSON.stringify(err));
}else{
res.write("Movie Added Successfully");
}

res.end();

});

};


// Delete movie
exports.deleteMovie = function(id,res){

db.query(
"DELETE FROM movies WHERE movie_id=?",
[id],
function(err,result){

if(err){
res.write(JSON.stringify(err));
}else{
res.write("Movie Deleted");
}

res.end();

});

};


// Trending movies (based on bookings)
exports.getTrendingMovies = function(res){

const sql = `
SELECT movies.*, COUNT(bookings.booking_id) AS bookings_count
FROM movies
LEFT JOIN shows ON movies.movie_id = shows.movie_id
LEFT JOIN bookings ON shows.show_id = bookings.show_id
GROUP BY movies.movie_id
ORDER BY bookings_count DESC
LIMIT 5
`;

db.query(sql,function(err,result){

if(err){
res.write(JSON.stringify(err));
}else{
res.write(JSON.stringify(result));
}

res.end();

});

};