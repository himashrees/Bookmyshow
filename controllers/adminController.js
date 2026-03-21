// // controllers/adminController.js
// // Complete Admin Panel Backend
// //
// // Routes handled:
// //   POST /admin/login
// //   GET  /admin/dashboard
// //   GET  /admin/movies
// //   POST /admin/movies
// //   PUT  /admin/movies/:id
// //   DELETE /admin/movies/:id
// //   GET  /admin/users
// //   GET  /admin/issues
// //   GET  /admin/issues/:id
// //   POST /admin/issues/:id/reply
// //   PUT  /admin/issues/:id/status

// const db      = require("../config/db");
// const jwt     = require("jsonwebtoken");
// const bcrypt  = require("bcrypt");
// const { JWT_SECRET } = require("../middleware/verifyAdmin");

// // ── Admin credentials ─────────────────────────────────────────────────────────
// // Change these to your preferred credentials
// // For production: store hashed password in DB
// const ADMIN_USERNAME = "admin";
// const ADMIN_PASSWORD = "Admin@123";  // ← CHANGE THIS

// // ── Helper ────────────────────────────────────────────────────────────────────
// function send(res, status, data) {
//   res.writeHead(status, { "Content-Type": "application/json" });
//   res.end(JSON.stringify(data));
// }

// function dbQuery(sql, params = []) {
//   return new Promise((resolve, reject) => {
//     db.query(sql, params, (err, results) => {
//       if (err) reject(err);
//       else resolve(results);
//     });
//   });
// }

// // ══════════════════════════════════════════════════════════════════════════════
// // POST /admin/login
// // Body: { username, password }
// // ══════════════════════════════════════════════════════════════════════════════
// exports.login = (req, res) => {
//   const { username, password } = req.body || {};

//   if (!username || !password) {
//     return send(res, 400, { error: "Username and password are required" });
//   }

//   if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
//     return send(res, 401, { error: "Invalid admin credentials" });
//   }

//   const token = jwt.sign(
//     { username, role: "admin" },
//     JWT_SECRET,
//     { expiresIn: "24h" }
//   );

//   send(res, 200, {
//     success: true,
//     token,
//     admin: { username, role: "admin" },
//     message: "Admin login successful",
//   });
// };

// // ══════════════════════════════════════════════════════════════════════════════
// // GET /admin/dashboard
// // Returns stats: users, bookings, issues, movies
// // ══════════════════════════════════════════════════════════════════════════════
// exports.getDashboard = async (req, res) => {
//   try {
//     const [
//       userRows,
//       bookingRows,
//       issueRows,
//       movieRows,
//       openIssueRows,
//       recentBookings,
//       recentIssues,
//     ] = await Promise.all([
//       dbQuery("SELECT COUNT(*) AS total FROM users"),
//       dbQuery("SELECT COUNT(*) AS total FROM bookings"),
//       dbQuery("SELECT COUNT(*) AS total FROM issues"),
//       dbQuery("SELECT COUNT(*) AS total FROM movies"),
//       dbQuery("SELECT COUNT(*) AS total FROM issues WHERE status = 'Open'"),
//       dbQuery(`
//         SELECT b.booking_id, b.user_name, b.seat_number, b.total_amount,
//                b.booked_at, m.title AS movie_name
//         FROM bookings b
//         LEFT JOIN shows sh ON sh.show_id = b.show_id
//         LEFT JOIN movies m ON m.movie_id = sh.movie_id
//         ORDER BY b.booked_at DESC LIMIT 5
//       `),
//       dbQuery(`
//         SELECT issue_id, user_name, category, priority, subject, status, created_at
//         FROM issues ORDER BY created_at DESC LIMIT 5
//       `),
//     ]);

