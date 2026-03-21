// require("dotenv").config();
// const http = require("http");

// // const db = require("./db");  
// const db = require("./config/db");   // ✅ correct
// const authController = require("./controllers/authController");
// const movieController = require("./controllers/movieController");
// const bookingController = require("./controllers/bookingController");
// const reviewController = require("./controllers/reviewController");
// const watchlistController = require("./controllers/watchlistController");
// const showController = require("./controllers/showController");
// const seatController = require("./controllers/seatController");
// const recommendController = require("./controllers/recommendController");
// const chatController = require("./controllers/chatController"); // 🔥 ADD
// const notificationController = require("./controllers/notificationController");
// const dashboardController = require("./controllers/dashboardController"); // 🔥 ADD
// const issueController = require("./controllers/issueController");
// const server = http.createServer(function(req,res){

// res.setHeader("Content-Type","application/json");
// res.setHeader("Access-Control-Allow-Origin","*");
// res.setHeader("Access-Control-Allow-Methods","GET, POST, PUT, DELETE, OPTIONS");
// res.setHeader("Access-Control-Allow-Headers","Content-Type");

// if(req.method === "OPTIONS"){
// res.writeHead(200);
// res.end();
// return;
// }

// const url = new URL(req.url, `http://${req.headers.host}`);
// const path = url.pathname;


// /* ---------- MOVIES ---------- */

// if(req.method === "GET" && path === "/movies"){
// movieController.getMovies(res);
// }

// else if(req.method === "POST" && path === "/addMovie"){

// let body="";

// req.on("data",chunk=>{
// body+=chunk.toString();
// });

// req.on("end",()=>{
// movieController.addMovie(body,res);
// });

// }

// else if(req.method === "DELETE" && path.startsWith("/deleteMovie/")){

// const id = path.split("/")[2];
// movieController.deleteMovie(id,res);

// }

// else if(req.method === "GET" && path === "/trendingMovies"){
// movieController.getTrendingMovies(res);
// }


// /* ---------- SHOWS ---------- */

// else if(req.method === "GET" && path.startsWith("/shows/")){

// const movieId = path.split("/")[2];
// const city = url.searchParams.get("city");

// showController.getShowsByMovie(movieId,city,res);

// }

// else if(req.method === "POST" && path === "/addShow"){

// let body="";

// req.on("data",chunk=>{
// body+=chunk.toString();
// });

// req.on("end",()=>{
// showController.addShow(body,res);
// });

// }


// /* ---------- SEATS ---------- */

// else if(req.method === "GET" && path.startsWith("/seats/")){

// const showId = path.split("/")[2];

// seatController.getSeats({params:{showId}},res);

// }


// /* ---------- BOOK TICKET ---------- */

// else if(req.method === "POST" && path === "/bookTicket"){

// let body="";

// req.on("data",chunk=>{
// body += chunk.toString();
// });

// req.on("end",()=>{

// try{
// req.body = JSON.parse(body);
// }catch{
// req.body = {};
// }

// bookingController.bookTicket(req,res);

// });

// }


// /* ---------- REVIEWS ---------- */

// else if(req.method === "POST" && path === "/addReview"){

// let body="";

// req.on("data",chunk=>{
// body+=chunk.toString();
// });

// req.on("end",()=>{
// reviewController.addReview(body,res);
// });

// }

// else if(req.method === "GET" && path.startsWith("/reviews/")){

// const movieId = path.split("/")[2];
// reviewController.getReviews(movieId,res);

// }

// /* ---------- WATCHLIST ---------- */

// // ADD
// else if (req.method === "POST" && path === "/addWatchlist") {

//   let body = "";

//   req.on("data", chunk => {
//     body += chunk.toString();
//   });

//   req.on("end", () => {
//     watchlistController.addWatchlist(body, res);
//   });
// }


// // GET BY USERNAME ✅
// else if (req.method === "GET" && path.startsWith("/watchlist/")) {

//   const username = path.split("/")[2];   // 🔥 extract username

//   watchlistController.getWatchlist(username, res);
// }


// // REMOVE (ADVANCED 🔥)
// else if (req.method === "DELETE" && path === "/removeWatchlist") {

