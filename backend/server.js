const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

// ------------------------------------
// CIVIC SOLUTION RECOMMENDATION ENGINE
// ------------------------------------

const categoryGuidance = {
  "Road & Potholes": {
    priority: "High",
    department: "Roads and Infrastructure Department",
    solution:
      "Inspect the damaged road, place warning signs around dangerous potholes, arrange necessary repairs and restore safe road access.",
  },

  "Garbage & Cleanliness": {
    priority: "Medium",
    department: "Sanitation Department",
    solution:
      "Arrange garbage collection, clean the affected area, remove overflowing waste and ensure regular sanitation monitoring.",
  },

  "Water Supply": {
    priority: "Medium",
    department: "Water Supply Department",
    solution:
      "Inspect the water supply system, identify interruptions or leakage, repair the affected pipeline and restore regular water supply.",
  },

  "Streetlights": {
    priority: "Medium",
    department: "Electrical Department",
    solution:
      "Inspect the affected streetlights, identify electrical faults, repair or replace damaged lighting equipment and verify that the area is properly illuminated.",
  },

  "Drainage & Sewage": {
    priority: "High",
    department: "Drainage and Sewerage Department",
    solution:
      "Inspect the blocked drainage system, arrange safe cleaning, remove obstructions and repair damaged sewage lines. Follow appropriate safety procedures.",
  },

  "Waterlogging & Flooding": {
    priority: "High",
    department: "Municipal Emergency and Drainage Department",
    solution:
      "Inspect the flooded location, clear blocked drainage channels, arrange water removal and identify the cause to prevent repeated flooding.",
  },

  "Public Toilets & Sanitation": {
    priority: "Medium",
    department: "Public Health and Sanitation Department",
    solution:
      "Arrange immediate cleaning, inspect water and sanitation facilities, repair damaged equipment and schedule regular maintenance.",
  },

  "Stray Animals": {
    priority: "Medium",
    department: "Animal Welfare Department",
    solution:
      "Arrange a safe inspection by trained animal welfare personnel and coordinate appropriate animal care or relocation according to local rules.",
  },

  "Fallen Trees & Road Blockages": {
    priority: "High",
    department: "Municipal Emergency and Roads Department",
    solution:
      "Secure the affected area, arrange safe removal of fallen trees, clear road obstructions and restore safe public movement.",
  },

  "Parks & Public Spaces": {
    priority: "Normal",
    department: "Parks and Public Works Department",
    solution:
      "Inspect the affected public space, repair damaged facilities, maintain playground equipment and arrange necessary cleaning and maintenance.",
  },

  "General Civic Complaint": {
    priority: "Normal",
    department: "Municipal General Services Department",
    solution:
      "Review the complaint, inspect the reported location, identify the responsible municipal department and arrange appropriate corrective action.",
  },
};

// ------------------------------------
// GET COMPLAINT GUIDANCE
// ------------------------------------

function getComplaintGuidance(category) {
  return (
    categoryGuidance[category] ||
    categoryGuidance["General Civic Complaint"]
  );
}

// ------------------------------------
// AUTOMATIC COMPLAINT PROCESSING
// ------------------------------------

const scheduledComplaints = new Set();

