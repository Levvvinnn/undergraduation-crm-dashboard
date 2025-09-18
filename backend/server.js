// backend/server.js
const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
require('dotenv').config();

// Initialize Firebase Admin
const serviceAccount = {
  type: "service_account",
  project_id: process.env.FIREBASE_PROJECT_ID,
  private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
  private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  client_email: process.env.FIREBASE_CLIENT_EMAIL,
  client_id: process.env.FIREBASE_CLIENT_ID,
  auth_uri: "https://accounts.google.com/o/oauth2/auth",
  token_uri: "https://oauth2.googleapis.com/token",
  auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
  client_x509_cert_url: `https://www.googleapis.com/robot/v1/metadata/x509/${process.env.FIREBASE_CLIENT_EMAIL}`
};

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Auth middleware
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid token' });
  }
};

// Routes

// Get all students
app.get('/api/students', authenticateToken, async (req, res) => {
  try {
    const studentsRef = db.collection('students');
    const snapshot = await studentsRef.get();
    
    const students = [];
    snapshot.forEach(doc => {
      students.push({ id: doc.id, ...doc.data() });
    });
    
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single student
app.get('/api/students/:id', authenticateToken, async (req, res) => {
  try {
    const doc = await db.collection('students').doc(req.params.id).get();
    
    if (!doc.exists) {
      return res.status(404).json({ error: 'Student not found' });
    }
    
    res.json({ id: doc.id, ...doc.data() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create student
app.post('/api/students', authenticateToken, async (req, res) => {
  try {
    const docRef = await db.collection('students').add({
      ...req.body,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    const doc = await docRef.get();
    res.status(201).json({ id: doc.id, ...doc.data() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update student
app.put('/api/students/:id', authenticateToken, async (req, res) => {
  try {
    await db.collection('students').doc(req.params.id).update({
      ...req.body,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    const doc = await db.collection('students').doc(req.params.id).get();
    res.json({ id: doc.id, ...doc.data() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add communication
app.post('/api/students/:id/communications', authenticateToken, async (req, res) => {
  try {
    const studentRef = db.collection('students').doc(req.params.id);
    
    await studentRef.update({
      communications: admin.firestore.FieldValue.arrayUnion({
        ...req.body,
        date: new Date().toISOString().split('T')[0],
        addedBy: req.user.email
      }),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    res.json({ message: 'Communication added successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add note
app.post('/api/students/:id/notes', authenticateToken, async (req, res) => {
  try {
    const studentRef = db.collection('students').doc(req.params.id);
    const newNote = {
      id: Date.now(),
      text: req.body.text,
      author: req.user.email,
      date: new Date().toISOString().split('T')[0]
    };
    
    await studentRef.update({
      notes: admin.firestore.FieldValue.arrayUnion(newNote),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    res.json(newNote);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete note
app.delete('/api/students/:id/notes/:noteId', authenticateToken, async (req, res) => {
  try {
    const studentDoc = await db.collection('students').doc(req.params.id).get();
    const studentData = studentDoc.data();
    
    const updatedNotes = studentData.notes.filter(
      note => note.id !== parseInt(req.params.noteId)
    );
    
    await db.collection('students').doc(req.params.id).update({
      notes: updatedNotes,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Initialize sample data endpoint (for testing)
app.post('/api/init-sample-data', authenticateToken, async (req, res) => {
  try {
    const sampleStudents = [
      {
        name: "Sarah Johnson",
        email: "sarah.johnson@email.com",
        phone: "+1 (555) 123-4567",
        country: "United States",
        grade: "12th Grade",
        status: "Applying",
        lastActive: "2025-09-14",
        profileComplete: 85,
        interactions: [
          { date: "2025-09-14", type: "login", description: "Logged in to platform" },
          { date: "2025-09-13", type: "ai_question", description: "Asked AI about essay writing tips" },
          { date: "2025-09-12", type: "document", description: "Uploaded transcript" }
        ],
        communications: [
          { date: "2025-09-10", type: "email", subject: "Welcome to Undergraduation!", status: "sent" }
        ],
        notes: [
          { id: 1, date: "2025-09-14", author: "admin@undergraduation.com", text: "Highly motivated student, targeting Ivy League schools" }
        ],
        aiSummary: "High-performing student with strong academic record. Interested in Computer Science. Shows consistent engagement and asks thoughtful questions."
      },
      {
        name: "Ahmed Hassan",
        email: "ahmed.hassan@email.com",
        phone: "+971 50 123 4567",
        country: "UAE",
        grade: "11th Grade",
        status: "Shortlisting",
        lastActive: "2025-09-13",
        profileComplete: 65,
        interactions: [
          { date: "2025-09-13", type: "login", description: "Browsed university recommendations" },
          { date: "2025-09-11", type: "ai_question", description: "Asked about scholarship opportunities" }
        ],
        communications: [
          { date: "2025-09-09", type: "email", subject: "Scholarship opportunities", status: "opened" }
        ],
        notes: [
          { id: 2, date: "2025-09-13", author: "admin@undergraduation.com", text: "Needs guidance on standardized testing prep" }
        ],
        aiSummary: "International student seeking financial aid. Strong interest in engineering programs. Needs support with test preparation."
      },
      {
        name: "Emma Chen",
        email: "emma.chen@email.com",
        phone: "+86 138 0013 8000",
        country: "China",
        grade: "12th Grade",
        status: "Submitted",
        lastActive: "2025-09-12",
        profileComplete: 95,
        interactions: [
          { date: "2025-09-12", type: "document", description: "Submitted final essay draft" },
          { date: "2025-09-10", type: "ai_question", description: "Asked about interview preparation" }
        ],
        communications: [
          { date: "2025-09-11", type: "email", subject: "Congratulations on submitting applications!", status: "sent" }
        ],
        notes: [
          { id: 3, date: "2025-09-12", author: "admin@undergraduation.com", text: "Excellent student, likely to get into top-choice schools" }
        ],
        aiSummary: "Highly organized and prepared student. Completed applications ahead of schedule. Strong candidate for competitive programs."
      },
      {
        name: "Carlos Rodriguez",
        email: "carlos.rodriguez@email.com",
        phone: "+52 55 1234 5678",
        country: "Mexico",
        grade: "12th Grade",
        status: "Exploring",
        lastActive: "2025-09-08",
        profileComplete: 30,
        interactions: [
          { date: "2025-09-08", type: "login", description: "First login, browsed platform features" }
        ],
        communications: [
          { date: "2025-09-07", type: "email", subject: "Welcome! Get started with your college journey", status: "sent" }
        ],
        notes: [],
        aiSummary: "New user, needs onboarding support. Shown interest in business programs. Requires encouragement to complete profile."
      },
      {
        name: "Priya Patel",
        email: "priya.patel@email.com",
        phone: "+91 98765 43210",
        country: "India",
        grade: "12th Grade",
        status: "Applying",
        lastActive: "2025-09-15",
        profileComplete: 75,
        interactions: [
          { date: "2025-09-15", type: "ai_question", description: "Asked about STEM programs in US universities" },
          { date: "2025-09-14", type: "document", description: "Uploaded recommendation letters" }
        ],
        communications: [
          { date: "2025-09-12", type: "email", subject: "STEM scholarship opportunities", status: "opened" }
        ],
        notes: [
          { id: 4, date: "2025-09-15", author: "admin@undergraduation.com", text: "Strong in mathematics, interested in engineering" }
        ],
        aiSummary: "Academically strong student from India. Focused on STEM programs with scholarship potential. Shows great promise in engineering fields."
      },
      {
        name: "James Mitchell",
        email: "james.mitchell@email.com",
        phone: "+44 20 7946 0958",
        country: "United Kingdom",
        grade: "A-Level Year 2",
        status: "Shortlisting",
        lastActive: "2025-09-11",
        profileComplete: 55,
        interactions: [
          { date: "2025-09-11", type: "login", description: "Researched university rankings" },
          { date: "2025-09-09", type: "ai_question", description: "Asked about differences between US and UK applications" }
        ],
        communications: [
          { date: "2025-09-08", type: "email", subject: "UK vs US university applications", status: "delivered" }
        ],
        notes: [],
        aiSummary: "International student comparing education systems. Needs guidance on application differences. Strong academic background in humanities."
      }
    ];

    const batch = db.batch();
    sampleStudents.forEach(student => {
      const docRef = db.collection('students').doc();
      batch.set(docRef, {
        ...student,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
    });

    await batch.commit();
    res.json({ message: 'Sample data initialized successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Backend is running!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});