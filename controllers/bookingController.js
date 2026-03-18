const db = require("../config/db");

exports.bookTicket = (req, res) => {

  const { user_name, show_id, seat_number, total_amount } = req.body;

  if (!user_name || !show_id || !seat_number || !total_amount) {
    res.writeHead(400, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Missing required fields" }));
    return;
  }

  const checkSql = `
  SELECT status FROM seats
  WHERE show_id = ? AND seat_number = ?
  `;

  db.query(checkSql,[show_id,seat_number],(err,results)=>{

    if(err){
      res.writeHead(500,{"Content-Type":"application/json"});
      res.end(JSON.stringify({error:"DB error while checking seat"}));
      return;
    }

    if(results.length === 0){
      res.writeHead(404,{"Content-Type":"application/json"});
      res.end(JSON.stringify({error:"Seat not found"}));
      return;
    }

    if(results[0].status === "booked"){
      res.writeHead(409,{"Content-Type":"application/json"});
      res.end(JSON.stringify({error:`Seat ${seat_number} already booked`}));
      return;
    }

    const insertSql = `
    INSERT INTO bookings (user_name, show_id, seat_number, total_amount)
    VALUES (?, ?, ?, ?)
    `;

    db.query(insertSql,[user_name,show_id,seat_number,total_amount],(insertErr)=>{

      if(insertErr){
        console.error("Insert error:",insertErr);
        res.writeHead(500,{"Content-Type":"application/json"});
        res.end(JSON.stringify({error:"Booking insert failed"}));
        return;
      }

      const updateSql = `
      UPDATE seats
      SET status='booked'
      WHERE show_id=? AND seat_number=?
      `;

      db.query(updateSql,[show_id,seat_number],(updateErr)=>{

        if(updateErr){
          console.error("Seat update error:",updateErr);
          res.writeHead(500,{"Content-Type":"application/json"});
          res.end(JSON.stringify({error:"Seat status update failed"}));
          return;
        }

        res.writeHead(200,{"Content-Type":"application/json"});
        res.end(JSON.stringify({
          success:true,
          message:`Seat ${seat_number} booked successfully`
        }));

      });

    });

  });

};