

const http = require("http");

const authController = require("./controllers/authController");
const movieController = require("./controllers/movieController");
const bookingController = require("./controllers/bookingController");
const reviewController = require("./controllers/reviewController");
const watchlistController = require("./controllers/watchlistController");
const showController = require("./controllers/showController");


const server = http.createServer(function(req,res){

res.setHeader("Content-Type","application/json");

res.setHeader("Access-Control-Allow-Origin","*");
res.setHeader("Access-Control-Allow-Methods","GET, POST, PUT, DELETE, OPTIONS");
res.setHeader("Access-Control-Allow-Headers","Content-Type");

if(req.method === "OPTIONS"){
res.writeHead(200);
res.end();
return;
}


// Extract path without query params
const url = new URL(req.url, `http://${req.headers.host}`);
const path = url.pathname;


// GET all movies
if(req.method === "GET" && path === "/movies"){

movieController.getMovies(res);

}


// ADD movie
else if(req.method === "POST" && path === "/addMovie"){

let body="";

req.on("data",chunk=>{
body+=chunk.toString();
});

req.on("end",()=>{
movieController.addMovie(body,res);
});

}


// DELETE movie
else if(req.method === "DELETE" && path.startsWith("/deleteMovie/")){

const id = path.split("/")[2];
movieController.deleteMovie(id,res);

}


// TRENDING movies
else if(req.method === "GET" && path === "/trendingMovies"){

movieController.getTrendingMovies(res);

}


// BOOK ticket
else if(req.method === "POST" && path === "/bookTicket"){

let body="";

req.on("data",chunk=>{
body+=chunk.toString();
});

req.on("end",()=>{
bookingController.bookTicket(body,res);
});

}


// ADD review
else if(req.method === "POST" && path === "/addReview"){

let body="";

req.on("data",chunk=>{
body+=chunk.toString();
});

req.on("end",()=>{
reviewController.addReview(body,res);
});

}
// GET REVIEWS
else if(req.method === "GET" && path.startsWith("/reviews/")){

const movieId = path.split("/")[2];

reviewController.getReviews(movieId,res);

}

// ADD watchlist
else if(req.method === "POST" && path === "/addWatchlist"){

let body="";

req.on("data",chunk=>{
body+=chunk.toString();
});

req.on("end",()=>{
watchlistController.addWatchlist(body,res);
});

}


// GET watchlist
else if(req.method === "GET" && path === "/watchlist"){

watchlistController.getWatchlist(res);

}


// REGISTER
else if(req.method === "POST" && path === "/register"){

let body="";

req.on("data",chunk=>{
body+=chunk.toString();
});

req.on("end",()=>{
authController.registerUser(body,res);
});

}


// LOGIN
else if(req.method === "POST" && path === "/login"){

let body="";

req.on("data",chunk=>{
body+=chunk.toString();
});

req.on("end",()=>{
authController.loginUser(body,res);
});

}


// GET users
else if(req.method === "GET" && path === "/users"){

authController.getUsers(req,res);

}

// else if(req.method === "GET" && path.startsWith("/shows/")){

// const movieId = path.split("/")[2];

// showController.getShowsByMovie(movieId,res);

// }

else if(req.method === "GET" && path.startsWith("/shows/")){

const movieId = path.split("/")[2];
const city = url.searchParams.get("city");

showController.getShowsByMovie(movieId,city,res);

}

else if(req.method === "POST" && path === "/addShow"){

let body = "";

req.on("data", chunk => {
body += chunk.toString();
});

req.on("end", () => {
showController.addShow(body,res);
});

}


// Route not found
else{

res.write(JSON.stringify({message:"Route not found"}));
res.end();

}

});


server.listen(5000,function(){
console.log("Server running on port 5000");
});