# Undergraduation.com Admin CRM Dashboard

A full-stack internal CRM dashboard for managing student interactions and tracking application progress on the Undergraduation.com platform.

## 🚀 Live Demo
- **Frontend**: [Add your Vercel URL here after deployment]
- **Backend**: Hosted locally (instructions below)

## 📋 Features

### ✅ Student Directory View
- Complete table view with advanced filtering and search
- Key columns: Name, Email, Country, Application Status, Last Active
- Click to open detailed student profiles
- Real-time data from Firebase Firestore

### ✅ Individual Student Profile View
- Comprehensive student information display
- Interaction timeline (logins, AI questions, document uploads)
- Communication history with status tracking
- Internal notes system (add/edit/delete)
- Visual progress bars based on application stage
- AI-generated student summaries

### ✅ Communication Tools
- **Manual Communication Logging**: Log phone calls, meetings, emails
- **Follow-up Email Triggers**: Send mock follow-up emails
- **Task Scheduling**: Set reminders for team follow-ups

### ✅ Insights & Analytics
- Summary statistics dashboard (6 key metrics)
- Smart quick filters:
  - Students not contacted in 7 days
  - High intent students (applying/submitted)
  - Students needing essay help
- Real-time filtering by status, country, and engagement level

### ✅ Bonus Features
- **AI Student Summaries**: Mock AI-generated insights for each student
- **Real-time Authentication**: Firebase Auth integration
- **Persistent Data**: Firebase Firestore database
- **Responsive Design**: Works on desktop and mobile

## 🛠 Tech Stack

### Frontend
- **React 18** - UI Framework
- **Firebase Auth** - Authentication
- **Axios** - API Communication
- **Lucide React** - Icons
- **Custom CSS** - Styling (Tailwind-inspired)

### Backend
- **Node.js & Express.js** - REST API Server
- **Firebase Admin SDK** - Database & Auth
- **Firebase Firestore** - NoSQL Database
- **CORS** - Cross-origin requests
- **dotenv** - Environment management

### Database Schema
```javascript
Student {
  id: string,
  name: string,
  email: string,
  phone: string,
  country: string,
  grade: string,
  status: "Exploring" | "Shortlisting" | "Applying" | "Submitted",
  lastActive: string,
  profileComplete: number,
  interactions: Array<{date, type, description}>,
  communications: Array<{date, type, subject, status}>,
  notes: Array<{id, date, author, text}>,
  aiSummary: string
}
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js 16+
- Firebase Account
- Git

### 1. Clone Repository
```bash
git clone [your-github-url]
cd undergraduation-crm-dashboard
```

### 2. Backend Setup
```bash
cd backend
npm install

# Create .env file with your Firebase credentials:
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_ID=your-private-key-id
FIREBASE_PRIVATE_KEY="your-private-key"
FIREBASE_CLIENT_EMAIL=your-client-email
FIREBASE_CLIENT_ID=your-client-id
PORT=5000

# Start backend server
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install

# Start React development server
npm start
```

### 4. Initialize Data
1. Open http://localhost:3000
2. Sign up/Login with any email
3. Click "Load Sample Data" to populate with test students
4. Explore all CRM features

## 🎯 API Endpoints

### Authentication
All endpoints require Firebase ID token in Authorization header

### Students
- `GET /api/students` - Get all students
- `GET /api/students/:id` - Get single student
- `POST /api/students` - Create student
- `PUT /api/students/:id` - Update student

### Communications
- `POST /api/students/:id/communications` - Add communication log

### Notes
- `POST /api/students/:id/notes` - Add note
- `DELETE /api/students/:id/notes/:noteId` - Delete note

### Utilities
- `POST /api/init-sample-data` - Initialize with sample data
- `GET /api/health` - Health check

## 🎬 Demo Script

For the Loom video demonstration:

1. **Overview** (2 min): Show dashboard, explain purpose and key metrics
2. **Student Directory** (3 min): Demonstrate search, filters, and sorting
3. **Student Profile** (4 min): Deep dive into individual student view
4. **Communication Tools** (2 min): Show logging, email, and reminders
5. **Data Management** (1 min): Add notes, update information

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd frontend
vercel deploy --prod
```

### Backend (Railway/Render)
- Deploy backend to Railway or Render
- Update frontend API URL in `src/services/api.js`

## 🔮 Next Steps

### Phase 2 Features
- **Real Email Integration**: Customer.io integration
- **Advanced Analytics**: Charts and graphs
- **Bulk Operations**: Mass email sending
- **Document Management**: File upload system
- **Advanced Filtering**: Date ranges, custom queries
- **Real-time Notifications**: WebSocket integration
- **Role-based Access**: Admin vs staff permissions

### Technical Improvements
- **Unit Testing**: Jest & React Testing Library
- **Performance**: React.memo, useMemo optimization
- **Error Handling**: Global error boundaries
- **Logging**: Winston logging system
- **Caching**: Redis for session management

## 👨‍💻 Developer

**Levin** - Software Development Intern Applicant
- Leveraged AI assistance for rapid development
- Full-stack implementation in under 48 hours
- Focus on user experience and clean architecture

## 📄 License

This project was created for the Undergraduation.com technical assessment.# undergraduation-crm-dashboard
