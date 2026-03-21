// controllers/dashboardController.js
const db = require("../config/db");

exports.getDashboardStats = (req, res) => {
  const userName = decodeURIComponent(req.params.userName);

  // total bookings + total spent
  db.query(
    `SELECT COUNT(*) AS total_bookings, COALESCE(SUM(total_amount), 0) AS total_spent
     FROM bookings WHERE user_name = ?`,
    [userName],
    (err, bookingStats) => {
      if (err) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "DB error" }));
        return;
      }

      // movies watched (distinct shows booked)
      db.query(
        `SELECT DISTINCT m.movie_id, m.title, m.genre, m.poster
         FROM bookings b
         JOIN shows s ON b.show_id = s.show_id
         JOIN movies m ON s.movie_id = m.movie_id
         WHERE b.user_name = ?`,
        [userName],
        (err2, moviesWatched) => {
          if (err2) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "DB error movies" }));
            return;
          }

          // favourite genre
          db.query(
            `SELECT m.genre, COUNT(*) AS cnt
             FROM bookings b
             JOIN shows s ON b.show_id = s.show_id
             JOIN movies m ON s.movie_id = m.movie_id
             WHERE b.user_name = ?
             GROUP BY m.genre
             ORDER BY cnt DESC
             LIMIT 1`,
            [userName],
            (err3, genreRows) => {
              if (err3) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ error: "DB error genre" }));
                return;
              }

              // spending by month (chart data)
              db.query(
                `SELECT 
                   DATE_FORMAT(b.booked_at, '%b %Y') AS month,
                   COUNT(*) AS count,
                   SUM(b.total_amount) AS spent
                 FROM bookings b
                 WHERE b.user_name = ?
                 GROUP BY DATE_FORMAT(b.booked_at, '%b %Y')
                 ORDER BY MIN(b.booked_at) ASC
                 LIMIT 6`,
                [userName],
                (err4, chartData) => {
                  if (err4) {
                    res.writeHead(500, { "Content-Type": "application/json" });
                    res.end(JSON.stringify({ error: "DB error chart" }));
                    return;
                  }

                  res.writeHead(200, { "Content-Type": "application/json" });
                  res.end(JSON.stringify({
                    total_bookings:  bookingStats[0].total_bookings,
                    total_spent:     bookingStats[0].total_spent,
                    movies_watched:  moviesWatched,
                    fav_genre:       genreRows[0]?.genre || "—",
                    chart_data:      chartData,
                  }));
                }
              );
            }
          );
        }
      );
    }
  );
};