# Scholaria - Academic Management System

A comprehensive microservices-based academic management platform built with FastAPI (backend) and Next.js (frontend) for managing educational institutions, tracking student attendance, scheduling classes, and facilitating communication between students, professors, directors, and administrators.

## 🏗️ Architecture

This project follows a **microservices architecture** with separate services handling different domains:

```
scholaria/
├── frontend/              # Next.js 15 + React 19 + TypeScript
├── micr1/                 # Authentication Service (Port 8000)
├── service_ref/           # Reference Data Service (Port 8001)
├── service_schedule/      # Schedule Management Service (Port 8003)
├── service_absence/       # Absence Tracking Service (Port 8004)
├── service_message/       # Messaging Service (Port 8005)
├── service_statistique/   # Statistics & Analytics Service (Port 8006)
└── service_evenement/     # Events & Makeup Classes Service (Port 8007)
```

## ✨ Key Features

### 👥 User Management
- **Multi-role System**: Admin, Director, Professor, Student
- **User Registration & Authentication**: JWT-based authentication
- **Profile Management**: Profile pictures (Cloudinary integration), bio, personal information
- **Password Management**: Secure password change functionality
- **Country Selection**: International user support

### 🏫 Department & Class Management
- **Department Creation**: Create and manage academic departments
- **Director Assignment**: Assign directors to departments
- **Class Management**: Create classes within departments with capacity tracking
- **Subject-Professor Assignment**: Link professors to subjects in specific classes
- **Student Enrollment**: Assign students to classes and specialties

### 📅 Schedule Management
- **Session Creation**: Schedule class sessions with professors, rooms, and subjects
- **Room Management**: Track and assign rooms to sessions
- **Multi-perspective Views**: 
  - Students can view their class schedules
  - Professors can view their teaching schedule
  - Directors can view departmental schedules
  - Admins have full schedule visibility

### ✅ Absence Tracking System
- **Absence Recording**: Professors mark student absences per session
- **Absence Justification**: Students can submit justification requests with supporting documents
- **Approval Workflow**: Directors review and approve/reject absence justifications
- **Absence History**: 
  - Students view their absence records by session/subject
  - Professors track absences in their classes
  - Directors monitor department-wide absences
  - Admins access institution-wide absence data

### 📊 Statistics & Analytics
- **Class-level Statistics**: Attendance rates, absence patterns per class
- **Department-level Statistics**: Departmental performance metrics
- **Institution-wide Analytics**: Global statistics across all departments
- **Session Management**: Track and delete sessions with analytics

### 📧 Messaging System
- **Internal Communication**: Send messages between users
- **Message Management**: Edit and delete sent messages
- **Role-based Messaging**: Different messaging interfaces for each role
- **Message Fetching**: View received messages by role

### 🎉 Events Management
- **Event Creation**: Admins create institutional events
- **Event Registration**: Users can register/unregister for events
- **Event Moderation**: Full CRUD operations on events
- **Attendee Tracking**: View registered attendees per event
- **User Events Dashboard**: Users view their registered events

### 🔄 Makeup Classes (Rattrapage)
- **Makeup Session Scheduling**: Schedule makeup classes for missed sessions
- **Dedicated Routes**: Separate management for makeup classes

## 🛠️ Technology Stack

### Backend (Python/FastAPI)
- **Framework**: FastAPI
- **ORM**: SQLAlchemy
- **Database**: PostgreSQL (inferred from connection patterns)
- **Authentication**: JWT tokens
- **Password Hashing**: Custom hasher utility
- **File Upload**: Cloudinary integration
- **Email**: Email notification system
- **CSV Processing**: CSV data import capabilities

### Frontend (Next.js)
- **Framework**: Next.js 15 (App Router)
- **UI Library**: React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Component Library**: Custom components
- **Form Elements**: react-select, react-select-country-list
- **Flags**: react-country-flag

