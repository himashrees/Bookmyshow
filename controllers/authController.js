// const db = require("../config/db");
// const bcrypt = require("bcrypt");

// // REGISTER USER
// exports.registerUser = async (body,res)=>{

// let data = JSON.parse(body);

// const name = data.name;
// const email = data.email;
// const password = data.password;
// const role = data.role || "user";

// const hashedPassword = await bcrypt.hash(password,10);

// const query = "INSERT INTO users(name,email,password,role) VALUES(?,?,?,?)";

// db.query(query,[name,email,hashedPassword,role],(err,result)=>{

// if(err){
// res.write(JSON.stringify({message:"Registration failed"}));
// }
// else{
// res.write(JSON.stringify({message:"User registered successfully"}));
// }

// res.end();

// });

// };


// // LOGIN USER
// exports.loginUser = (body,res)=>{

// let data = JSON.parse(body);

// const email = data.email;
// const password = data.password;

// const query = "SELECT * FROM users WHERE email=?";

// db.query(query,[email],async (err,result)=>{

// if(result.length==0){
// res.write(JSON.stringify({message:"User not found"}));
// return res.end();
// }

// const user = result[0];

// const match = await bcrypt.compare(password,user.password);

// if(!match){
// res.write(JSON.stringify({message:"Invalid password"}));
// }
// else{

// res.write(JSON.stringify({
// message:"Login successful",
// user:{
// id:user.id,
// name:user.name,
// role:user.role
// }
// }));

// }

// res.end();

// });

// };
// // Get all users (Admin feature)
// exports.getUsers = function(req, res) {

//     db.query("SELECT id, name, email, role FROM users", function(err, result){

//         if(err){
//             res.write(JSON.stringify({message:"Error fetching users"}));
//             res.end();
//         } 
//         else{
//             res.write(JSON.stringify(result));
//             res.end();
//         }

//     });

// }


const db = require("../config/db");
const bcrypt = require("bcrypt");

// REGISTER USER
exports.registerUser = async (body,res)=>{

let data = JSON.parse(body);

const name = data.name;
const email = data.email;
const password = data.password;
const role = data.role || "user";

const hashedPassword = await bcrypt.hash(password,10);

const query = "INSERT INTO users(name,email,password,role) VALUES(?,?,?,?)";

db.query(query,[name,email,hashedPassword,role],(err,result)=>{

if(err){
res.write(JSON.stringify({message:"Registration failed"}));
}
else{
res.write(JSON.stringify({message:"User registered successfully"}));
}

res.end();

});

};


// LOGIN USER
exports.loginUser = (body,res)=>{

let data = JSON.parse(body);

const email = data.email;
const password = data.password;

const query = "SELECT * FROM users WHERE email=?";

db.query(query,[email],async (err,result)=>{

if(result.length==0){
res.write(JSON.stringify({message:"User not found"}));
return res.end();
}

const user = result[0];

const match = await bcrypt.compare(password,user.password);

if(!match){
res.write(JSON.stringify({message:"Invalid password"}));
}
else{

res.write(JSON.stringify({
message:"Login successful",
user:{
id:user.id,
name:user.name,
email:user.email,
role:user.role
}
}));

}

res.end();

});

};
// Get all users (Admin feature)
exports.getUsers = function(req, res) {

    db.query("SELECT id, name, email, role FROM users", function(err, result){

        if(err){
            res.write(JSON.stringify({message:"Error fetching users"}));
            res.end();
        } 
        else{
            res.write(JSON.stringify(result));
            res.end();
        }

    });

}