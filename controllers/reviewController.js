const db = require("../config/db");


// ADD REVIEW
exports.addReview = function(data,res){

const review = JSON.parse(data);

const sql = `
INSERT INTO reviews(movie_id,user_name,rating,comment)
VALUES (?,?,?,?)
`;

db.query(sql,
[review.movie_id,review.user_name,review.rating,review.comment],
function(err,result){

if(err){
res.write(JSON.stringify(err));
}else{
res.write(JSON.stringify({message:"Review Added"}));
}

res.end();

});

};



// GET REVIEWS FOR A MOVIE
exports.getReviews = function(movieId,res){

const sql = `
SELECT *
FROM reviews
WHERE movie_id=?
ORDER BY review_id DESC
`;

db.query(sql,[movieId],function(err,result){

if(err){
res.write(JSON.stringify(err));
}else{
res.write(JSON.stringify(result));
}

res.end();

});

};