//     send(res, 200, {
//       stats: {
//         totalUsers:    userRows[0].total,
//         totalBookings: bookingRows[0].total,
//         totalIssues:   issueRows[0].total,
//         totalMovies:   movieRows[0].total,
//         openIssues:    openIssueRows[0].total,
//       },
//       recentBookings,
//       recentIssues,
//     });
//   } catch (err) {
//     console.error("getDashboard:", err);
//     send(res, 500, { error: "Failed to fetch dashboard data" });
//   }
// };

// // ══════════════════════════════════════════════════════════════════════════════
// // GET /admin/movies
// // ══════════════════════════════════════════════════════════════════════════════
// exports.getMovies = async (req, res) => {
//   try {
//     const movies = await dbQuery("SELECT * FROM movies ORDER BY movie_id DESC");
//     send(res, 200, movies);
//   } catch (err) {
//     console.error("admin getMovies:", err);
//     send(res, 500, { error: "Failed to fetch movies" });
//   }
// };

// // ══════════════════════════════════════════════════════════════════════════════
// // POST /admin/movies
// // Body: { title, genre, language, duration, description, poster, trailer_url, release_date, rating }
// // ══════════════════════════════════════════════════════════════════════════════
// exports.addMovie = async (req, res) => {
//   const {
//     title, genre, language, duration,
//     description, poster, trailer_url, release_date, rating,
//   } = req.body || {};

//   if (!title) return send(res, 400, { error: "Movie title is required" });

//   try {
//     const result = await dbQuery(
//       `INSERT INTO movies
//          (title, genre, language, duration, description, poster, trailer_url, release_date, rating)
//        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
//       [
//         title,
//         genre        || "",
//         language     || "Hindi",
//         duration     || 120,
//         description  || "",
//         poster       || "",
//         trailer_url  || "",
//         release_date || null,
//         rating       || 0,
//       ]
//     );
//     const newMovie = await dbQuery("SELECT * FROM movies WHERE movie_id = ?", [result.insertId]);
//     send(res, 201, { success: true, movie: newMovie[0] });
//   } catch (err) {
//     console.error("admin addMovie:", err);
//     send(res, 500, { error: "Failed to add movie" });
//   }
// };

// // ══════════════════════════════════════════════════════════════════════════════
// // PUT /admin/movies/:id
// // ══════════════════════════════════════════════════════════════════════════════
// exports.updateMovie = async (req, res) => {
//   const movieId = parseInt(req.params.movieId, 10);
//   const {
//     title, genre, language, duration,
//     description, poster, trailer_url, release_date, rating,
//   } = req.body || {};

//   if (!title) return send(res, 400, { error: "Movie title is required" });

//   try {
//     await dbQuery(
//       `UPDATE movies SET
//          title=?, genre=?, language=?, duration=?,
//          description=?, poster=?, trailer_url=?, release_date=?, rating=?
//        WHERE movie_id=?`,
//       [title, genre, language, duration, description, poster, trailer_url, release_date, rating, movieId]
//     );
//     const updated = await dbQuery("SELECT * FROM movies WHERE movie_id = ?", [movieId]);
//     send(res, 200, { success: true, movie: updated[0] });
//   } catch (err) {
//     console.error("admin updateMovie:", err);
//     send(res, 500, { error: "Failed to update movie" });
//   }
// };

// // ══════════════════════════════════════════════════════════════════════════════
// // DELETE /admin/movies/:id
// // ══════════════════════════════════════════════════════════════════════════════
// exports.deleteMovie = async (req, res) => {
//   const movieId = parseInt(req.params.movieId, 10);
//   try {
//     await dbQuery("DELETE FROM movies WHERE movie_id = ?", [movieId]);
//     send(res, 200, { success: true, message: "Movie deleted successfully" });
//   } catch (err) {
//     console.error("admin deleteMovie:", err);
//     send(res, 500, { error: "Failed to delete movie" });
//   }
// };

