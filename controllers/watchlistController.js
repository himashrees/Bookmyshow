// const db = require("../config/db");

// exports.addWatchlist = function(data,res){

// const watch = JSON.parse(data);

// const sql = "INSERT INTO watchlist(user_name,movie_id) VALUES (?,?)";

// db.query(sql,
// [watch.user_name,watch.movie_id],
// function(err,result){

// if(err){
// res.write(JSON.stringify(err));
// }else{
// res.write("Added to Watchlist");
// }

// res.end();

// });

// };

const db = require("../config/db");
/* ADD */
exports.addWatchlist = (body, res) => {

  const data = JSON.parse(body);

  const { user_name, movie_id } = data;

  const checkQuery =
    "SELECT * FROM watchlist WHERE user_name=? AND movie_id=?";

  db.query(checkQuery, [user_name, movie_id], (err, result) => {

    if (result.length > 0) {
      res.end(JSON.stringify({ message: "Already exists" }));
      return;
    }

    const insertQuery =
      "INSERT INTO watchlist(user_name, movie_id) VALUES (?, ?)";

    db.query(insertQuery, [user_name, movie_id], () => {
      res.end(JSON.stringify({ message: "Added" }));
    });

  });
};


/* GET */
exports.getWatchlist = (username, res) => {

  const query = `
    SELECT m.*
    FROM movies m
    JOIN watchlist w ON m.movie_id = w.movie_id
    WHERE w.user_name = ?
  `;

  db.query(query, [username], (err, result) => {
    res.end(JSON.stringify(result));
  });
};


/* REMOVE */
exports.removeWatchlist = (body, res) => {

  const data = JSON.parse(body);

  const { user_name, movie_id } = data;

  const query =
    "DELETE FROM watchlist WHERE user_name=? AND movie_id=?";

  db.query(query, [user_name, movie_id], () => {
    res.end(JSON.stringify({ message: "Removed" }));
  });
};