function automaticallyResolveComplaint(complaintId) {
  if (scheduledComplaints.has(complaintId)) {
    return;
  }

  scheduledComplaints.add(complaintId);

  // After 2 seconds: Submitted -> In Progress
  setTimeout(() => {
    try {
      const complaint = db.prepare(`
        SELECT *
        FROM complaints
        WHERE id = ?
      `).get(complaintId);

      if (!complaint || complaint.status !== "Submitted") {
        scheduledComplaints.delete(complaintId);
        return;
      }

      db.prepare(`
        UPDATE complaints
        SET status = 'In Progress'
        WHERE id = ?
      `).run(complaintId);

      console.log(
        `Complaint ${complaintId}: Automatically moved to In Progress`
      );

      // After another 2 seconds: In Progress -> Resolved
      setTimeout(() => {
        try {
          const currentComplaint = db.prepare(`
            SELECT *
            FROM complaints
            WHERE id = ?
          `).get(complaintId);

          if (
            !currentComplaint ||
            currentComplaint.status !== "In Progress"
          ) {
            scheduledComplaints.delete(complaintId);
            return;
          }

          const resolutionNote =
            `Automated prototype action: Your complaint was processed and routed to ${currentComplaint.department}. ` +
            `Recommended action: ${currentComplaint.recommended_solution} ` +
            `This is a simulated resolution for demonstration purposes. ` +
            `Actual municipal work has not been independently verified.`;

          const resolvedAt = new Date().toLocaleString("en-IN");

          db.prepare(`
            UPDATE complaints
            SET
              status = 'Resolved',
              resolution_note = ?,
              resolved_at = ?
            WHERE id = ?
          `).run(
            resolutionNote,
            resolvedAt,
            complaintId
          );

          console.log(
            `Complaint ${complaintId}: Automatically marked Resolved`
          );

        } catch (error) {
          console.error(
            "Automatic resolution error:",
            error
          );
        } finally {
          scheduledComplaints.delete(complaintId);
        }

      }, 2000);

    } catch (error) {
      console.error(
        "Automatic processing error:",
        error
      );

      scheduledComplaints.delete(complaintId);
    }

  }, 2000);
}

// ------------------------------------
// INITIALIZE EXISTING COMPLAINTS
// ------------------------------------

const existingComplaints = db.prepare(`
  SELECT id, category
  FROM complaints
  WHERE department IS NULL
     OR department = ''
     OR recommended_solution IS NULL
     OR recommended_solution = ''
`).all();

const updateGuidance = db.prepare(`
  UPDATE complaints
  SET priority = ?,
      department = ?,
      recommended_solution = ?
  WHERE id = ?
`);

const initializeGuidance = db.transaction(() => {
  for (const complaint of existingComplaints) {
    const guidance = getComplaintGuidance(
      complaint.category
    );

    updateGuidance.run(
      guidance.priority,
      guidance.department,
      guidance.solution,
      complaint.id
    );
  }
});

initializeGuidance();

console.log("Civic solution recommendations initialized!");

// Schedule previously registered complaints too.
const pendingComplaints = db.prepare(`
  SELECT id, status
  FROM complaints
  WHERE status = 'Submitted'
     OR status = 'In Progress'
`).all();

for (const complaint of pendingComplaints) {
  if (complaint.status === "Submitted") {
    automaticallyResolveComplaint(complaint.id);
  } else if (complaint.status === "In Progress") {
    // Resume the remaining resolution stage.
    // The function expects Submitted, so use a separate timer.
    const complaintId = complaint.id;

    scheduledComplaints.add(complaintId);

    setTimeout(() => {
      try {
        const current = db.prepare(`
          SELECT *
          FROM complaints
          WHERE id = ?
        `).get(complaintId);

        if (!current || current.status !== "In Progress") {
          return;
        }

        const note =
          `Automated prototype action: Your complaint was processed and routed to ${current.department}. ` +
          `Recommended action: ${current.recommended_solution} ` +
          `This is a simulated resolution for demonstration purposes. ` +
          `Actual municipal work has not been independently verified.`;

        db.prepare(`
          UPDATE complaints
          SET status = 'Resolved',
              resolution_note = ?,
              resolved_at = ?
          WHERE id = ?
        `).run(
          note,
          new Date().toLocaleString("en-IN"),
          complaintId
        );

        console.log(
          `Complaint ${complaintId}: Automatically marked Resolved`
        );

      } catch (error) {
        console.error("Automatic resolution error:", error);
      } finally {
        scheduledComplaints.delete(complaintId);
      }
    }, 2000);
  }
}

// ------------------------------------
// HOME ROUTE
// ------------------------------------

app.get("/", (req, res) => {
  res.json({
    message: "NagrikVoice AI Backend is running successfully!",
    status: "Online",
    features: [
      "Complaint Registration",
      "Automatic Department Assignment",
      "Priority Detection",
      "Civic Solution Recommendations",
      "Automatic Complaint Processing",
      "Automatic Complaint Resolution",
      "Complaint Tracking",
    ],
  });
});