// // ══════════════════════════════════════════════════════════════════════════════
// // GET /admin/users
// // Returns all users with booking count
// // ══════════════════════════════════════════════════════════════════════════════
// exports.getUsers = async (req, res) => {
//   try {
//     const users = await dbQuery(`
//       SELECT
//         u.user_id,
//         u.name,
//         u.email,
//         u.created_at,
//         COUNT(DISTINCT b.booking_id) AS total_bookings
//       FROM users u
//       LEFT JOIN bookings b ON b.user_name = u.name
//       GROUP BY u.user_id
//       ORDER BY u.created_at DESC
//     `);
//     send(res, 200, users);
//   } catch (err) {
//     console.error("admin getUsers:", err);
//     send(res, 500, { error: "Failed to fetch users" });
//   }
// };

// // ══════════════════════════════════════════════════════════════════════════════
// // GET /admin/issues
// // Returns all issues with comment count
// // ══════════════════════════════════════════════════════════════════════════════
// exports.getIssues = async (req, res) => {
//   try {
//     const issues = await dbQuery(`
//       SELECT
//         i.*,
//         COUNT(ic.comment_id) AS comment_count
//       FROM issues i
//       LEFT JOIN issue_comments ic ON ic.issue_id = i.issue_id
//       GROUP BY i.issue_id
//       ORDER BY
//         FIELD(i.priority,'Urgent','High','Medium','Low'),
//         FIELD(i.status,'Open','In Progress','Resolved','Closed'),
//         i.created_at DESC
//     `);
//     send(res, 200, issues);
//   } catch (err) {
//     console.error("admin getIssues:", err);
//     send(res, 500, { error: "Failed to fetch issues" });
//   }
// };

// // ══════════════════════════════════════════════════════════════════════════════
// // GET /admin/issues/:id
// // Returns single issue + full comment thread
// // ══════════════════════════════════════════════════════════════════════════════
// exports.getIssueDetail = async (req, res) => {
//   const issueId = parseInt(req.params.issueId, 10);
//   try {
//     const rows     = await dbQuery("SELECT * FROM issues WHERE issue_id = ?", [issueId]);
//     if (!rows.length) return send(res, 404, { error: "Issue not found" });

//     const comments = await dbQuery(
//       "SELECT * FROM issue_comments WHERE issue_id = ? ORDER BY created_at ASC",
//       [issueId]
//     );
//     send(res, 200, { ...rows[0], comments });
//   } catch (err) {
//     console.error("admin getIssueDetail:", err);
//     send(res, 500, { error: "Failed to fetch issue" });
//   }
// };

// // ══════════════════════════════════════════════════════════════════════════════
// // POST /admin/issues/:id/reply
// // Body: { message }
// // ══════════════════════════════════════════════════════════════════════════════
// exports.replyToIssue = async (req, res) => {
//   const issueId = parseInt(req.params.issueId, 10);
//   const { message } = req.body || {};

//   if (!message?.trim()) return send(res, 400, { error: "Reply message is required" });

//   try {
//     await dbQuery(
//       "INSERT INTO issue_comments (issue_id, author, is_support, message) VALUES (?, ?, 1, ?)",
//       [issueId, "Support Team", message.trim()]
//     );

//     // Also update admin_note
//     await dbQuery(
//       "UPDATE issues SET admin_note = ?, status = 'In Progress' WHERE issue_id = ? AND status = 'Open'",
//       [message.trim(), issueId]
//     );

//     send(res, 201, { success: true, message: "Reply sent successfully" });
//   } catch (err) {
//     console.error("admin replyToIssue:", err);
//     send(res, 500, { error: "Failed to send reply" });
//   }
// };

// // ══════════════════════════════════════════════════════════════════════════════
// // PUT /admin/issues/:id/status
// // Body: { status, admin_note? }
// // ══════════════════════════════════════════════════════════════════════════════
// exports.updateIssueStatus = async (req, res) => {
//   const issueId = parseInt(req.params.issueId, 10);
//   const { status, admin_note } = req.body || {};

//   const validStatuses = ["Open", "In Progress", "Resolved", "Closed"];
//   if (!validStatuses.includes(status)) {
//     return send(res, 400, { error: "Invalid status" });
//   }