//   let body = "";

//   req.on("data", chunk => {
//     body += chunk.toString();
//   });

//   req.on("end", () => {
//     watchlistController.removeWatchlist(body, res);
//   });
// }


// else if(req.method === "POST" && path === "/register"){

// let body="";

// req.on("data",chunk=>{
// body+=chunk.toString();
// });

// req.on("end",()=>{
// authController.registerUser(body,res);
// });

// }

// else if(req.method === "POST" && path === "/login"){

// let body="";

// req.on("data",chunk=>{
// body+=chunk.toString();
// });

// req.on("end",()=>{
// authController.loginUser(body,res);
// });

// }

// else if(req.method === "GET" && path === "/users"){
// authController.getUsers(req,res);
// }
// else if (req.method === "GET" && path.startsWith("/show/")) {

//   const showId = path.split("/")[2];

//   db.query(
//     `SELECT 
//         s.show_id,
//         s.movie_id,
//         s.screen_id,
//         s.show_date,
//         s.show_time,
//         s.ticket_price,
//         m.title AS movie_name
//      FROM shows s
//      JOIN movies m ON s.movie_id = m.movie_id
//      WHERE s.show_id = ?`,
//     [showId],
//     (err, result) => {

//       if (err) {
//         res.writeHead(500, { "Content-Type": "application/json" });
//         return res.end(JSON.stringify({ error: err }));
//       }

//       if (result.length === 0) {
//         res.writeHead(404, { "Content-Type": "application/json" });
//         return res.end(JSON.stringify({ message: "Show not found" }));
//       }

//       // ✅ return single show with movie name
//       res.writeHead(200, { "Content-Type": "application/json" });
//       res.end(JSON.stringify(result[0]));
//     }
//   );
// }

//   else if (req.method === "POST" && path === "/recommend") {
//     let body = "";
//     req.on("data", chunk => { body += chunk.toString(); });
//     req.on("end", () => { recommendController.getRecommendations(body, res); });
//   }

// /* ---------- AI CHAT ---------- */
// else if (req.method === "POST" && path === "/chat") {
//   let body = "";
//   req.on("data", chunk => { body += chunk.toString(); });
//   req.on("end", () => { chatController.chatWithAI(body, res); });
// }
// else if (req.method === "POST" && req.url === "/ai-review-summary") {

//   let body = "";
//   req.on("data", chunk => (body += chunk));
//   req.on("end", async () => {
//     try {
//       const { reviews, movieTitle } = JSON.parse(body);

//       if (!reviews || reviews.length === 0) {
//         res.writeHead(400, { "Content-Type": "application/json" });
//         res.end(JSON.stringify({ error: "No reviews provided" }));
//         return;
//       }

//       const reviewText = reviews
//         .map((r, i) => `Review ${i + 1} (${r.rating}/5 stars): "${r.comment}"`)
//         .join("\n");

//       const prompt = `You are a movie review analyst. Analyze these user reviews for the movie "${movieTitle}" and respond ONLY with a valid JSON object — no markdown, no backticks, no explanation.

// Reviews:
// ${reviewText}

// Respond with exactly this JSON:
// {
//   "sentiment": "Positive or Mixed or Negative",
//   "sentiment_score": <number 1 to 10>,
//   "summary": "<2 sentence overall summary>",
//   "worth_watching_if": "<complete this sentence: Worth watching if you like...>",
//   "pros": ["<pro 1>", "<pro 2>", "<pro 3>"],
//   "cons": ["<con 1>", "<con 2>"],
//   "verdict": "<one punchy sentence verdict>"
// }`;

//       const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
//         method:  "POST",
//         headers: {
//           "Content-Type":  "application/json",
//           "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
//         },
//         body: JSON.stringify({
//           model:       "llama-3.1-8b-instant",
//           temperature: 0.4,
//           max_tokens:  800,
//           messages: [
//             {
//               role:    "system",
//               content: "You are a movie review analyst. Always respond with valid JSON only. No markdown, no backticks.",
//             },
//             {
//               role:    "user",
//               content: prompt,
//             },
//           ],
//         }),
//       });

