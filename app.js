const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const multer = require("multer");
const app = express();

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: false }));

// Set up multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/images'); // Directory to save uploaded files
    },
    filename: (req, file, cb) => {
        cb(null, file.originalname);
    }
});
const upload = multer({ storage: storage });

// MySQL Connection
const connection = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "RP738964$",
    database: "c237_studentlistapp"
});

connection.connect((err) => {
    if (err) {
        console.log(err);
    } else {
        console.log("Connected to MySQL");
    }
});

// Home Page
app.get("/", (req, res) => {

    connection.query("SELECT * FROM student", (err, results) => {

        if (err) {
            console.log(err);
        } else {
            res.render("index", {
                students: results
            });
        }

    });

});

// Add Student Page
app.get("/student", (req, res) => {
    res.render("addStudent");
});

// Insert Student
app.post("/student", upload.single("image"), (req, res) => {

    // const { name, dob, contact, image } = req.body;
    const { name, dob, contact } = req.body;
    let image;
    if (req.file) {
        image = req.file.filename; // Save only the filename
    } else {
        image = null;
    }
    const sql = "INSERT INTO student(name,dob,contact,image) VALUES (?,?,?,?)";

    connection.query(sql, [name, dob, contact, image], (err, result) => {

        if (err) {
            console.log(err);
        } else {
            res.redirect("/");
        }

    });

});

// View One Student
app.get("/student/:id", (req, res) => {

    const id = req.params.id;

    connection.query(
        "SELECT * FROM student WHERE studentId=?",
        [id],
        (err, results) => {

            if (err) {
                console.log(err);
            } else {

                res.render("student", {
                    student: results[0]
                });

            }

        });

});

app.get("/editStudent/:id", (req, res) => {
    const studentId = req.params.id;
    const sql = "SELECT * FROM student WHERE studentId = ?";

    connection.query(sql, [studentId], (error, results) => {
        if (error) {
            console.error("Database query error:", error.message);
            return res.send("Error retrieving student by ID");
        }

        if (results.length > 0) {
            res.render("editStudent", { student: results[0] });
        } else {
            res.send("Student not found");
        }
    });
})

app.post("/editStudent/:id", upload.single("image"), (req, res) => {
    const studentId = req.params.id;
    const { name, dob, contact, image } = req.body;
    let image = req.body.currentImage; //retrieve current image filename
    if (req.file) { //if new image is uploaded
        image = req.file.filename; // set image to be new image filename
    }

    const sql = "UPDATE student SET name = ?, dob = ?, contact = ?, image = ? WHERE studentId = ?";

    connection.query(sql, [name, dob, contact, image, studentId], (error, results) => {
        if (error) {
            console.error("Error updating student:", error);
            res.send("Error updating student");
        } else {
            res.redirect("/");
        }
    });
});


app.get("/deleteStudent/:id", (req, res) => {
    const studentId = req.params.id;
    const sql = "DELETE FROM student WHERE studentId = ?";

    connection.query(sql, [studentId], (error, results) => {
        if (error) {
            console.error("Error deleting student:", error);
            res.send("Error deleting student");
        } else {
            res.redirect("/");
        }
    });
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});