//   try {
//     const fields = ["status = ?"];
//     const vals   = [status];
//     if (admin_note !== undefined) { fields.push("admin_note = ?"); vals.push(admin_note); }
//     vals.push(issueId);

//     await dbQuery(`UPDATE issues SET ${fields.join(", ")} WHERE issue_id = ?`, vals);
//     send(res, 200, { success: true, message: `Issue status updated to ${status}` });
//   } catch (err) {
//     console.error("admin updateIssueStatus:", err);
//     send(res, 500, { error: "Failed to update status" });
//   }
// };


// controllers/adminController.js
// Complete Admin Panel Backend
//
// Routes handled:
//   POST /admin/login
//   GET  /admin/dashboard
//   GET  /admin/movies
//   POST /admin/movies
//   PUT  /admin/movies/:id
//   DELETE /admin/movies/:id
//   GET  /admin/users
//   GET  /admin/issues
//   GET  /admin/issues/:id
//   POST /admin/issues/:id/reply
//   PUT  /admin/issues/:id/status

const db      = require("../config/db");
const jwt     = require("jsonwebtoken");
const bcrypt  = require("bcrypt");
const { JWT_SECRET } = require("../middleware/verifyAdmin");

// ── Admin credentials ─────────────────────────────────────────────────────────
// Change these to your preferred credentials
// For production: store hashed password in DB
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "Admin@123";  // ← CHANGE THIS

// ── Helper ────────────────────────────────────────────────────────────────────
function send(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

function dbQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.query(sql, params, (err, results) => {
      if (err) reject(err);
      else resolve(results);
    });
  });
}

// ══════════════════════════════════════════════════════════════════════════════
// POST /admin/login
// Body: { username, password }
// ══════════════════════════════════════════════════════════════════════════════
exports.login = (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return send(res, 400, { error: "Username and password are required" });
  }

  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
    return send(res, 401, { error: "Invalid admin credentials" });
  }

  const token = jwt.sign(
    { username, role: "admin" },
    JWT_SECRET,
    { expiresIn: "24h" }
  );

  send(res, 200, {
    success: true,
    token,
    admin: { username, role: "admin" },
    message: "Admin login successful",
  });
};

// ══════════════════════════════════════════════════════════════════════════════
// GET /admin/dashboard
// Returns stats: users, bookings, issues, movies
// ══════════════════════════════════════════════════════════════════════════════
exports.getDashboard = async (req, res) => {
  try {
    const [
      userRows,
      bookingRows,
      issueRows,
      movieRows,
      openIssueRows,
      recentBookings,
      recentIssues,
    ] = await Promise.all([
      dbQuery("SELECT COUNT(*) AS total FROM users"),
      dbQuery("SELECT COUNT(*) AS total FROM bookings"),
      dbQuery("SELECT COUNT(*) AS total FROM issues"),
      dbQuery("SELECT COUNT(*) AS total FROM movies"),
      dbQuery("SELECT COUNT(*) AS total FROM issues WHERE status = 'Open'"),
      dbQuery(`
        SELECT b.booking_id, b.user_name, b.seat_number, b.total_amount,
               b.booked_at, m.title AS movie_name
        FROM bookings b
        LEFT JOIN shows sh ON sh.show_id = b.show_id
        LEFT JOIN movies m ON m.movie_id = sh.movie_id
        ORDER BY b.booked_at DESC LIMIT 5
      `),
      dbQuery(`
        SELECT issue_id, user_name, category, priority, subject, status, created_at
        FROM issues ORDER BY created_at DESC LIMIT 5
      `),
    ]);

    send(res, 200, {
      stats: {
        totalUsers:    userRows[0].total,
        totalBookings: bookingRows[0].total,
        totalIssues:   issueRows[0].total,
        totalMovies:   movieRows[0].total,
        openIssues:    openIssueRows[0].total,
      },
      recentBookings,
      recentIssues,
    });
  } catch (err) {
    console.error("getDashboard:", err);
    send(res, 500, { error: "Failed to fetch dashboard data" });
  }
};