//       const groqData = await groqRes.json();
//       const rawText  = groqData.choices?.[0]?.message?.content || "";

//       // Strip any accidental backticks/markdown
//       const cleaned = rawText.replace(/```json|```/g, "").trim();
//       const parsed  = JSON.parse(cleaned);

//       res.writeHead(200, { "Content-Type": "application/json" });
//       res.end(JSON.stringify(parsed));

//     } catch (err) {
//       console.error("Groq AI summary error:", err);
//       res.writeHead(500, { "Content-Type": "application/json" });
//       res.end(JSON.stringify({ error: "AI summary failed. Try again." }));
//     }
//   });

// }
// else if (req.method === "GET" && req.url.startsWith("/seat-popularity/")) {

//   const showId = req.url.split("/seat-popularity/")[1];

//   db.query(
//     `SELECT seat_number, COUNT(*) AS booking_count
//      FROM bookings
//      GROUP BY seat_number
//      ORDER BY seat_number`,
//     (err, rows) => {
//       if (err) {
//         res.writeHead(500, { "Content-Type": "application/json" });
//         res.end(JSON.stringify({ error: "Failed to fetch seat popularity" }));
//         return;
//       }

//       const maxCount = rows.length > 0
//         ? Math.max(...rows.map(r => r.booking_count))
//         : 1;

//       const seats = rows.map(r => ({
//         seat_number:   r.seat_number,
//         booking_count: r.booking_count,
//         popularity:    Math.round((r.booking_count / maxCount) * 100),
//       }));

//       res.writeHead(200, { "Content-Type": "application/json" });
//       res.end(JSON.stringify({ seats, max: maxCount }));
//     }
//   );
// } else if (req.method === "GET" && req.url.startsWith("/notifications/")) {
//   notificationController.getNotifications(req, res);
 
// } else if (req.method === "POST" && req.url === "/notifications/mark-read") {
//   notificationController.markAllRead(req, res);
 
// } else if (req.method === "POST" && req.url === "/notifications/mark-one") {
//   notificationController.markOneRead(req, res);
 
// } else if (req.method === "POST" && req.url === "/notifications/send") {
//   notificationController.sendNotification(req, res);
 

// }

// else if (req.method === "POST" && req.url === "/update-profile") {
//   bookingController.updateProfile(req, res);
// } else if (req.method === "POST" && req.url === "/change-password") {
//   bookingController.changePassword(req, res);
// } else if (req.method === "POST" && req.url === "/delete-account") {
//   bookingController.deleteAccount(req, res);
// }
// /* ---------- DASHBOARD ---------- */
// else if (req.method === "GET" && path.startsWith("/dashboard-stats/")) {
//   const userName = path.split("/")[2];
//   req.params = { userName };
//   dashboardController.getDashboardStats(req, res);
// }
// /* ---------- ISSUES / SUPPORT TICKETS ---------- */

// else if (req.method === "POST" && path === "/issues/raise") {
//   let body = "";
//   req.on("data", chunk => { body += chunk.toString(); });
//   req.on("end", () => {
//     try { req.body = JSON.parse(body); } catch { req.body = {}; }
//     issueController.raiseIssue(req, res);
//   });
// }

// else if (req.method === "GET" && path === "/issues/all") {
//   issueController.getAllIssues(req, res);
// }

// else if (req.method === "GET" && path.startsWith("/issues/my/")) {
//   const userName = decodeURIComponent(path.split("/issues/my/")[1]);
//   req.params = { userName };
//   issueController.getMyIssues(req, res);
// }

// else if (req.method === "GET" && /^\/issues\/\d+$/.test(path)) {
//   const issueId = path.split("/")[2];
//   req.params = { issueId };
//   issueController.getIssueById(req, res);
// }

// else if (req.method === "POST" && /^\/issues\/\d+\/comment$/.test(path)) {
//   const issueId = path.split("/")[2];
//   req.params = { issueId };
//   let body = "";
//   req.on("data", chunk => { body += chunk.toString(); });
//   req.on("end", () => {
//     try { req.body = JSON.parse(body); } catch { req.body = {}; }
//     issueController.addComment(req, res);
//   });
// }