### DevOps & Tools
- **API Documentation**: Auto-generated FastAPI Swagger/OpenAPI docs
- **CORS**: Configured for cross-origin requests
- **Environment Variables**: `.env` configuration
- **Version Control**: Git

## 📁 Project Structure

### Backend Services Structure
Each microservice follows a consistent architecture:

```
service_name/
├── main.py                 # FastAPI app entry point
├── .env                    # Environment variables
├── Controllers/            # Business logic layer
├── Database/              
│   └── connection.py      # Database connection setup
├── Models/                # SQLAlchemy ORM models
├── Routes/                # API endpoints
├── Schemas/               # Pydantic schemas for validation
└── Utils/                 # Helper utilities
    ├── cloudinary_uploader.py
    ├── csv_reader.py
    ├── email_sender.py
    ├── hasher.py
    └── jwt_handler.py
```

### Frontend Structure
```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout
│   │   ├── page.tsx                # Home page
│   │   ├── components/             # Reusable components
│   │   ├── UserLogin/              # Login page
│   │   ├── Userregistration/       # Registration page
│   │   ├── UserProfile/            # User profile
│   │   ├── add_users/              # User management
│   │   ├── create_department/      # Department creation
│   │   ├── create_class/           # Class creation
│   │   ├── department_directive/   # Department overview
│   │   ├── professor_classes/      # Professor's classes view
│   │   ├── Student_class/          # Student's class view
│   │   ├── schedule/               # Schedule viewer
│   │   ├── student_absences/       # Absence marking
│   │   ├── your_student_absences/  # Student absence history
│   │   ├── absence_history_admin/  # Admin absence view
│   │   ├── absence_history_director/ # Director absence view
│   │   ├── absences_revoke/        # Absence justification
│   │   ├── events_moderation/      # Event management
│   │   ├── my_events/              # User's registered events
│   │   ├── user_event/             # Event registration
│   │   ├── message_student/        # Student messaging
│   │   ├── message_professor/      # Professor messaging
│   │   ├── message_admin/          # Admin messaging
│   │   ├── mesage_director/        # Director messaging
│   │   ├── statistics/             # Statistics dashboard
│   │   └── choose_specialty/       # Specialty selection
│   └── types/                      # TypeScript type definitions
├── public/                         # Static assets
└── package.json                    # Dependencies
```

## 🚀 Getting Started

### Prerequisites
- Python 3.8+
- Node.js 18+
- PostgreSQL
- Cloudinary account (for image uploads)
- SMTP server (for email notifications)

### Backend Setup

1. **Clone the repository**
```bash
git clone https://github.com/MohamedChebbi123/scholaria.git
cd scholaria
```

2. **Set up each microservice**

For each service directory (`micr1`, `service_ref`, `service_absence`, etc.):

```bash
cd service_name
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt  # Create this file with dependencies
```

3. **Configure environment variables**

Create a `.env` file in each service directory:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/dbname
JWT_SECRET=your_secret_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_password
```

4. **Run each service**

```bash
# Authentication Service
cd micr1
python main.py  # Runs on port 8000

# Reference Service
cd service_ref
python main.py  # Runs on port 8001

# Schedule Service
cd service_schedule
python main.py  # Runs on port 8003

# Absence Service
cd service_absence
python main.py  # Runs on port 8004

# Message Service
cd service_message
python main.py  # Runs on port 8005

# Statistics Service
cd service_statistique
python main.py  # Runs on port 8006

# Events Service
cd service_evenement
python main.py  # Runs on port 8007
```

### Frontend Setup

1. **Install dependencies**
```bash
cd frontend
npm install
```

2. **Configure environment variables**

Create a `.env.local` file:

```env
NEXT_PUBLIC_AUTH_API=http://localhost:8000
NEXT_PUBLIC_REF_API=http://localhost:8001
NEXT_PUBLIC_SCHEDULE_API=http://localhost:8003
NEXT_PUBLIC_ABSENCE_API=http://localhost:8004
NEXT_PUBLIC_MESSAGE_API=http://localhost:8005
NEXT_PUBLIC_STATS_API=http://localhost:8006
NEXT_PUBLIC_EVENTS_API=http://localhost:8007
```

3. **Run the development server**
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## 📡 API Endpoints

### 🔐 Authentication Service (Port 8000)

#### User Registration
```http
POST /user_registration
Content-Type: multipart/form-data

