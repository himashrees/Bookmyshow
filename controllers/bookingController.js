

// const db = require("../config/db");
// const { pushNotification } = require("./notificationController");

// exports.bookTicket = (req, res) => {

//   const { user_name, show_id, seat_number, total_amount } = req.body;

//   if (!user_name || !show_id || !seat_number || !total_amount) {
//     res.writeHead(400, { "Content-Type": "application/json" });
//     res.end(JSON.stringify({ error: "Missing required fields" }));
//     return;
//   }

//   const checkSql = `
//   SELECT status FROM seats
//   WHERE show_id = ? AND seat_number = ?
//   `;

//   db.query(checkSql, [show_id, seat_number], (err, results) => {

//     if (err) {
//       res.writeHead(500, { "Content-Type": "application/json" });
//       res.end(JSON.stringify({ error: "DB error while checking seat" }));
//       return;
//     }

//     if (results.length === 0) {
//       res.writeHead(404, { "Content-Type": "application/json" });
//       res.end(JSON.stringify({ error: "Seat not found" }));
//       return;
//     }

//     if (results[0].status === "booked") {
//       res.writeHead(409, { "Content-Type": "application/json" });
//       res.end(JSON.stringify({ error: `Seat ${seat_number} already booked` }));
//       return;
//     }

//     const insertSql = `
//     INSERT INTO bookings (user_name, show_id, seat_number, total_amount)
//     VALUES (?, ?, ?, ?)
//     `;

//     db.query(insertSql, [user_name, show_id, seat_number, total_amount], (insertErr) => {

//       if (insertErr) {
//         console.error("Insert error:", insertErr);
//         res.writeHead(500, { "Content-Type": "application/json" });
//         res.end(JSON.stringify({ error: "Booking insert failed" }));
//         return;
//       }

//       const updateSql = `
//       UPDATE seats
//       SET status = 'booked'
//       WHERE show_id = ? AND seat_number = ?
//       `;

//       db.query(updateSql, [show_id, seat_number], (updateErr) => {

//         if (updateErr) {
//           console.error("Seat update error:", updateErr);
//           res.writeHead(500, { "Content-Type": "application/json" });
//           res.end(JSON.stringify({ error: "Seat status update failed" }));
//           return;
//         }

//         // ── 🔔 TRIGGER NOTIFICATIONS ──
//         pushNotification(
//           user_name,
//           "booking",
//           "🎟 Booking Confirmed!",
//           `Seat ${seat_number} booked successfully. Enjoy your show!`
//         );

//         pushNotification(
//           user_name,
//           "reminder",
//           "⏰ Show Starting Soon",
//           `Don't forget! Your show is coming up. Arrive 15 mins early.`
//         );

//         // ── RESPOND ──
//         res.writeHead(200, { "Content-Type": "application/json" });
//         res.end(JSON.stringify({
//           success: true,
//           message: `Seat ${seat_number} booked successfully`,
//         }));

//       });
//     });
//   });
// };




// const db = require("../config/db");
// const { pushNotification } = require("./notificationController");

// exports.bookTicket = (req, res) => {

//   const { user_name, show_id, seat_number, total_amount } = req.body;

//   if (!user_name || !show_id || !seat_number || !total_amount) {
//     res.writeHead(400, { "Content-Type": "application/json" });
//     res.end(JSON.stringify({ error: "Missing required fields" }));
//     return;
//   }

//   db.query(
//     "SELECT status FROM seats WHERE show_id = ? AND seat_number = ?",
//     [show_id, seat_number],
//     (err, results) => {
//       if (err) { res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: "DB error while checking seat" })); return; }
//       if (results.length === 0) { res.writeHead(404, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: "Seat not found" })); return; }
//       if (results[0].status === "booked") { res.writeHead(409, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: `Seat ${seat_number} already booked` })); return; }

//       db.query(
//         "INSERT INTO bookings (user_name, show_id, seat_number, total_amount) VALUES (?, ?, ?, ?)",
//         [user_name, show_id, seat_number, total_amount],
//         (insertErr) => {
//           if (insertErr) { console.error("Insert error:", insertErr); res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: "Booking insert failed" })); return; }

//           db.query(
//             "UPDATE seats SET status = 'booked' WHERE show_id = ? AND seat_number = ?",
//             [show_id, seat_number],
//             (updateErr) => {
//               if (updateErr) { console.error("Seat update error:", updateErr); res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: "Seat status update failed" })); return; }

