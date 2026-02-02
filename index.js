const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

// Middleware
app.use(express.json());

// Helper function to read data from file
const readData = () => {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            // Create file if it doesn't exist
            fs.writeFileSync(DATA_FILE, '[]', 'utf8');
            return [];
        }
        const jsonData = fs.readFileSync(DATA_FILE, 'utf8');
        // Handle empty file case
        if (!jsonData.trim()) return [];
        return JSON.parse(jsonData);
    } catch (error) {
        console.error("Error reading data:", error);
        return [];
    }
};

// Helper function to write data to file
const writeData = (data) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
        console.error("Error writing data:", error);
    }
};

// 1. POST /students - Add a new student
app.post('/students', (req, res) => {
    const { name, email, course } = req.body;

    if (!name || !email || !course) {
        return res.status(400).json({ message: "All fields are required (name, email, course)" });
    }

    const students = readData();
    
    // Generate new ID (simple auto-increment based on last item, or 1 if empty)
    const lastId = students.length > 0 ? students[students.length - 1].id : 0;
    const newId = lastId + 1;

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

// 2. GET /students - Fetch all students
app.get('/students', (req, res) => {
    const students = readData();
    res.json(students);
});

// 3. GET /students/:id - Fetch a single student by id
app.get('/students/:id', (req, res) => {
    const students = readData();
    const studentId = parseInt(req.params.id);
    const student = students.find(s => s.id === studentId);

    if (student) {
        res.json(student);
    } else {
        res.status(404).json({ message: "Student not found" });
    }
});

// 4. PUT /students/:id - Update an existing student
app.put('/students/:id', (req, res) => {
    const students = readData();
    const studentId = parseInt(req.params.id);
    const index = students.findIndex(s => s.id === studentId);

    if (index !== -1) {
        const { name, email, course } = req.body;
        
        // Update fields if provided, otherwise keep existing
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
    const index = students.findIndex(s => s.id === studentId);

    if (index !== -1) {
        const deletedStudent = students[index];
        students = students.filter(s => s.id !== studentId);
        writeData(students);
        res.json({ message: "Student deleted successfully", student: deletedStudent });
    } else {
        res.status(404).json({ message: "Student not found" });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