// else if (req.method === "PUT" && /^\/issues\/\d+\/status$/.test(path)) {
//   const issueId = path.split("/")[2];
//   req.params = { issueId };
//   let body = "";
//   req.on("data", chunk => { body += chunk.toString(); });
//   req.on("end", () => {
//     try { req.body = JSON.parse(body); } catch { req.body = {}; }
//     issueController.updateStatus(req, res);
//   });
// }
// else{
// res.write(JSON.stringify({message:"Route not found"}));
// res.end();
// }

// });


// server.listen(5000,function(){
// console.log("Server running on port 5000");
// });


require("dotenv").config();
const http = require("http");

const db = require("./config/db");
const authController         = require("./controllers/authController");
const movieController        = require("./controllers/movieController");
const bookingController      = require("./controllers/bookingController");
const reviewController       = require("./controllers/reviewController");
const watchlistController    = require("./controllers/watchlistController");
const showController         = require("./controllers/showController");
const seatController         = require("./controllers/seatController");
const recommendController    = require("./controllers/recommendController");
const chatController         = require("./controllers/chatController");
const notificationController = require("./controllers/notificationController");
const dashboardController    = require("./controllers/dashboardController");
const issueController        = require("./controllers/issueController");
const adminController        = require("./controllers/adminController");   // 🆕 ADMIN
const { verifyAdmin }        = require("./middleware/verifyAdmin");   
const moodController = require("./controllers/moodController");     // 🆕 ADMIN

// ── Helper: read request body ─────────────────────────────────────────────────
function readBody(req) {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", chunk => { body += chunk.toString(); });
    req.on("end", () => {
      try { resolve(JSON.parse(body)); }
      catch { resolve({}); }
    });
  });
}

// ── Helper: run verifyAdmin then call handler ─────────────────────────────────
function withAdmin(req, res, handler) {
  verifyAdmin(req, res, () => handler(req, res));
}