//               pushNotification(user_name, "booking", "🎟 Booking Confirmed!", `Seat ${seat_number} booked successfully. Enjoy your show!`);
//               pushNotification(user_name, "reminder", "⏰ Show Starting Soon", `Don't forget! Your show is coming up. Arrive 15 mins early.`);

//               res.writeHead(200, { "Content-Type": "application/json" });
//               res.end(JSON.stringify({ success: true, message: `Seat ${seat_number} booked successfully` }));
//             }
//           );
//         }
//       );
//     }
//   );
// };

// // ── GET /dashboard-stats/:userName ──
// exports.getDashboardStats = (req, res) => {
//   const userName = decodeURIComponent(req.url.split("/dashboard-stats/")[1]);

//   db.query(
//     "SELECT COUNT(*) AS total_bookings, SUM(total_amount) AS total_spent FROM bookings WHERE user_name = ?",
//     [userName],
//     (err, statsRows) => {
//       if (err) { res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: "Failed" })); return; }

//       db.query(
//         `SELECT DISTINCT m.title, m.genre, m.poster, m.movie_id, b.total_amount, s.show_date
//          FROM bookings b
//          JOIN shows s ON b.show_id = s.show_id
//          JOIN movies m ON s.movie_id = m.movie_id
//          WHERE b.user_name = ?
//          ORDER BY b.booking_id DESC`,
//         [userName],
//         (err2, movieRows) => {
//           if (err2) { res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: "Failed" })); return; }

//           db.query(
//             `SELECT DATE_FORMAT(s.show_date, '%b %Y') AS month,
//                     COUNT(*) AS count, SUM(b.total_amount) AS spent
//              FROM bookings b
//              JOIN shows s ON b.show_id = s.show_id
//              WHERE b.user_name = ?
//              GROUP BY month ORDER BY MIN(s.show_date) ASC LIMIT 6`,
//             [userName],
//             (err3, chartRows) => {
//               if (err3) { res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: "Failed" })); return; }

//               const genreCount = {};
//               movieRows.forEach(m => {
//                 if (m.genre) {
//                   const g = m.genre.split(",")[0].trim();
//                   genreCount[g] = (genreCount[g] || 0) + 1;
//                 }
//               });
//               const favGenre = Object.entries(genreCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";

//               res.writeHead(200, { "Content-Type": "application/json" });
//               res.end(JSON.stringify({
//                 total_bookings: statsRows[0]?.total_bookings || 0,
//                 total_spent:    statsRows[0]?.total_spent    || 0,
//                 fav_genre:      favGenre,
//                 movies_watched: movieRows,
//                 chart_data:     chartRows,
//               }));
//             }
//           );
//         }
//       );
//     }
//   );
// };

// // ── POST /update-profile ──
// exports.updateProfile = (req, res) => {
//   let body = "";
//   req.on("data", chunk => (body += chunk));
//   req.on("end", () => {
//     try {
//       const { user_name, new_name, new_email } = JSON.parse(body);
//       db.query(
//         "UPDATE users SET name = ?, email = ? WHERE name = ?",
//         [new_name, new_email, user_name],
//         (err) => {
//           if (err) { res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: "Update failed" })); return; }
//           res.writeHead(200, { "Content-Type": "application/json" });
//           res.end(JSON.stringify({ success: true }));
//         }
//       );
//     } catch (e) { res.writeHead(400, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: "Invalid body" })); }
//   });
// };

// // ── POST /change-password ──
// exports.changePassword = (req, res) => {
//   let body = "";
//   req.on("data", chunk => (body += chunk));
//   req.on("end", () => {
//     try {
//       const bcrypt = require("bcrypt");
//       const { user_name, old_password, new_password } = JSON.parse(body);

//       db.query("SELECT password FROM users WHERE name = ?", [user_name], (err, rows) => {
//         if (err || rows.length === 0) { res.writeHead(404, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: "User not found" })); return; }

//         bcrypt.compare(old_password, rows[0].password, (err2, match) => {
//           if (!match) { res.writeHead(401, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: "Current password is incorrect" })); return; }

//           bcrypt.hash(new_password, 10, (err3, hash) => {
//             db.query("UPDATE users SET password = ? WHERE name = ?", [hash, user_name], (err4) => {
//               if (err4) { res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: "Password update failed" })); return; }
//               res.writeHead(200, { "Content-Type": "application/json" });
//               res.end(JSON.stringify({ success: true }));
//             });
//           });
//         });
//       });
//     } catch (e) { res.writeHead(400, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: "Invalid body" })); }
//   });
// };