Parameters:
- first_name: string (required)
- last_name: string (required)
- country: string (required)
- email: string (required, valid email format)
- phone_number: string (required, min 8 digits)
- age: string (required)
- password: string (required, min 7 characters)
- profile_picture: file (required)
- bio: string (required)
- role: string (required) - "administrative", "director", "professor", "student"

Response: { "msg": "User registered successfully", "user_id": int }
```

#### User Login
```http
POST /user_login
Content-Type: application/json

Body: {
  "email": "string",
  "password": "string"
}

Response: {
  "token": "string",
  "token_type": "bearer",
  "role": "string",
  "verification": "string",
  "message": "string"
}
```

#### Change Password
```http
PUT /change_password
Content-Type: multipart/form-data
Authorization: Bearer {token}

Parameters:
- old_password: string (required)
- new_password: string (required)

Response: { "msg": "Password changed successfully" }
```

---

### 🏢 Reference Service (Port 8001)

#### Department Management

**Add Department**
```http
POST /add_a_department
Content-Type: multipart/form-data
Authorization: Bearer {token}

Parameters:
- dept_name: string (required)
- description: string (required)
- profile_picture: file (required)

Response: { "msg": "Department added successfully" }
```

**Fetch All Departments**
```http
GET /fetch_all_departments
Authorization: Bearer {token}

Response: [
  {
    "department_id": int,
    "name": "string",
    "description": "string",
    "profile_picture": "string"
  }
]
```

**Fetch Single Department**
```http
GET /fetch_single_department/{id}
Authorization: Bearer {token}

Response: { department details }
```

**Delete Department**
```http
DELETE /delete_department/{department_id}
Authorization: Bearer {token}

Response: { "msg": "Department deleted successfully" }
```

**Add Director to Department**
```http
POST /add_director?department_id={id}
Content-Type: application/json
Authorization: Bearer {token}

Body: {
  "email": "string",
  "password": "string"
}

Response: { "msg": "Director assigned successfully" }
```

**Delete Director**
```http
DELETE /delete_director/{department_id}
Authorization: Bearer {token}

Response: { "msg": "Director removed successfully" }
```

**Fetch Department Director Info**
```http
GET /fetch_director_department_info/{department_id}
Authorization: Bearer {token}

Response: { director details }
```

**Fetch Department for Director**
```http
GET /fetch_department_for_director
Authorization: Bearer {token}

Response: { department details for logged-in director }
```

#### Class Management

**Add Class**
```http
POST /add_class
Content-Type: multipart/form-data
Authorization: Bearer {token}

Parameters:
- name: string (required)
- capacity: int (required)
- profile_picture: file (required)
- description: string (required)
- department_id: int (required)

Response: { "msg": "class added successfully" }
```

**Fetch Classes by Department**
```http
GET /fetch_classes/{department_id}
Authorization: Bearer {token}

Response: [
  {
    "class_id": int,
    "name": "string",
    "capacity": int,
    "profile_picture": "string",
    "description": "string"
  }
]
```

**Fetch Single Class (Admin)**
```http
GET /fetch_class/{class_id}
Authorization: Bearer {token}

Response: { class details with students }
```

**Fetch Classes for Student**
```http
GET /fetch_classes_for_student
Authorization: Bearer {token}

