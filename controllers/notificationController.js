const db      = require("../config/db");
const WebSocket = require("ws");

// ── WebSocket server (runs on port 8081) ──
const wss     = new WebSocket.Server({ port: 8081 });
const clients = new Map(); // username → ws connection

wss.on("connection", (ws) => {
  let connectedUser = null;

  ws.on("message", (msg) => {
    try {
      const data = JSON.parse(msg);
      if (data.type === "auth" && data.user_name) {
        connectedUser = data.user_name;
        clients.set(connectedUser, ws);
        console.log(`🔔 WS connected: ${connectedUser}`);

        // Send unread count immediately on connect
        db.query(
          "SELECT COUNT(*) AS cnt FROM notifications WHERE user_name = ? AND is_read = FALSE",
          [connectedUser],
          (err, rows) => {
            if (!err && ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({
                type:  "unread_count",
                count: rows[0]?.cnt || 0,
              }));
            }
          }
        );
      }
    } catch (e) {}
  });

  ws.on("close", () => {
    if (connectedUser) {
      clients.delete(connectedUser);
      console.log(`🔔 WS disconnected: ${connectedUser}`);
    }
  });
});

console.log("🔔 WebSocket server running on port 8081");

// ── Internal helper — push to DB + real-time ──
function pushNotification(userName, type, title, message) {
  db.query(
    "INSERT INTO notifications (user_name, type, title, message) VALUES (?, ?, ?, ?)",
    [userName, type, title, message],
    (err, result) => {
      if (err) { console.error("Notification insert error:", err); return; }

      const ws = clients.get(userName);
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          type:       "new_notification",
          id:         result.insertId,
          notifType:  type,
          title,
          message,
          created_at: new Date().toISOString(),
        }));

        // Update unread count
        db.query(
          "SELECT COUNT(*) AS cnt FROM notifications WHERE user_name = ? AND is_read = FALSE",
          [userName],
          (err2, rows) => {
            if (!err2 && ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: "unread_count", count: rows[0]?.cnt || 0 }));
            }
          }
        );
      }
    }
  );
}

// ── GET /notifications/:userName ──
exports.getNotifications = (req, res) => {
  const userName = decodeURIComponent(req.url.split("/notifications/")[1]);

  db.query(
    `SELECT * FROM notifications
     WHERE user_name = ?
     ORDER BY created_at DESC
     LIMIT 30`,
    [userName],
    (err, rows) => {
      if (err) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Failed to fetch notifications" }));
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(rows));
    }
  );
};

// ── POST /notifications/mark-read ──
exports.markAllRead = (req, res) => {
  let body = "";
  req.on("data", chunk => (body += chunk));
  req.on("end", () => {
    try {
      const { user_name } = JSON.parse(body);
      if (!user_name) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "user_name required" }));
        return;
      }
      db.query(
        "UPDATE notifications SET is_read = TRUE WHERE user_name = ?",
        [user_name],
        (err) => {
          if (err) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Failed to mark read" }));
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

// ── POST /notifications/mark-one ──
exports.markOneRead = (req, res) => {
  let body = "";
  req.on("data", chunk => (body += chunk));
  req.on("end", () => {
    try {
      const { id } = JSON.parse(body);
      if (!id) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "id required" }));
        return;
      }
      db.query(
        "UPDATE notifications SET is_read = TRUE WHERE id = ?",
        [id],
        (err) => {
          if (err) {
            res.writeHead(500, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Failed to mark read" }));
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

// ── POST /notifications/send ──
exports.sendNotification = (req, res) => {
  let body = "";
  req.on("data", chunk => (body += chunk));
  req.on("end", () => {
    try {
      const { user_name, type, title, message } = JSON.parse(body);
      if (!user_name || !type || !title || !message) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Missing required fields" }));
        return;
      }
      pushNotification(user_name, type, title, message);
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ success: true }));
    } catch (e) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Invalid body" }));
    }
  });
};

// ── Export pushNotification so bookingController can use it ──
exports.pushNotification = pushNotification;