// ══════════════════════════════════════════════════════════════════════════════
// GET /admin/movies
// ══════════════════════════════════════════════════════════════════════════════
exports.getMovies = async (req, res) => {
  try {
    const movies = await dbQuery("SELECT * FROM movies ORDER BY movie_id DESC");
    send(res, 200, movies);
  } catch (err) {
    console.error("admin getMovies:", err);
    send(res, 500, { error: "Failed to fetch movies" });
  }
};

// ══════════════════════════════════════════════════════════════════════════════
// POST /admin/movies
// Body: { title, genre, language, duration, description, poster, trailer_url, release_date, rating }
// ══════════════════════════════════════════════════════════════════════════════
exports.addMovie = async (req, res) => {
  const {
    title, genre, language, duration,
    description, poster, trailer_url, release_date, rating,
  } = req.body || {};

  if (!title) return send(res, 400, { error: "Movie title is required" });

  try {
    const result = await dbQuery(
      `INSERT INTO movies
         (title, genre, language, duration, description, poster, trailer_url, release_date, rating)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        genre        || "",
        language     || "Hindi",
        duration     || 120,
        description  || "",
        poster       || "",
        trailer_url  || "",
        release_date || null,
        rating       || 0,
      ]
    );
    const newMovie = await dbQuery("SELECT * FROM movies WHERE movie_id = ?", [result.insertId]);
    send(res, 201, { success: true, movie: newMovie[0] });
  } catch (err) {
    console.error("admin addMovie:", err);
    send(res, 500, { error: "Failed to add movie" });
  }
};

// ══════════════════════════════════════════════════════════════════════════════
// PUT /admin/movies/:id
// ══════════════════════════════════════════════════════════════════════════════
exports.updateMovie = async (req, res) => {
  const movieId = parseInt(req.params.movieId, 10);
  const {
    title, genre, language, duration,
    description, poster, trailer_url, release_date, rating,
  } = req.body || {};

  if (!title) return send(res, 400, { error: "Movie title is required" });

  try {
    await dbQuery(
      `UPDATE movies SET
         title=?, genre=?, language=?, duration=?,
         description=?, poster=?, trailer_url=?, release_date=?, rating=?
       WHERE movie_id=?`,
      [title, genre, language, duration, description, poster, trailer_url, release_date, rating, movieId]
    );
    const updated = await dbQuery("SELECT * FROM movies WHERE movie_id = ?", [movieId]);
    send(res, 200, { success: true, movie: updated[0] });
  } catch (err) {
    console.error("admin updateMovie:", err);
    send(res, 500, { error: "Failed to update movie" });
  }
};

// ══════════════════════════════════════════════════════════════════════════════
// DELETE /admin/movies/:id
// ══════════════════════════════════════════════════════════════════════════════
exports.deleteMovie = async (req, res) => {
  const movieId = parseInt(req.params.movieId, 10);
  try {
    await dbQuery("DELETE FROM movies WHERE movie_id = ?", [movieId]);
    send(res, 200, { success: true, message: "Movie deleted successfully" });
  } catch (err) {
    console.error("admin deleteMovie:", err);
    send(res, 500, { error: "Failed to delete movie" });
  }
};

// ══════════════════════════════════════════════════════════════════════════════
// GET /admin/users
// Returns all users with booking count
// ══════════════════════════════════════════════════════════════════════════════
exports.getUsers = async (req, res) => {
  try {
    const users = await dbQuery(`
      SELECT
        u.id,
        u.name,
        u.email,
        u.role,
        COUNT(DISTINCT b.booking_id) AS total_bookings
      FROM users u
      LEFT JOIN bookings b ON b.user_name = u.name
      GROUP BY u.id
      ORDER BY u.id DESC
    `);
    send(res, 200, users);
  } catch (err) {
    console.error("admin getUsers:", err);
    send(res, 500, { error: "Failed to fetch users" });
  }
};

// ══════════════════════════════════════════════════════════════════════════════
// GET /admin/issues
// Returns all issues with comment count
// ══════════════════════════════════════════════════════════════════════════════
exports.getIssues = async (req, res) => {
  try {
    const issues = await dbQuery(`
      SELECT
        i.*,
        COUNT(ic.comment_id) AS comment_count
      FROM issues i
      LEFT JOIN issue_comments ic ON ic.issue_id = i.issue_id
      GROUP BY i.issue_id
      ORDER BY
        FIELD(i.priority,'Urgent','High','Medium','Low'),
        FIELD(i.status,'Open','In Progress','Resolved','Closed'),
        i.created_at DESC
    `);
    send(res, 200, issues);
  } catch (err) {
    console.error("admin getIssues:", err);
    send(res, 500, { error: "Failed to fetch issues" });
  }
};

// ══════════════════════════════════════════════════════════════════════════════
// GET /admin/issues/:id
// Returns single issue + full comment thread
// ══════════════════════════════════════════════════════════════════════════════
exports.getIssueDetail = async (req, res) => {
  const issueId = parseInt(req.params.issueId, 10);
  try {
    const rows     = await dbQuery("SELECT * FROM issues WHERE issue_id = ?", [issueId]);
    if (!rows.length) return send(res, 404, { error: "Issue not found" });

    const comments = await dbQuery(
      "SELECT * FROM issue_comments WHERE issue_id = ? ORDER BY created_at ASC",
      [issueId]
    );
    send(res, 200, { ...rows[0], comments });
  } catch (err) {
    console.error("admin getIssueDetail:", err);
    send(res, 500, { error: "Failed to fetch issue" });
  }
};

// ══════════════════════════════════════════════════════════════════════════════
// POST /admin/issues/:id/reply
// Body: { message }
// ══════════════════════════════════════════════════════════════════════════════
exports.replyToIssue = async (req, res) => {
  const issueId = parseInt(req.params.issueId, 10);
  const { message } = req.body || {};

  if (!message?.trim()) return send(res, 400, { error: "Reply message is required" });

  try {
    await dbQuery(
      "INSERT INTO issue_comments (issue_id, author, is_support, message) VALUES (?, ?, 1, ?)",
      [issueId, "Support Team", message.trim()]
    );

    // Also update admin_note
    await dbQuery(
      "UPDATE issues SET admin_note = ?, status = 'In Progress' WHERE issue_id = ? AND status = 'Open'",
      [message.trim(), issueId]
    );

    send(res, 201, { success: true, message: "Reply sent successfully" });
  } catch (err) {
    console.error("admin replyToIssue:", err);
    send(res, 500, { error: "Failed to send reply" });
  }
};

// ══════════════════════════════════════════════════════════════════════════════
// PUT /admin/issues/:id/status
// Body: { status, admin_note? }
// ══════════════════════════════════════════════════════════════════════════════
exports.updateIssueStatus = async (req, res) => {
  const issueId = parseInt(req.params.issueId, 10);
  const { status, admin_note } = req.body || {};

  const validStatuses = ["Open", "In Progress", "Resolved", "Closed"];
  if (!validStatuses.includes(status)) {
    return send(res, 400, { error: "Invalid status" });
  }

  try {
    const fields = ["status = ?"];
    const vals   = [status];
    if (admin_note !== undefined) { fields.push("admin_note = ?"); vals.push(admin_note); }
    vals.push(issueId);

    await dbQuery(`UPDATE issues SET ${fields.join(", ")} WHERE issue_id = ?`, vals);
    send(res, 200, { success: true, message: `Issue status updated to ${status}` });
  } catch (err) {
    console.error("admin updateIssueStatus:", err);
    send(res, 500, { error: "Failed to update status" });
  }
};