const server = http.createServer(function (req, res) {

  res.setHeader("Content-Type", "application/json");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.writeHead(200);
    res.end();
    return;
  }

  const url  = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname;

  /* ══════════════════════════════════════════════════════
     ADMIN ROUTES  (all protected except /admin/login)
  ══════════════════════════════════════════════════════ */

  // POST /admin/login  — public
  if (req.method === "POST" && path === "/admin/login") {
    readBody(req).then(body => {
      req.body = body;
      adminController.login(req, res);
    });
  }

  // GET /admin/dashboard
  else if (req.method === "GET" && path === "/admin/dashboard") {
    withAdmin(req, res, adminController.getDashboard);
  }

  // GET /admin/movies
  else if (req.method === "GET" && path === "/admin/movies") {
    withAdmin(req, res, adminController.getMovies);
  }

  // POST /admin/movies
  else if (req.method === "POST" && path === "/admin/movies") {
    readBody(req).then(body => {
      req.body = body;
      withAdmin(req, res, adminController.addMovie);
    });
  }

  // PUT /admin/movies/:id
  else if (req.method === "PUT" && /^\/admin\/movies\/\d+$/.test(path)) {
    req.params = { movieId: path.split("/")[3] };
    readBody(req).then(body => {
      req.body = body;
      withAdmin(req, res, adminController.updateMovie);
    });
  }

  // DELETE /admin/movies/:id
  else if (req.method === "DELETE" && /^\/admin\/movies\/\d+$/.test(path)) {
    req.params = { movieId: path.split("/")[3] };
    withAdmin(req, res, adminController.deleteMovie);
  }

  // GET /admin/users
  else if (req.method === "GET" && path === "/admin/users") {
    withAdmin(req, res, adminController.getUsers);
  }

  // GET /admin/issues
  else if (req.method === "GET" && path === "/admin/issues") {
    withAdmin(req, res, adminController.getIssues);
  }

  // GET /admin/issues/:id
  else if (req.method === "GET" && /^\/admin\/issues\/\d+$/.test(path)) {
    req.params = { issueId: path.split("/")[3] };
    withAdmin(req, res, adminController.getIssueDetail);
  }

  // POST /admin/issues/:id/reply
  else if (req.method === "POST" && /^\/admin\/issues\/\d+\/reply$/.test(path)) {
    req.params = { issueId: path.split("/")[3] };
    readBody(req).then(body => {
      req.body = body;
      withAdmin(req, res, adminController.replyToIssue);
    });
  }

  // PUT /admin/issues/:id/status
  else if (req.method === "PUT" && /^\/admin\/issues\/\d+\/status$/.test(path)) {
    req.params = { issueId: path.split("/")[3] };
    readBody(req).then(body => {
      req.body = body;
      withAdmin(req, res, adminController.updateIssueStatus);
    });
  }

  /* ══════════════════════════════════════════════════════
     MOVIES
  ══════════════════════════════════════════════════════ */

  else if (req.method === "GET" && path === "/movies") {
    movieController.getMovies(res);
  }

  else if (req.method === "POST" && path === "/addMovie") {
    let body = "";
    req.on("data", chunk => { body += chunk.toString(); });
    req.on("end", () => { movieController.addMovie(body, res); });
  }

  else if (req.method === "DELETE" && path.startsWith("/deleteMovie/")) {
    const id = path.split("/")[2];
    movieController.deleteMovie(id, res);
  }

  else if (req.method === "GET" && path === "/trendingMovies") {
    movieController.getTrendingMovies(res);
  }

  /* ══════════════════════════════════════════════════════
     SHOWS
  ══════════════════════════════════════════════════════ */

  else if (req.method === "GET" && path.startsWith("/shows/")) {
    const movieId = path.split("/")[2];
    const city    = url.searchParams.get("city");
    showController.getShowsByMovie(movieId, city, res);
  }

  else if (req.method === "POST" && path === "/addShow") {
    let body = "";
    req.on("data", chunk => { body += chunk.toString(); });
    req.on("end", () => { showController.addShow(body, res); });
  }

  else if (req.method === "GET" && path.startsWith("/show/")) {
    const showId = path.split("/")[2];
    db.query(
      `SELECT s.show_id, s.movie_id, s.screen_id, s.show_date, s.show_time,
              s.ticket_price, m.title AS movie_name
       FROM shows s
       JOIN movies m ON s.movie_id = m.movie_id
       WHERE s.show_id = ?`,
      [showId],
      (err, result) => {
        if (err) { res.writeHead(500); return res.end(JSON.stringify({ error: err })); }
        if (!result.length) { res.writeHead(404); return res.end(JSON.stringify({ message: "Show not found" })); }
        res.writeHead(200);
        res.end(JSON.stringify(result[0]));
      }
    );
  }

  /* ══════════════════════════════════════════════════════
     SEATS
  ══════════════════════════════════════════════════════ */

  else if (req.method === "GET" && path.startsWith("/seats/")) {
    const showId = path.split("/")[2];
    seatController.getSeats({ params: { showId } }, res);
  }

  else if (req.method === "GET" && req.url.startsWith("/seat-popularity/")) {
    const showId = req.url.split("/seat-popularity/")[1];
    db.query(
      `SELECT seat_number, COUNT(*) AS booking_count
       FROM bookings GROUP BY seat_number ORDER BY seat_number`,
      (err, rows) => {
        if (err) { res.writeHead(500); return res.end(JSON.stringify({ error: "Failed to fetch seat popularity" })); }
        const maxCount = rows.length ? Math.max(...rows.map(r => r.booking_count)) : 1;
        const seats    = rows.map(r => ({
          seat_number:   r.seat_number,
          booking_count: r.booking_count,
          popularity:    Math.round((r.booking_count / maxCount) * 100),
        }));
        res.writeHead(200);
        res.end(JSON.stringify({ seats, max: maxCount }));
      }
    );
  }

  /* ══════════════════════════════════════════════════════
     BOOKINGS
  ══════════════════════════════════════════════════════ */

  else if (req.method === "POST" && path === "/bookTicket") {
    let body = "";
    req.on("data", chunk => { body += chunk.toString(); });
    req.on("end", () => {
      try { req.body = JSON.parse(body); } catch { req.body = {}; }
      bookingController.bookTicket(req, res);
    });
  }

  /* ══════════════════════════════════════════════════════
     REVIEWS
  ══════════════════════════════════════════════════════ */

  else if (req.method === "POST" && path === "/addReview") {
    let body = "";
    req.on("data", chunk => { body += chunk.toString(); });
    req.on("end", () => { reviewController.addReview(body, res); });
  }

  else if (req.method === "GET" && path.startsWith("/reviews/")) {
    const movieId = path.split("/")[2];
    reviewController.getReviews(movieId, res);
  }

  /* ══════════════════════════════════════════════════════
     WATCHLIST
  ══════════════════════════════════════════════════════ */

  else if (req.method === "POST" && path === "/addWatchlist") {
    let body = "";
    req.on("data", chunk => { body += chunk.toString(); });
    req.on("end", () => { watchlistController.addWatchlist(body, res); });
  }

  else if (req.method === "GET" && path.startsWith("/watchlist/")) {
    const username = path.split("/")[2];
    watchlistController.getWatchlist(username, res);
  }

  else if (req.method === "DELETE" && path === "/removeWatchlist") {
    let body = "";
    req.on("data", chunk => { body += chunk.toString(); });
    req.on("end", () => { watchlistController.removeWatchlist(body, res); });
  }

  /* ══════════════════════════════════════════════════════
     AUTH
  ══════════════════════════════════════════════════════ */

  else if (req.method === "POST" && path === "/register") {
    let body = "";
    req.on("data", chunk => { body += chunk.toString(); });
    req.on("end", () => { authController.registerUser(body, res); });
  }

  else if (req.method === "POST" && path === "/login") {
    let body = "";
    req.on("data", chunk => { body += chunk.toString(); });
    req.on("end", () => { authController.loginUser(body, res); });
  }

  else if (req.method === "GET" && path === "/users") {
    authController.getUsers(req, res);
  }

  /* ══════════════════════════════════════════════════════
     PROFILE / SETTINGS
  ══════════════════════════════════════════════════════ */

  else if (req.method === "POST" && req.url === "/update-profile") {
    bookingController.updateProfile(req, res);
  }

  else if (req.method === "POST" && req.url === "/change-password") {
    bookingController.changePassword(req, res);
  }

  else if (req.method === "POST" && req.url === "/delete-account") {
    bookingController.deleteAccount(req, res);
  }

  /* ══════════════════════════════════════════════════════
     AI — RECOMMEND / CHAT / REVIEW SUMMARY
  ══════════════════════════════════════════════════════ */

  else if (req.method === "POST" && path === "/recommend") {
    let body = "";
    req.on("data", chunk => { body += chunk.toString(); });
    req.on("end", () => { recommendController.getRecommendations(body, res); });
  }

  else if (req.method === "POST" && path === "/chat") {
    let body = "";
    req.on("data", chunk => { body += chunk.toString(); });
    req.on("end", () => { chatController.chatWithAI(body, res); });
  }

  else if (req.method === "POST" && req.url === "/ai-review-summary") {
    let body = "";
    req.on("data", chunk => (body += chunk));
    req.on("end", async () => {
      try {
        const { reviews, movieTitle } = JSON.parse(body);

        if (!reviews || reviews.length === 0) {
          res.writeHead(400);
          return res.end(JSON.stringify({ error: "No reviews provided" }));
        }

        const reviewText = reviews
          .map((r, i) => `Review ${i + 1} (${r.rating}/5 stars): "${r.comment}"`)
          .join("\n");

        const prompt = `You are a movie review analyst. Analyze these user reviews for the movie "${movieTitle}" and respond ONLY with a valid JSON object — no markdown, no backticks, no explanation.

Reviews:
${reviewText}

Respond with exactly this JSON:
{
  "sentiment": "Positive or Mixed or Negative",
  "sentiment_score": <number 1 to 10>,
  "summary": "<2 sentence overall summary>",
  "worth_watching_if": "<complete this sentence: Worth watching if you like...>",
  "pros": ["<pro 1>", "<pro 2>", "<pro 3>"],
  "cons": ["<con 1>", "<con 2>"],
  "verdict": "<one punchy sentence verdict>"
}`;

        const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method:  "POST",
          headers: {
            "Content-Type":  "application/json",
            "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
          },
          body: JSON.stringify({
            model:       "llama-3.1-8b-instant",
            temperature: 0.4,
            max_tokens:  800,
            messages: [
              { role: "system", content: "You are a movie review analyst. Always respond with valid JSON only. No markdown, no backticks." },
              { role: "user",   content: prompt },
            ],
          }),
        });

        const groqData = await groqRes.json();
        const rawText  = groqData.choices?.[0]?.message?.content || "";
        const cleaned  = rawText.replace(/```json|```/g, "").trim();
        const parsed   = JSON.parse(cleaned);

        res.writeHead(200);
        res.end(JSON.stringify(parsed));

      } catch (err) {
        console.error("Groq AI summary error:", err);
        res.writeHead(500);
        res.end(JSON.stringify({ error: "AI summary failed. Try again." }));
      }
    });
  }

  /* ══════════════════════════════════════════════════════
     NOTIFICATIONS
  ══════════════════════════════════════════════════════ */

  else if (req.method === "GET" && req.url.startsWith("/notifications/")) {
    notificationController.getNotifications(req, res);
  }

  else if (req.method === "POST" && req.url === "/notifications/mark-read") {
    notificationController.markAllRead(req, res);
  }

  else if (req.method === "POST" && req.url === "/notifications/mark-one") {
    notificationController.markOneRead(req, res);
  }

  else if (req.method === "POST" && req.url === "/notifications/send") {
    notificationController.sendNotification(req, res);
  }

  /* ══════════════════════════════════════════════════════
     DASHBOARD
  ══════════════════════════════════════════════════════ */

  else if (req.method === "GET" && path.startsWith("/dashboard-stats/")) {
    const userName = path.split("/")[2];
    req.params = { userName };
    dashboardController.getDashboardStats(req, res);
  }

  /* ══════════════════════════════════════════════════════
     ISSUES / SUPPORT TICKETS
  ══════════════════════════════════════════════════════ */

  else if (req.method === "POST" && path === "/issues/raise") {
    let body = "";
    req.on("data", chunk => { body += chunk.toString(); });
    req.on("end", () => {
      try { req.body = JSON.parse(body); } catch { req.body = {}; }
      issueController.raiseIssue(req, res);
    });
  }

  else if (req.method === "GET" && path === "/issues/all") {
    issueController.getAllIssues(req, res);
  }

  else if (req.method === "GET" && path.startsWith("/issues/my/")) {
    const userName = decodeURIComponent(path.split("/issues/my/")[1]);
    req.params = { userName };
    issueController.getMyIssues(req, res);
  }

  else if (req.method === "GET" && /^\/issues\/\d+$/.test(path)) {
    const issueId = path.split("/")[2];
    req.params = { issueId };
    issueController.getIssueById(req, res);
  }

  else if (req.method === "POST" && /^\/issues\/\d+\/comment$/.test(path)) {
    const issueId = path.split("/")[2];
    req.params = { issueId };
    let body = "";
    req.on("data", chunk => { body += chunk.toString(); });
    req.on("end", () => {
      try { req.body = JSON.parse(body); } catch { req.body = {}; }
      issueController.addComment(req, res);
    });
  }
else if (req.method === "POST" && path === "/mood-recommend") {
  let body = "";
  req.on("data", chunk => { body += chunk.toString(); });
  req.on("end", () => { moodController.getMoodRecommendations(body, res); });
}
  else if (req.method === "PUT" && /^\/issues\/\d+\/status$/.test(path)) {
    const issueId = path.split("/")[2];
    req.params = { issueId };
    let body = "";
    req.on("data", chunk => { body += chunk.toString(); });
    req.on("end", () => {
      try { req.body = JSON.parse(body); } catch { req.body = {}; }
      issueController.updateStatus(req, res);
    });
  }

  /* ══════════════════════════════════════════════════════
     404
  ══════════════════════════════════════════════════════ */

  else {
    res.writeHead(404);
    res.end(JSON.stringify({ message: "Route not found" }));
  }

});

server.listen(5000, function () {
  console.log("Server running on port 5000");
});