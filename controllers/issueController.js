// controllers/issueController.js
// Ticket Issue Raising System — All CRUD operations
//
// POST /issues/raise         → raise a new issue
// GET  /issues/my/:userName  → get all issues for a user
// GET  /issues/:issueId      → get single issue with comments
// POST /issues/:issueId/comment → add a follow-up comment
// PUT  /issues/:issueId/status  → update status (admin)

const db = require("../config/db");

// ── Helper: send JSON response ─────────────────────────────
function send(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

// ── POST /issues/raise ─────────────────────────────────────
// Body: { user_name, user_email, booking_ref?, category, priority?, subject, description }
exports.raiseIssue = (req, res) => {
  const {
    user_name,
    user_email,
    booking_ref,
    category,
    priority,
    subject,
    description,
  } = req.body || {};

  // Validate required fields
  if (!user_name || !category || !subject || !description) {
    return send(res, 400, {
      error: "Required: user_name, category, subject, description",
    });
  }

  const validCategories = [
    "Wrong Seats",
    "Payment Problem",
    "Cancellation Request",
    "Refund Request",
    "Booking Not Confirmed",
    "Ticket Not Received",
    "App Bug / Error",
    "Other",
  ];
  if (!validCategories.includes(category)) {
    return send(res, 400, { error: "Invalid category" });
  }

  const validPriorities = ["Low", "Medium", "High", "Urgent"];
  const finalPriority = validPriorities.includes(priority) ? priority : "Medium";

  db.query(
    `INSERT INTO issues
       (user_name, user_email, booking_ref, category, priority, subject, description, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'Open')`,
    [
      user_name,
      user_email || null,
      booking_ref || null,
      category,
      finalPriority,
      subject.trim(),
      description.trim(),
    ],
    (err, result) => {
      if (err) {
        console.error("raiseIssue:", err);
        return send(res, 500, { error: "Failed to raise issue" });
      }

      // Return the newly created issue
      db.query(
        "SELECT * FROM issues WHERE issue_id = ?",
        [result.insertId],
        (err2, rows) => {
          if (err2 || !rows.length)
            return send(res, 201, {
              success: true,
              issue_id: result.insertId,
              message: "Issue raised successfully! We will respond within 24 hours.",
            });

          send(res, 201, {
            success: true,
            message: "Issue raised successfully! We will respond within 24 hours.",
            issue: rows[0],
          });
        }
      );
    }
  );
};

// ── GET /issues/my/:userName ───────────────────────────────
// Returns all issues for a specific user, newest first
exports.getMyIssues = (req, res) => {
  const userName = req.params.userName;
  if (!userName) return send(res, 400, { error: "userName required" });

  db.query(
    `SELECT
       i.*,
       (SELECT COUNT(*) FROM issue_comments ic WHERE ic.issue_id = i.issue_id) AS comment_count
     FROM issues i
     WHERE i.user_name = ?
     ORDER BY i.created_at DESC`,
    [userName],
    (err, results) => {
      if (err) {
        console.error("getMyIssues:", err);
        return send(res, 500, { error: "Failed to fetch issues" });
      }
      send(res, 200, results);
    }
  );
};

// ── GET /issues/:issueId ───────────────────────────────────
// Returns issue detail + all comments
exports.getIssueById = (req, res) => {
  const issueId = parseInt(req.params.issueId, 10);
  if (isNaN(issueId)) return send(res, 400, { error: "Invalid issueId" });

  db.query(
    "SELECT * FROM issues WHERE issue_id = ?",
    [issueId],
    (err, rows) => {
      if (err) return send(res, 500, { error: "DB error" });
      if (!rows.length) return send(res, 404, { error: "Issue not found" });

      const issue = rows[0];

      // Fetch comments
      db.query(
        "SELECT * FROM issue_comments WHERE issue_id = ? ORDER BY created_at ASC",
        [issueId],
        (err2, comments) => {
          if (err2) return send(res, 500, { error: "Failed to fetch comments" });
          send(res, 200, { ...issue, comments: comments || [] });
        }
      );
    }
  );
};

// ── POST /issues/:issueId/comment ──────────────────────────
// Body: { author, message, is_support? }
exports.addComment = (req, res) => {
  const issueId  = parseInt(req.params.issueId, 10);
  const { author, message, is_support } = req.body || {};

  if (isNaN(issueId) || !author || !message) {
    return send(res, 400, { error: "issueId, author and message are required" });
  }

  // Verify issue exists
  db.query(
    "SELECT issue_id, status FROM issues WHERE issue_id = ?",
    [issueId],
    (err, rows) => {
      if (err) return send(res, 500, { error: "DB error" });
      if (!rows.length) return send(res, 404, { error: "Issue not found" });
      if (rows[0].status === "Closed")
        return send(res, 400, { error: "Cannot comment on a closed issue" });

      db.query(
        `INSERT INTO issue_comments (issue_id, author, is_support, message)
         VALUES (?, ?, ?, ?)`,
        [issueId, author, is_support ? 1 : 0, message.trim()],
        (insErr, result) => {
          if (insErr) {
            console.error("addComment:", insErr);
            return send(res, 500, { error: "Failed to add comment" });
          }

          // If user adds a comment, re-open "Resolved" to "In Progress"
          if (!is_support && rows[0].status === "Resolved") {
            db.query(
              "UPDATE issues SET status='In Progress' WHERE issue_id=?",
              [issueId],
              () => {}
            );
          }

          send(res, 201, {
            success: true,
            comment_id: result.insertId,
            message: "Comment added successfully",
          });
        }
      );
    }
  );
};

// ── PUT /issues/:issueId/status ────────────────────────────
// Body: { status, admin_note? }
// Used by admin / support staff
exports.updateStatus = (req, res) => {
  const issueId = parseInt(req.params.issueId, 10);
  const { status, admin_note } = req.body || {};

  const validStatuses = ["Open", "In Progress", "Resolved", "Closed"];
  if (isNaN(issueId) || !validStatuses.includes(status)) {
    return send(res, 400, { error: "Valid issueId and status required" });
  }

  const fields = ["status = ?"];
  const vals   = [status];
  if (admin_note !== undefined) { fields.push("admin_note = ?"); vals.push(admin_note); }
  vals.push(issueId);

  db.query(
    `UPDATE issues SET ${fields.join(", ")} WHERE issue_id = ?`,
    vals,
    (err) => {
      if (err) {
        console.error("updateStatus:", err);
        return send(res, 500, { error: "Failed to update status" });
      }
      send(res, 200, { success: true, message: `Issue marked as ${status}` });
    }
  );
};

// ── GET /issues/all ────────────────────────────────────────
// Admin: get all issues with filters
exports.getAllIssues = (req, res) => {
  db.query(
    `SELECT
       i.*,
       (SELECT COUNT(*) FROM issue_comments ic WHERE ic.issue_id = i.issue_id) AS comment_count
     FROM issues i
     ORDER BY
       FIELD(i.priority,'Urgent','High','Medium','Low'),
       FIELD(i.status,'Open','In Progress','Resolved','Closed'),
       i.created_at DESC`,
    (err, results) => {
      if (err) {
        console.error("getAllIssues:", err);
        return send(res, 500, { error: "Failed to fetch issues" });
      }
      send(res, 200, results);
    }
  );
};