Response: [ student's enrolled classes ]
```

**Fetch Professor Classes**
```http
GET /fetch_professor_classes
Authorization: Bearer {token}

Response: [ professor's assigned classes ]
```

**Fetch Classes for Director**
```http
GET /fetch_classes_for_director
Authorization: Bearer {token}

Response: [ department classes ]
```

**Fetch Class Info for Professor**
```http
GET /fetch_classes_info_for_pr/{class_id}
Authorization: Bearer {token}

Response: { class details for professor }
```

**Fetch Class Info for Director**
```http
GET /fetch_class_for_director/{class_id}
Authorization: Bearer {token}

Response: { class details for director }
```

**Get Students for Session**
```http
GET /get_students_for_session/{class_id}
Authorization: Bearer {token}

Response: [ list of students in class ]
```

#### Subject Management

**Add Subject to Class**
```http
POST /add_csubject_to_department
Content-Type: application/json
Authorization: Bearer {token}

Body: {
  "subject_name": "string",
  "professor_id": int,
  "class_id": int
}

Response: { "msg": "Subject added successfully" }
```

**Fetch Subjects per Department**
```http
GET /fetch_classes_for_subject/{department_id}
Authorization: Bearer {token}

Response: [ subjects with classes ]
```

**Fetch Subjects with Professors**
```http
GET /fetch_subjects_with_professors/{department_id}
Authorization: Bearer {token}

Response: [ subjects with assigned professors ]
```

#### User Management

**Fetch Professors**
```http
GET /fetch_professors
Authorization: Bearer {token}

Response: [ list of professors ]
```

**Fetch Students for Professor**
```http
GET /fetch_students_for_professor
Authorization: Bearer {token}

Response: [ students in professor's classes ]
```

**Fetch Students for Director**
```http
GET /fetch_student_for_director
Authorization: Bearer {token}

Response: [ students in director's department ]
```

**Fetch Students for Admin**
```http
GET /fetch_student_for_admin
Authorization: Bearer {token}

Response: [ all students in institution ]
```

**Add Users (Bulk Import via CSV)**
```http
POST /add_users
Content-Type: multipart/form-data
Authorization: Bearer {token}

Parameters:
- file: CSV file with columns: first_name, last_name, department, email, password_hashed, role, class_name

Response: {
  "msg": "X users added successfully",
  "emails_sent": "X credential emails sent"
}
```

**Fetch Users List**
```http
GET /fetch_users
Authorization: Bearer {token}

Response: [ list of all users ]
```

**Fetch User by ID**
```http
GET /fetch_single_user/{user_id}
Authorization: Bearer {token}

Response: { user details }
```

**Update User Profile**
```http
PUT /update_user
Content-Type: multipart/form-data
Authorization: Bearer {token}

Parameters: (all optional)
- first_name, last_name, country, phone_number, age, bio, profile_picture

Response: { "msg": "Profile updated successfully" }
```

**Choose Specialty (Student)**
```http
POST /choose_specialty
Content-Type: application/json
Authorization: Bearer {token}

Body: { "specialty": "string" }

Response: { "msg": "Specialty chosen successfully" }
```

**Choose Subject (BM - Bibliothécaire/Magasinier)**
```http
POST /choose_subject_bm
Content-Type: application/json
Authorization: Bearer {token}

Body: { "subject": "string" }

Response: { "msg": "Subject assigned successfully" }
```

#### Room Management

**Add Room**
```http
POST /add_room
Content-Type: application/json
Authorization: Bearer {token}

Body: {
  "room_name": "string",
  "department_id": int
}

Response: { "msg": "Room added successfully" }
```

**Fetch Rooms**
```http
GET /fetch_rooms/{department_id}
Authorization: Bearer {token}

Response: [ list of rooms in department ]
```

---

### 📅 Schedule Service (Port 8003)

**Add Session**
```http
POST /add_session
Content-Type: application/json
Authorization: Bearer {token}

Body: {
  "subject_id": int,
  "professor_id": int,
  "room_id": int,
  "class_id": int,
  "date": "YYYY-MM-DD",
  "start_time": "HH:MM",
  "end_time": "HH:MM"
}

Response: { "msg": "Session created successfully" }
```

**Fetch Professors**
```http
GET /fetch_professors
Authorization: Bearer {token}

Response: [ list of professors for scheduling ]
```

**Fetch Rooms**
```http
GET /fetch_rooms/{department_id}
Authorization: Bearer {token}

Response: [ available rooms ]
```

**Fetch Subjects**
```http
GET /fetch_subject/{class_id}
Authorization: Bearer {token}

Response: [ subjects for class ]
```

**Fetch Sessions for Class**
```http
GET /fetch_sessions/{class_id}
Authorization: Bearer {token}

Response: [ all sessions for class ]
```

**Fetch Session for Students**
```http
GET /fetch_session_for_students
Authorization: Bearer {token}

Response: [ student's class schedule ]
```

**Fetch Sessions for Professor**
```http
GET /fetch_session_for_professor
Authorization: Bearer {token}

Response: [ professor's teaching schedule ]
```

**Fetch Class Sessions (Admin)**
```http
GET /fetch_class_session/{class_id}
Authorization: Bearer {token}

Response: [ sessions for specific class ]
```

**Fetch Class Sessions (Director)**
```http
GET /fetch_class_session_for_director/{class_id}
Authorization: Bearer {token}

Response: [ sessions for class in director's department ]
```

**Fetch Single Session (Professor)**
```http
GET /get_signle_session_info_professor/{session_id}
Authorization: Bearer {token}

Response: { session details for professor }
```

**Fetch Single Session (Admin)**
```http
GET /fetch_single_session_for_admin/{session_id}
Authorization: Bearer {token}

Response: { session details for admin }
```

**Fetch Single Session (Director)**
```http
GET /fetch_single_session_for_director/{session_id}
Authorization: Bearer {token}

Response: { session details for director }
```

**Fetch Single Session (Student)**
```http
GET /fetch_single_session_for_student/{session_id}
Authorization: Bearer {token}

Response: { session details for student }
```

---

### ✅ Absence Service (Port 8004)

**Assign Absence**
```http
POST /assign_absence
Content-Type: application/json
Authorization: Bearer {token}

Body: {
  "user_id": int,
  "class_id": int,
  "session_id": int,
  "is_absent": boolean
}

Response: { "msg": "Absence recorded successfully" }
```

**Get Absences for Session (Professor)**
```http
GET /absences/class/{class_id}/session/{session_id}
Authorization: Bearer {token}

Response: [ list of absences for session ]
```

**Get Absences for Session (Admin)**
```http
GET /absences/class_for_admin/{class_id}/session/{session_id}
Authorization: Bearer {token}

Response: [ absences with student details ]
```

**Get Absences for Session (Director)**
```http
GET /absences/class_for_director/{class_id}/session/{session_id}
Authorization: Bearer {token}

Response: [ absences for department class ]
```

**Get Absences for Session (Student)**
```http
GET /absences/class_for_student/{class_id}/session/{session_id}
Authorization: Bearer {token}

Response: [ student's absence in session ]
```

**Demand Absence Justification**
```http
POST /demand_absence
Content-Type: multipart/form-data
Authorization: Bearer {token}

Parameters:
- reason: string (required)
- document: file (required) - supporting document
- absence_id: int (required)

Response: { "msg": "Justification submitted successfully" }
```

**Fetch Absence Requests (Director)**
```http
GET /fetch_requests
Authorization: Bearer {token}

Response: [
  {
    "demande_id": int,
    "absence_id": int,
    "reason": "string",
    "document_url": "string",
    "status": "pending",
    "student_name": "string"
  }
]
```

**Accept Absence Request**
```http
POST /accept_absence/{demande_id}
Authorization: Bearer {token}

Response: { "msg": "Absence justified and removed" }
```

**Reject Absence Request**
```http
POST /reject_absence/{demande_id}
Authorization: Bearer {token}

Response: { "msg": "Justification rejected" }
```

**Student Absence History by Session**
```http
GET /student_absence_history/{session_id}
Authorization: Bearer {token}

Response: [ student's absences in specific session ]
```

**Student All Absences by Subject**
```http
GET /student_all_absences
Authorization: Bearer {token}

Response: [
  {
    "subject": "string",
    "absence_count": int,
    "sessions": [ session details ]
  }
]
```

**Professor Subject Absences**
```http
GET /professor_subject_absences
Authorization: Bearer {token}

Response: [ absences in professor's subjects ]
```

**Admin All Absences by Subject**
```http
GET /admin_all_absences_by_subject
Authorization: Bearer {token}

Response: [ all absences grouped by subject ]
```

**Director All Absences by Subject**
```http
GET /director_all_absences_by_subject
Authorization: Bearer {token}

Response: [ department absences by subject ]
```

---

### 💬 Message Service (Port 8005)

**Send Message**
```http
POST /send_message_users
Content-Type: application/json
Authorization: Bearer {token}

Body: {
  "receiver_id": int,
  "content": "string"
}

Response: { "msg": "Message sent successfully" }
```

**Fetch Messages**
```http
GET /fetch_messages
Authorization: Bearer {token}

Response: [
  {
    "message_id": int,
    "sender_id": int,
    "sender_name": "string",
    "content": "string",
    "sent_at": "timestamp",
    "is_read": boolean
  }
]
```

**Delete Message**
```http
DELETE /delete_message/{message_id}
Authorization: Bearer {token}

Response: { "msg": "Message deleted successfully" }
```

**Edit Message**
```http
PUT /edit_message/{message_id}
Content-Type: application/json
Authorization: Bearer {token}

Body: {
  "content": "string"
}

Response: { "msg": "Message updated successfully" }
```

---

### 📊 Statistics Service (Port 8006)

**Fetch Sessions by Department**
```http
GET /fetch_sessions_by_department/{department_id}
Authorization: Bearer {token}

Response: [ sessions in department with statistics ]
```

**Delete Session**
```http
DELETE /delete_session/{session_id}
Authorization: Bearer {token}

Response: { "msg": "Session deleted successfully" }
```

**Get Class Statistics**
```http
GET /class/{class_id}
Authorization: Bearer {token}

Response: {
  "class_name": "string",
  "total_students": int,
  "total_sessions": int,
  "total_absences": int,
  "attendance_rate": float,
  "subjects": [
    {
      "subject_name": "string",
      "absence_count": int,
      "session_count": int
    }
  ]
}
```

**Get Department Statistics**
```http
GET /department/{department_id}
Authorization: Bearer {token}

Response: {
  "department_name": "string",
  "total_classes": int,
  "total_students": int,
  "total_sessions": int,
  "total_absences": int,
  "attendance_rate": float,
  "classes": [ class-level statistics ]
}
```

**Get All Departments Statistics**
```http
GET /departments/all
Authorization: Bearer {token}

Response: [
  {
    "department_id": int,
    "department_name": "string",
    "statistics": { department statistics }
  }
]
```

---

### 🎉 Events Service (Port 8007)

**Add Event**
```http
POST /add_event
Content-Type: application/json
Authorization: Bearer {token}

Body: {
  "event_name": "string",
  "details": "string",
  "event_type": "string",
  "ends_at": "YYYY-MM-DD"
}

Response: { "msg": "Event created successfully" }
```

**Fetch All Events**
```http
GET /fetch_events
Authorization: Bearer {token}

Response: [
  {
    "event_id": int,
    "event_name": "string",
    "details": "string",
    "event_type": "string",
    "posted_at": "timestamp",
    "ends_at": "date",
    "attendee_count": int
  }
]
```

**Fetch Event by ID**
```http
GET /fetch_event/{event_id}
Authorization: Bearer {token}

Response: { event details }
```

**Update Event**
```http
PUT /update_event/{event_id}
Content-Type: application/json
Authorization: Bearer {token}

Body: {
  "event_name": "string",
  "details": "string",
  "event_type": "string",
  "ends_at": "YYYY-MM-DD"
}

Response: { "msg": "Event updated successfully" }
```

**Delete Event**
```http
DELETE /delete_event/{event_id}
Authorization: Bearer {token}

Response: { "msg": "Event deleted successfully" }
```

**Register for Event**
```http
POST /register_event/{event_id}
Authorization: Bearer {token}

Response: { "msg": "Successfully registered for event" }
```

**Unregister from Event**
```http
DELETE /unregister_event/{event_id}
Authorization: Bearer {token}

Response: { "msg": "Successfully unregistered from event" }
```

**Fetch User's Registered Events**
```http
GET /my_events
Authorization: Bearer {token}

Response: [ user's registered events ]
```

**Fetch Event Attendees**
```http
GET /event_attendees/{event_id}
Authorization: Bearer {token}

Response: [
  {
    "user_id": int,
    "name": "string",
    "email": "string",
    "role": "string"
  }
]
```

#### Makeup Classes (Rattrapage)

**Add Makeup Class**
```http
POST /add_ratrappage
Content-Type: application/json
Authorization: Bearer {token}

Body: {
  "subject_id": int,
  "professor_id": int,
  "class_id": int,
  "date": "YYYY-MM-DD",
  "start_time": "HH:MM",
  "end_time": "HH:MM",
  "reason": "string"
}

Response: { "msg": "Makeup class scheduled successfully" }
```

**Fetch Makeup Classes**
```http
GET /fetch_ratrapages/{class_id}
Authorization: Bearer {token}

Response: [ makeup classes for class ]
```

**Fetch Makeup Classes for Professor**
```http
GET /fetch_ratrapages_for_professor
Authorization: Bearer {token}

Response: [ professor's makeup classes ]
```

**Update Makeup Class**
```http
PUT /update_ratrapage/{ratrapage_id}
Content-Type: application/json
Authorization: Bearer {token}

Body: { updated fields }

Response: { "msg": "Makeup class updated successfully" }
```

**Delete Makeup Class**
```http
DELETE /delete_ratrapage/{ratrapage_id}
Authorization: Bearer {token}

Response: { "msg": "Makeup class deleted successfully" }
```

---

### 📌 Notes

- All endpoints except registration and login require JWT authentication via `Authorization: Bearer {token}` header
- File uploads use `multipart/form-data` encoding
- Dates follow `YYYY-MM-DD` format
- Times follow `HH:MM` 24-hour format
- All responses include appropriate HTTP status codes (200, 400, 401, 403, 404, 500)
- API documentation is auto-generated and available at `http://localhost:{port}/docs` for each service

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Passwords are hashed before storage
- **Role-Based Access Control**: Different permissions per user role
- **CORS Configuration**: Controlled cross-origin access
- **Authorization Headers**: Protected endpoints require valid tokens

## 👥 User Roles & Permissions

### Admin
- Full system access
- Create/manage departments, classes, and users
- View institution-wide statistics
- Manage all events
- Access all absence records

### Director
- Manage assigned department
- View department students and professors
- Approve/reject absence justifications
- View department statistics
- Manage department schedules

### Professor
- View assigned classes
- Mark student attendance
- View teaching schedule
- Access class absence records
- Communicate with students

### Student
- View class schedule
- Check absence records
- Submit absence justifications
- Register for events
- Communicate with professors

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Mohamed Chebbi**
- GitHub: [@MohamedChebbi123](https://github.com/MohamedChebbi123)

## 🙏 Acknowledgments

- FastAPI for the excellent Python web framework
- Next.js team for the React framework
- SQLAlchemy for the powerful ORM
- Cloudinary for image hosting services

## 📞 Support

For support, email support@scholaria.com or open an issue in the GitHub repository.

---

**Built with ❤️ for educational institutions**
