const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

// Middleware to parse JSON bodies
app.use(express.json());

// Helper function: Read data from JSON file
const readData = () => {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            fs.writeFileSync(DATA_FILE, '[]', 'utf8'); // Create if missing
            return [];
        }
        const jsonData = fs.readFileSync(DATA_FILE, 'utf8');
        return jsonData.trim() ? JSON.parse(jsonData) : [];
    } catch (error) {
        console.error("Error reading data:", error);
        return [];
    }
};

// Helper function: Write data to JSON file
const writeData = (data) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
        console.error("Error writing data:", error);
    }
};

// --- API Endpoints ---

// 1. GET /students - Fetch all students
app.get('/students', (req, res) => {
    const students = readData();
    res.json(students);
});

// 2. GET /students/:id - Fetch a single student by ID
app.get('/students/:id', (req, res) => {
    const students = readData();
    const student = students.find(s => s.id === parseInt(req.params.id));

    if (student) {
        res.json(student);
    } else {
        res.status(404).json({ message: "Student not found" });
    }
});

// 3. POST /students - Add a new student
app.post('/students', (req, res) => {
    const { name, email, course } = req.body;

    // Validation
    if (!name || !email || !course) {
        return res.status(400).json({ message: "All fields (name, email, course) are required" });
    }

    const students = readData();
    // Auto-generate ID: last ID + 1, or 1 if empty
    const newId = students.length > 0 ? students[students.length - 1].id + 1 : 1;

    const newStudent = {
        id: newId,
        name,
        email,
        course
    };

    students.push(newStudent);
    writeData(students);

    res.status(201).json(newStudent);
});

// 4. PUT /students/:id - Update a student
app.put('/students/:id', (req, res) => {
    const students = readData();
    const studentId = parseInt(req.params.id);
    const index = students.findIndex(s => s.id === studentId);

    if (index !== -1) {
        const { name, email, course } = req.body;

        // Update fields if provided
        students[index] = {
            ...students[index],
            name: name || students[index].name,
            email: email || students[index].email,
            course: course || students[index].course
        };

        writeData(students);
        res.json(students[index]);
    } else {
        res.status(404).json({ message: "Student not found" });
    }
});

// 5. DELETE /students/:id - Delete a student
app.delete('/students/:id', (req, res) => {
    let students = readData();
    const studentId = parseInt(req.params.id);
    const initialLength = students.length;

    students = students.filter(s => s.id !== studentId);

    if (students.length < initialLength) {
        writeData(students);
        res.json({ message: "Student deleted successfully" });
    } else {
        res.status(404).json({ message: "Student not found" });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server started on port ${PORT}`);
});