// ------------------------------------
// REGISTER COMPLAINT
// ------------------------------------

app.post("/api/complaints", (req, res) => {
  const {
    description,
    category,
    language,
    location,
    coordinates,
  } = req.body;

  if (!description || !category) {
    return res.status(400).json({
      success: false,
      message: "Description and category are required.",
    });
  }

  let latitude = null;
  let longitude = null;

  if (coordinates) {
    const lat = Number(coordinates.latitude);
    const lng = Number(coordinates.longitude);

    if (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    ) {
      latitude = lat;
      longitude = lng;
    }
  }

  const guidance = getComplaintGuidance(category);

  const newComplaint = {
    id: "NVA-" + Math.floor(
      100000 + Math.random() * 900000
    ),

    description,
    category,
    language: language || "en-IN",
    status: "Submitted",
    date: new Date().toLocaleString("en-IN"),

    location:
      typeof location === "string"
        ? location.trim()
        : "",

    latitude,
    longitude,

    priority: guidance.priority,
    department: guidance.department,
    recommended_solution: guidance.solution,

    resolution_note: "",
    resolved_at: null,
  };

  try {
    const insertComplaint = db.prepare(`
      INSERT INTO complaints (
        id,
        description,
        category,
        language,
        status,
        date,
        location,
        latitude,
        longitude,
        priority,
        department,
        recommended_solution,
        resolution_note,
        resolved_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertComplaint.run(
      newComplaint.id,
      newComplaint.description,
      newComplaint.category,
      newComplaint.language,
      newComplaint.status,
      newComplaint.date,
      newComplaint.location,
      newComplaint.latitude,
      newComplaint.longitude,
      newComplaint.priority,
      newComplaint.department,
      newComplaint.recommended_solution,
      newComplaint.resolution_note,
      newComplaint.resolved_at
    );

    // Start automatic processing after saving.
    automaticallyResolveComplaint(newComplaint.id);

    res.status(201).json({
      success: true,
      message: "Complaint registered successfully!",
      complaint: newComplaint,
    });

  } catch (error) {
    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to save complaint.",
    });
  }
});

// ------------------------------------
// GET ALL COMPLAINTS
// ------------------------------------

app.get("/api/complaints", (req, res) => {
  try {
    const complaints = db.prepare(`
      SELECT *
      FROM complaints
      ORDER BY rowid DESC
    `).all();

    res.json({
      success: true,
      total: complaints.length,
      complaints,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve complaints.",
    });
  }
});

// ------------------------------------
// TRACK COMPLAINT
// ------------------------------------

app.get("/api/complaints/:id", (req, res) => {
  try {
    const complaint = db.prepare(`
      SELECT *
      FROM complaints
      WHERE id = ?
    `).get(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    res.json({
      success: true,
      complaint,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve complaint.",
    });
  }
});

// ------------------------------------
// MANUAL STATUS API (OPTIONAL)
// ------------------------------------

app.patch("/api/complaints/:id/status", (req, res) => {
  const { status, resolutionNote } = req.body;

  const allowedStatuses = [
    "Submitted",
    "In Progress",
    "Resolved",
  ];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid complaint status.",
    });
  }

  try {
    const resolvedAt =
      status === "Resolved"
        ? new Date().toLocaleString("en-IN")
        : null;

    const result = db.prepare(`
      UPDATE complaints
      SET
        status = ?,
        resolution_note = CASE
          WHEN ? = 'Resolved' THEN ?
          ELSE resolution_note
        END,
        resolved_at = ?
      WHERE id = ?
    `).run(
      status,
      status,
      typeof resolutionNote === "string"
        ? resolutionNote.trim()
        : "",
      resolvedAt,
      req.params.id
    );

    if (result.changes === 0) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    const updatedComplaint = db.prepare(`
      SELECT *
      FROM complaints
      WHERE id = ?
    `).get(req.params.id);

    res.json({
      success: true,
      message: "Complaint status updated successfully!",
      complaint: updatedComplaint,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to update complaint status.",
    });
  }
});

// ------------------------------------
// START SERVER
// ------------------------------------

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `NagrikVoice AI Backend running on port ${PORT}`
  );
});