import React, { useState, useEffect } from 'react';
import { Search, Filter, Plus, Mail, Phone, Calendar, User, BookOpen, FileText, MessageSquare, Bell, ChevronRight, Edit2, Trash2, Save, X } from 'lucide-react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import { apiService } from './services/api';
import Login from './components/Login';

// Import original mock data as fallback
const mockStudents = [
  {
    id: 1,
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
      { date: "2025-09-10", type: "email", subject: "Welcome to Undergraduation!", status: "sent" },
      { date: "2025-09-08", type: "sms", subject: "Reminder: Complete your profile", status: "delivered" }
    ],
    notes: [
      { id: 1, date: "2025-09-14", author: "John Doe", text: "Student is highly motivated, focus on Ivy League schools" }
    ],
    aiSummary: "High-performing student with strong academic record. Interested in Computer Science. Shows consistent engagement and asks thoughtful questions."
  },
  {
    id: 2,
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
      { date: "2025-09-09", type: "email", subject: "Scholarship opportunities in your region", status: "opened" }
    ],
    notes: [
      { id: 2, date: "2025-09-13", author: "Jane Smith", text: "Needs guidance on standardized testing prep" }
    ],
    aiSummary: "International student seeking financial aid. Strong interest in engineering programs. Needs support with test preparation."
  },
  {
    id: 3,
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
      { date: "2025-09-11", type: "email", subject: "Congratulations on submitting your applications!", status: "sent" }
    ],
    notes: [
      { id: 3, date: "2025-09-12", author: "Mike Wilson", text: "Excellent student, likely to get into top-choice schools" }
    ],
    aiSummary: "Highly organized and prepared student. Completed applications ahead of schedule. Strong candidate for competitive programs."
  },
  {
    id: 4,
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
  }
];

const statusColors = {
  "Exploring": "bg-gray-100 text-gray-800",
  "Shortlisting": "bg-blue-100 text-blue-800",
  "Applying": "bg-yellow-100 text-yellow-800",
  "Submitted": "bg-green-100 text-green-800"
};