// // ── POST /delete-account ──
// exports.deleteAccount = (req, res) => {
//   let body = "";
//   req.on("data", chunk => (body += chunk));
//   req.on("end", () => {
//     try {
//       const { user_name } = JSON.parse(body);
//       db.query("DELETE FROM users WHERE name = ?", [user_name], (err) => {
//         if (err) { res.writeHead(500, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: "Delete failed" })); return; }
//         res.writeHead(200, { "Content-Type": "application/json" });
//         res.end(JSON.stringify({ success: true }));
//       });
//     } catch (e) { res.writeHead(400, { "Content-Type": "application/json" }); res.end(JSON.stringify({ error: "Invalid body" })); }
//   });
// };





const db = require("../config/db");
const { pushNotification } = require("./notificationController");

exports.bookTicket = (req, res) => {

  const { user_name, show_id, seat_number, total_amount } = req.body;

  if (!user_name || !show_id || !seat_number || !total_amount) {
    res.writeHead(400, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Missing required fields" }));
    return;
  }

  db.query(
    "SELECT status FROM seats WHERE show_id = ? AND seat_number = ?",
    [show_id, seat_number],
    (err, results) => {
      if (err) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "DB error while checking seat" }));
        return;
      }
      if (results.length === 0) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Seat not found" }));
        return;
      }
      if (results[0].status === "booked") {
        res.writeHead(409, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: `Seat ${seat_number} already booked` }));
        return;
      }

      db.query(
        "INSERT INTO bookings (user_name, show_id, seat_number, total_amount) VALUES (?, ?, ?, ?)",
        [user_name, show_id, seat_number, total_amount],
        (insertErr) => {
          if (insertErr) {
            console.error("Insert error:", insertErr);
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Booking insert failed" }));
            return;
          }

          db.query(
            "UPDATE seats SET status = 'booked' WHERE show_id = ? AND seat_number = ?",
            [show_id, seat_number],
            (updateErr) => {
              if (updateErr) {
                console.error("Seat update error:", updateErr);
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ error: "Seat status update failed" }));
                return;
              }

              pushNotification(user_name, "booking", "🎟 Booking Confirmed!", `Seat ${seat_number} booked successfully. Enjoy your show!`);
              pushNotification(user_name, "reminder", "⏰ Show Starting Soon", `Don't forget! Your show is coming up. Arrive 15 mins early.`);

              res.writeHead(200, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ success: true, message: `Seat ${seat_number} booked successfully` }));
            }
          );
        }
      );
    }
  );
};

exports.updateProfile = (req, res) => {
  let body = "";
  req.on("data", chunk => (body += chunk));
  req.on("end", () => {
    try {
      const { user_name, new_name, new_email } = JSON.parse(body);
      db.query(
        "UPDATE users SET name = ?, email = ? WHERE name = ?",
        [new_name, new_email, user_name],
        (err) => {
          if (err) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Update failed" }));
            return;
          }
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ success: true }));
        }
      );
    } catch (e) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Invalid body" }));
    }
  });
};

exports.changePassword = (req, res) => {
  let body = "";
  req.on("data", chunk => (body += chunk));
  req.on("end", () => {
    try {
      const bcrypt = require("bcrypt");
      const { user_name, old_password, new_password } = JSON.parse(body);

      db.query("SELECT password FROM users WHERE name = ?", [user_name], (err, rows) => {
        if (err || rows.length === 0) {
          res.writeHead(404, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "User not found" }));
          return;
        }

        bcrypt.compare(old_password, rows[0].password, (err2, match) => {
          if (!match) {
            res.writeHead(401, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Current password is incorrect" }));
            return;
          }

          bcrypt.hash(new_password, 10, (err3, hash) => {
            db.query("UPDATE users SET password = ? WHERE name = ?", [hash, user_name], (err4) => {
              if (err4) {
                res.writeHead(500, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ error: "Password update failed" }));
                return;
              }
              res.writeHead(200, { "Content-Type": "application/json" });
              res.end(JSON.stringify({ success: true }));
            });
          });
        });
      });
    } catch (e) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Invalid body" }));
    }
  });
};

exports.deleteAccount = (req, res) => {
  let body = "";
  req.on("data", chunk => (body += chunk));
  req.on("end", () => {
    try {
      const { user_name } = JSON.parse(body);
      db.query("DELETE FROM users WHERE name = ?", [user_name], (err) => {
        if (err) {
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Delete failed" }));
          return;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ success: true }));
      });
    } catch (e) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Invalid body" }));
    }
  });
};