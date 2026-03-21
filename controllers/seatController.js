// const db = require("../config/db");

// function autoCreateSeats(showId, callback) {
//   const checkSql = "SELECT COUNT(*) AS count FROM seats WHERE show_id = ?";

//   db.query(checkSql, [showId], (err, result) => {
//     if (err) return callback(err);

//     if (result[0].count > 0) {
//       return callback(null);
//     }

//     const rows = ["A", "B", "C", "D", "E"];
//     const cols = [1, 2, 3, 4, 5];
//     const values = [];

//     rows.forEach((row) => {
//       cols.forEach((col) => {
//         values.push([showId, `${row}${col}`, "available"]);
//       });
//     });

//     const insertSql = "INSERT INTO seats (show_id, seat_number, status) VALUES ?";
//     db.query(insertSql, [values], (insertErr) => {
//       callback(insertErr);
//     });
//   });
// }

// exports.getSeats = (req, res) => {
//   const showId = req.params.showId;

//   autoCreateSeats(showId, (err) => {
//     if (err) {
//       console.error("autoCreateSeats error:", err);
//       res.writeHead(500, { "Content-Type": "application/json" });
//       res.end(JSON.stringify({ error: "Failed to initialize seats" }));
//       return;
//     }

//     const sql = `
//       SELECT seat_id, show_id, seat_number, status
//       FROM seats
//       WHERE show_id = ?
//       ORDER BY seat_number
//     `;

//     db.query(sql, [showId], (queryErr, results) => {
//       if (queryErr) {
//         console.error("getSeats error:", queryErr);
//         res.writeHead(500, { "Content-Type": "application/json" });
//         res.end(JSON.stringify({ error: "Failed to fetch seats" }));
//         return;
//       }
//       res.writeHead(200, { "Content-Type": "application/json" });
//       res.end(JSON.stringify(results));
//     });
//   });
// };


const db = require("../config/db");

function autoCreateSeats(showId, callback) {
  const checkSql = "SELECT COUNT(*) AS count FROM seats WHERE show_id = ?";

  db.query(checkSql, [showId], (err, result) => {
    if (err) return callback(err);

    if (result[0].count > 0) return callback(null);

    /*
      LAYOUT — 200 seats total (like BookMyShow)
      ─────────────────────────────────────────
      RECLINER  : A        — 10 seats  (A1–A10)
      PLATINUM  : B, C     — 20 seats each
      GOLD      : D, E, F  — 20 seats each
      SILVER    : G, H, I, J — 20 seats each
    */

    const layout = [
      { row: "A", seats: 10 },   // RECLINER
      { row: "B", seats: 20 },   // PLATINUM
      { row: "C", seats: 20 },
      { row: "D", seats: 20 },   // GOLD
      { row: "E", seats: 20 },
      { row: "F", seats: 20 },
      { row: "G", seats: 20 },   // SILVER
      { row: "H", seats: 20 },
      { row: "I", seats: 20 },
      { row: "J", seats: 20 },
    ];

    const values = [];

    layout.forEach(({ row, seats }) => {
      for (let col = 1; col <= seats; col++) {
        values.push([showId, `${row}${col}`, "available"]);
      }
    });

    const insertSql = "INSERT INTO seats (show_id, seat_number, status) VALUES ?";
    db.query(insertSql, [values], (insertErr) => {
      callback(insertErr);
    });
  });
}

exports.getSeats = (req, res) => {
  const showId = req.params.showId;

  autoCreateSeats(showId, (err) => {
    if (err) {
      console.error("autoCreateSeats error:", err);
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Failed to initialize seats" }));
      return;
    }

    const sql = `
      SELECT seat_id, show_id, seat_number, status
      FROM seats
      WHERE show_id = ?
      ORDER BY seat_number
    `;

    db.query(sql, [showId], (queryErr, results) => {
      if (queryErr) {
        console.error("getSeats error:", queryErr);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Failed to fetch seats" }));
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(results));
    });
  });
};