const CRMDashboard = () => {
  // Authentication state
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  // Existing state
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [countryFilter, setCountryFilter] = useState("All");
  const [quickFilter, setQuickFilter] = useState("All");
  const [newNote, setNewNote] = useState("");
  const [editingNote, setEditingNote] = useState(null);
  const [showCommunicationModal, setShowCommunicationModal] = useState(false);
  const [communicationType, setCommunicationType] = useState("email");
  const [communicationSubject, setCommunicationSubject] = useState("");
  const [communicationMessage, setCommunicationMessage] = useState("");
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [reminderDate, setReminderDate] = useState("");
  const [reminderTask, setReminderTask] = useState("");
  const [showManualLogModal, setShowManualLogModal] = useState(false);
  const [manualLogType, setManualLogType] = useState("call");
  const [manualLogDescription, setManualLogDescription] = useState("");
  const [loading, setLoading] = useState(false);

  // Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setAuthLoading(false);
      if (user) {
        loadStudents();
      }
    });
    return () => unsubscribe();
  }, []);

  // Load students from API
  const loadStudents = async () => {
    setLoading(true);
    try {
      const response = await apiService.getStudents();
      setStudents(response.data);
    } catch (error) {
      console.error('Error loading students:', error);
      // Fallback to mock data if API fails
      setStudents(mockStudents);
    } finally {
      setLoading(false);
    }
  };

  // Initialize sample data (for first time setup)
  const initializeSampleData = async () => {
    try {
      await apiService.initSampleData();
      await loadStudents();
      alert('Sample data initialized successfully!');
    } catch (error) {
      console.error('Error initializing sample data:', error);
      alert('Error initializing data. Using mock data instead.');
      setStudents(mockStudents);
    }
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setStudents([]);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  // Filter students based on search and filters
  useEffect(() => {
    let filtered = students.filter(student => {
      const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          student.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === "All" || student.status === statusFilter;
      const matchesCountry = countryFilter === "All" || student.country === countryFilter;
      
      let matchesQuickFilter = true;
      if (quickFilter === "Not contacted in 7 days") {
        const lastContact = new Date(student.communications[0]?.date || "2025-09-01");
        const daysDiff = (new Date() - lastContact) / (1000 * 60 * 60 * 24);
        matchesQuickFilter = daysDiff > 7;
      } else if (quickFilter === "High intent") {
        matchesQuickFilter = student.status === "Applying" || student.status === "Submitted";
      } else if (quickFilter === "Needs essay help") {
        matchesQuickFilter = student.profileComplete < 70 && student.status !== "Exploring";
      }

      return matchesSearch && matchesStatus && matchesCountry && matchesQuickFilter;
    });
    setFilteredStudents(filtered);
  }, [students, searchTerm, statusFilter, countryFilter, quickFilter]);

  const addNote = async () => {
    if (!newNote.trim()) return;
    
    try {
      await apiService.addNote(selectedStudent.id, { text: newNote });
      await loadStudents();
      
      // Update selected student
      const updatedStudent = students.find(s => s.id === selectedStudent.id);
      setSelectedStudent(updatedStudent);
      setNewNote("");
    } catch (error) {
      console.error('Error adding note:', error);
      // Fallback to local state update
      const updatedStudents = students.map(student => {
        if (student.id === selectedStudent.id) {
          const updatedStudent = {
            ...student,
            notes: [...student.notes, {
              id: Date.now(),
              date: new Date().toISOString().split('T')[0],
              author: user.email,
              text: newNote
            }]
          };
          setSelectedStudent(updatedStudent);
          return updatedStudent;
        }
        return student;
      });
      
      setStudents(updatedStudents);
      setNewNote("");
    }
  };

  const deleteNote = (noteId) => {
    const updatedStudents = students.map(student => {
      if (student.id === selectedStudent.id) {
        const updatedStudent = {
          ...student,
          notes: student.notes.filter(note => note.id !== noteId)
        };
        setSelectedStudent(updatedStudent);
        return updatedStudent;
      }
      return student;
    });
    
    setStudents(updatedStudents);
  };

  const updateNote = (noteId, newText) => {
    const updatedStudents = students.map(student => {
      if (student.id === selectedStudent.id) {
        const updatedStudent = {
          ...student,
          notes: student.notes.map(note => 
            note.id === noteId ? { ...note, text: newText } : note
          )
        };
        setSelectedStudent(updatedStudent);
        return updatedStudent;
      }
      return student;
    });
    
    setStudents(updatedStudents);
    setEditingNote(null);
  };

  const sendCommunication = async () => {
    try {
      await apiService.addCommunication(selectedStudent.id, {
        type: 'email',
        subject: communicationSubject,
        status: 'sent'
      });
      await loadStudents();
      
      // Update selected student
      const updatedStudent = students.find(s => s.id === selectedStudent.id);
      setSelectedStudent(updatedStudent);
      
      setShowCommunicationModal(false);
      setCommunicationSubject("");
      setCommunicationMessage("");
    } catch (error) {
      console.error('Error sending communication:', error);
      // Fallback to local state update
      const newComm = {
        date: new Date().toISOString().split('T')[0],
        type: 'email',
        subject: communicationSubject,
        status: "sent"
      };

      const updatedStudents = students.map(student => {
        if (student.id === selectedStudent.id) {
          const updatedStudent = {
            ...student,
            communications: [newComm, ...student.communications]
          };
          setSelectedStudent(updatedStudent);
          return updatedStudent;
        }
        return student;
      });
      
      setStudents(updatedStudents);
      setShowCommunicationModal(false);
      setCommunicationSubject("");
      setCommunicationMessage("");
    }
  };

  const addManualLog = async () => {
    try {
      await apiService.addCommunication(selectedStudent.id, {
        type: manualLogType,
        subject: manualLogDescription,
        status: 'completed'
      });
      await loadStudents();
      
      // Update selected student
      const updatedStudent = students.find(s => s.id === selectedStudent.id);
      setSelectedStudent(updatedStudent);
      
      setShowManualLogModal(false);
      setManualLogDescription("");
    } catch (error) {
      console.error('Error adding manual log:', error);
      // Fallback to local state update
      const newComm = {
        date: new Date().toISOString().split('T')[0],
        type: manualLogType,
        subject: manualLogDescription,
        status: "completed"
      };

      const updatedStudents = students.map(student => {
        if (student.id === selectedStudent.id) {
          const updatedStudent = {
            ...student,
            communications: [newComm, ...student.communications]
          };
          setSelectedStudent(updatedStudent);
          return updatedStudent;
        }
        return student;
      });
      
      setStudents(updatedStudents);
      setShowManualLogModal(false);
      setManualLogDescription("");
    }
  };

  const scheduleReminder = () => {
    // In a real app, this would integrate with a task management system
    alert(`Reminder scheduled for ${reminderDate}: ${reminderTask}`);
    setShowReminderModal(false);
    setReminderDate("");
    setReminderTask("");
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return "bg-green-500";
    if (progress >= 60) return "bg-yellow-500";
    return "bg-red-500";
  };

  const getSummaryStats = () => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    return {
      total: students.length,
      active: students.filter(s => new Date(s.lastActive) >= sevenDaysAgo).length,
      applying: students.filter(s => s.status === "Applying").length,
      submitted: students.filter(s => s.status === "Submitted").length,
      essayStage: students.filter(s => s.status === "Applying" && s.profileComplete < 85).length,
      notContactedWeek: students.filter(s => {
        if (s.communications.length === 0) return true;
        const lastContactDate = new Date(s.communications[0].date);
        return (new Date() - lastContactDate) / (1000 * 60 * 60 * 24) > 7;
      }).length
    };
  };

  const stats = getSummaryStats();
  const countries = [...new Set(students.map(s => s.country))];

  // Show loading while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  // Show login if not authenticated
  if (!user) {
    return <Login onLogin={setUser} />;
  }

  if (selectedStudent) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button 
                  onClick={() => setSelectedStudent(null)}
                  className="text-gray-600 hover:text-gray-900"
                >
                  ← Back to Directory
                </button>
                <h1 className="text-2xl font-bold text-gray-900">{selectedStudent.name}</h1>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[selectedStudent.status]}`}>
                  {selectedStudent.status}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <button 
                  onClick={() => setShowManualLogModal(true)}
                  className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 flex items-center space-x-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Log Communication</span>
                </button>
                <button 
                  onClick={() => setShowCommunicationModal(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                >
                  <Mail className="w-4 h-4" />
                  <span>Send Email</span>
                </button>
                <button 
                  onClick={() => setShowReminderModal(true)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Set Reminder</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">Email:</span>
                    <span className="font-medium">{selectedStudent.email}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">Phone:</span>
                    <span className="font-medium">{selectedStudent.phone}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <BookOpen className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">Grade:</span>
                    <span className="font-medium">{selectedStudent.grade}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-gray-600">Country:</span>
                    <span className="font-medium">{selectedStudent.country}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">Last Active:</span>
                    <span className="font-medium">{selectedStudent.lastActive}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Application Progress</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Profile Completion</span>
                    <span>{selectedStudent.profileComplete}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${getProgressColor(selectedStudent.profileComplete)}`}
                      style={{ width: `${selectedStudent.profileComplete}%` }}
                    ></div>
                  </div>
                  <div className="text-sm text-gray-600">
                    Status: <span className="font-medium">{selectedStudent.status}</span>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  <span>AI Summary</span>
                </h3>
                <p className="text-gray-700 text-sm leading-relaxed">{selectedStudent.aiSummary}</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Recent Interactions</h3>
                <div className="space-y-4">
                  {selectedStudent.interactions.map((interaction, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">{interaction.description}</div>
                        <div className="text-xs text-gray-500">{interaction.date}</div>
                      </div>
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {interaction.type}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Communication History</h3>
                <div className="space-y-4">
                  {selectedStudent.communications.map((comm, index) => (
                    <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium text-sm">{comm.subject}</div>
                          <div className="text-xs text-gray-500">{comm.date}</div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                            {comm.status}
                          </span>
                          <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {comm.type}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Internal Notes</h3>
                
                <div className="mb-6">
                  <textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add a new note about this student..."
                    className="w-full border rounded-lg p-3 text-sm resize-none"
                    rows="3"
                  />
                  <button
                    onClick={addNote}
                    className="mt-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Note</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {selectedStudent.notes.map((note) => (
                    <div key={note.id} className="border rounded-lg p-4">
                      {editingNote === note.id ? (
                        <div>
                          <textarea
                            defaultValue={note.text}
                            className="w-full border rounded p-2 text-sm"
                            rows="3"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && e.ctrlKey) {
                                updateNote(note.id, e.target.value);
                              }
                            }}
                            id={`note-${note.id}`}
                          />
                          <div className="flex justify-end space-x-2 mt-2">
                            <button
                              onClick={() => {
                                const textarea = document.getElementById(`note-${note.id}`);
                                updateNote(note.id, textarea.value);
                              }}
                              className="text-green-600 hover:text-green-800"
                            >
                              <Save className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditingNote(null)}
                              className="text-gray-600 hover:text-gray-800"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div className="text-sm text-gray-700 mb-2">{note.text}</div>
                          <div className="flex justify-between items-center text-xs text-gray-500">
                            <span>{note.author} • {note.date}</span>
                            <div className="flex space-x-2">
                              <button
                                onClick={() => setEditingNote(note.id)}
                                className="text-blue-600 hover:text-blue-800"
                              >
                                <Edit2 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => deleteNote(note.id)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {showCommunicationModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Send Follow-up Email</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Subject</label>
                  <input
                    value={communicationSubject}
                    onChange={(e) => setCommunicationSubject(e.target.value)}
                    className="w-full border rounded-lg p-2"
                    placeholder="Email subject"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Message</label>
                  <textarea
                    value={communicationMessage}
                    onChange={(e) => setCommunicationMessage(e.target.value)}
                    className="w-full border rounded-lg p-2 resize-none"
                    rows="4"
                    placeholder="Email content..."
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowCommunicationModal(false)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={sendCommunication}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Send Email
                </button>
              </div>
            </div>
          </div>
        )}

        {showManualLogModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Log Communication</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Type</label>
                  <select
                    value={manualLogType}
                    onChange={(e) => setManualLogType(e.target.value)}
                    className="w-full border rounded-lg p-2"
                  >
                    <option value="call">Phone Call</option>
                    <option value="meeting">In-Person Meeting</option>
                    <option value="email">Email Conversation</option>
                    <option value="text">Text Message</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <textarea
                    value={manualLogDescription}
                    onChange={(e) => setManualLogDescription(e.target.value)}
                    className="w-full border rounded-lg p-2 resize-none"
                    rows="4"
                    placeholder="e.g., Called student to discuss essay requirements and deadlines"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowManualLogModal(false)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={addManualLog}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                >
                  Log Communication
                </button>
              </div>
            </div>
          </div>
        )}

        {showReminderModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Schedule Reminder</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Date</label>
                  <input
                    type="date"
                    value={reminderDate}
                    onChange={(e) => setReminderDate(e.target.value)}
                    className="w-full border rounded-lg p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Task/Reminder</label>
                  <textarea
                    value={reminderTask}
                    onChange={(e) => setReminderTask(e.target.value)}
                    className="w-full border rounded-lg p-2 resize-none"
                    rows="3"
                    placeholder="e.g., Follow up on application status, Check if student needs essay help"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowReminderModal(false)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={scheduleReminder}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  Schedule Reminder
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Student CRM Dashboard</h1>
              <p className="text-gray-600 mt-1">Manage student interactions and track application progress</p>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {user?.email || 'Admin'}</span>
              {students.length === 0 && (
                <button
                  onClick={initializeSampleData}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover-bg-green-700"
                  disabled={loading}
                >
                  {loading ? 'Loading...' : 'Load Sample Data'}
                </button>
              )}
              <button
                onClick={handleLogout}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover-bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {students.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8 text-center">
            <h3 className="text-lg font-semibold mb-4">No Students Found</h3>
            <p className="text-gray-600 mb-4">Get started by loading sample data to see how the CRM works.</p>
            <button
              onClick={initializeSampleData}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover-bg-green-700"
              disabled={loading}
            >
              {loading ? 'Loading Sample Data...' : 'Load Sample Data'}
            </button>
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-6 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Students</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <User className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active (7 days)</p>
                <p className="text-3xl font-bold text-green-900">{stats.active}</p>
              </div>
              <Bell className="w-8 h-8 text-green-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Essay Stage</p>
                <p className="text-3xl font-bold text-yellow-900">{stats.essayStage}</p>
              </div>
              <FileText className="w-8 h-8 text-yellow-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Applications Submitted</p>
                <p className="text-3xl font-bold text-blue-900">{stats.submitted}</p>
              </div>
              <BookOpen className="w-8 h-8 text-blue-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Currently Applying</p>
                <p className="text-3xl font-bold text-purple-900">{stats.applying}</p>
              </div>
              <MessageSquare className="w-8 h-8 text-purple-500" />
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Need Contact</p>
                <p className="text-3xl font-bold text-red-900">{stats.notContactedWeek}</p>
              </div>
              <Mail className="w-8 h-8 text-red-500" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex flex-col lg:flex-row space-y-4 lg:space-y-0 lg:space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search students by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="flex space-x-4">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              >
                <option value="All">All Status</option>
                <option value="Exploring">Exploring</option>
                <option value="Shortlisting">Shortlisting</option>
                <option value="Applying">Applying</option>
                <option value="Submitted">Submitted</option>
              </select>

              <select
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              >
                <option value="All">All Countries</option>
                {countries.map(country => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </select>

              <select
                value={quickFilter}
                onChange={(e) => setQuickFilter(e.target.value)}
                className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              >
                <option value="All">All Students</option>
                <option value="Not contacted in 7 days">Not contacted in 7 days</option>
                <option value="High intent">High intent</option>
                <option value="Needs essay help">Needs essay help</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b">
            <h2 className="text-xl font-semibold">Student Directory</h2>
            <p className="text-gray-600 text-sm">Showing {filteredStudents.length} students</p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Country</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Active</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedStudent(student)}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                            <User className="w-5 h-5 text-gray-600" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{student.name}</div>
                          <div className="text-sm text-gray-500">{student.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{student.country}</div>
                      <div className="text-sm text-gray-500">{student.grade}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColors[student.status]}`}>
                        {student.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-1">
                          <div className="flex justify-between text-sm mb-1">
                            <span>Profile</span>
                            <span>{student.profileComplete}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${getProgressColor(student.profileComplete)}`}
                              style={{ width: `${student.profileComplete}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.lastActive}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button className="text-indigo-600 hover:text-indigo-900 flex items-center space-x-1">
                        <span>View</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CRMDashboard;