# 🎥 Automated Content Submission Evaluation System

A comprehensive web-based platform for managing video content competitions with automated evaluation, real-time feedback, and team collaboration features.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18.x-blue.svg)
![Node.js](https://img.shields.io/badge/Node.js-18.x-green.svg)
![MongoDB](https://img.shields.io/badge/MongoDB-6.x-green.svg)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Installation](#installation)
- [Usage](#usage)
- [Project Structure](#project-structure)
- [User Roles](#user-roles)
- [Evaluation Criteria](#evaluation-criteria)
- [Security Features](#security-features)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 Overview

The Automated Content Submission Evaluation System is a modern web application designed to streamline the process of submitting, evaluating, and managing video content for educational competitions. The platform supports three distinct user roles (Teams, Evaluators, and Admins) and features automated assignment of evaluators, real-time feedback, and comprehensive analytics.

### Key Highlights:
- ✅ **Automated Evaluation Assignment** - Each submission automatically assigned to 3 qualified evaluators
- ✅ **10 Criteria Scoring System** - Comprehensive evaluation across multiple dimensions (total 100 points)
- ✅ **Real-time Communication** - Built-in chat system for admin-team interaction
- ✅ **Leaderboard System** - Dynamic rankings with admin-controlled visibility
- ✅ **Secure Authentication** - JWT-based authentication with role-based access control
- ✅ **Modern UI** - Responsive design with gradient effects and smooth animations
- ✅ **Password Security** - Real-time strength validation with enforced requirements

---

## ✨ Features

### For Teams (1-5 Members)
- 📝 **Team Registration** with designated team leader
- 🎬 **Video Submission** with project details and learning outcomes
- 📊 **Feedback Viewing** from multiple evaluators
- 💬 **Chat with Admin** for support and queries
- 🏆 **Leaderboard Access** (when published by admin)
- 🔐 **Secure Login** with password strength validation

### For Evaluators
- ✅ **Registration & Approval** by admin
- 📋 **View Assigned Submissions** automatically
- ⭐ **Evaluate on 10 Criteria** with weighted scoring
- 💭 **Provide Text Feedback** for each criterion
- 📈 **Track Progress** across submissions
- 🏆 **View Leaderboard** (when published)

### For Admins
- 👥 **Manage Teams** - Edit/delete teams and members
- 🎓 **Manage Evaluators** - Approve, edit, or remove evaluators
- 📊 **View All Submissions** with detailed information
- 📝 **View All Evaluations** across the platform
- ⚙️ **Contest Settings** - Set start date, deadline, publish leaderboard
- 💬 **Team Communication** - Chat with teams for support
- 🏆 **Leaderboard Control** - Publish/hide rankings

---

## 🛠️ Tech Stack

### Frontend
- **React** 18.x - UI library
- **React Router** 6.x - Client-side routing
- **Tailwind CSS** 3.x - Utility-first CSS framework
- **Lucide React** - Modern icon library
- **Fetch API** - HTTP requests

### Backend
- **Node.js** 18.x - Runtime environment
- **Express.js** 4.x - Web framework
- **MongoDB** 6.x - NoSQL database
- **Mongoose** 8.x - MongoDB object modeling

### Authentication & Security
- **JWT (jsonwebtoken)** - Token-based authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### Development Tools
- **npm** - Package manager
- **nodemon** - Auto-restart during development
- **Git** - Version control

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENT (React)                       │
│  ┌──────────┬──────────┬──────────┬──────────────────┐  │
│  │   Home   │  Login   │ Register │    Dashboards    │  │
│  └──────────┴──────────┴──────────┴──────────────────┘  │
│                          ↓                               │
│                    React Router                          │
│                          ↓                               │
│              Protected Routes (JWT Check)                │
└─────────────────────────────────────────────────────────┘
                           ↓
                      HTTP/HTTPS
                           ↓
┌─────────────────────────────────────────────────────────┐
│                  SERVER (Node.js/Express)                │
│  ┌──────────────────────────────────────────────────┐   │
│  │              Middleware Layer                     │   │
│  │  • CORS  • JSON Parser  • Auth Middleware        │   │
│  └──────────────────────────────────────────────────┘   │
│                          ↓                               │
│  ┌──────────────────────────────────────────────────┐   │
│  │                  API Routes                       │   │
│  │  • /api/auth         • /api/teams                │   │
│  │  • /api/evaluators   • /api/submissions          │   │
│  │  • /api/evaluations  • /api/settings             │   │
│  │  • /api/chat         • /api/admin                │   │
│  └──────────────────────────────────────────────────┘   │
│                          ↓                               │
│  ┌──────────────────────────────────────────────────┐   │
│  │              Business Logic Layer                 │   │
│  │  • User Authentication  • Role Authorization     │   │
│  │  • Automated Assignment • Score Calculation      │   │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                           ↓
                      Mongoose ODM
                           ↓
┌─────────────────────────────────────────────────────────┐
│                   DATABASE (MongoDB)                     │
│  ┌────────────┬────────────┬────────────┬────────────┐  │
│  │   Users    │   Teams    │ Submissions│Evaluations │  │
│  ├────────────┼────────────┼────────────┼────────────┤  │
│  │  Settings  │   Chats    │            │            │  │
│  └────────────┴────────────┴────────────┴────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## 📦 Installation

### Prerequisites
- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v6 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **Git** - [Download](https://git-scm.com/)

### Step-by-Step Setup

#### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd automated-evaluation-system
```

#### 2. Install Frontend Dependencies
```bash
npm install
```

#### 3. Install Backend Dependencies
```bash
cd backend
npm install
cd ..
```

#### 4. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=mongodb://localhost:27017/evaluation-system

# JWT Secret (Change this to a random string)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# CORS
ALLOWED_ORIGINS=http://localhost:3000
```

#### 5. Start MongoDB
```bash
# Windows
net start MongoDB

# macOS (with Homebrew)
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

#### 6. Start the Backend Server
```bash
cd backend
npm start
# or for development with auto-restart:
npm run dev
```

Backend will run on `http://localhost:5000`

#### 7. Start the Frontend (New Terminal)
```bash
# From project root
npm start
```

Frontend will run on `http://localhost:3000`

### 🎉 You're Ready!
Open your browser and navigate to `http://localhost:3000`

---

## 🚀 Usage

### Workflow Overview
```
Team Submits → Auto-Assigned to 3 Evaluators → Evaluators Score → 
Admin Reviews → Admin Publishes Leaderboard → Teams See Rankings
```

### First-Time Setup

1. **Configure Contest Settings** (Admin)
2. **Approve Evaluators** (Admin)
3. **Teams Register** and submit projects
4. **Evaluators Score** submissions
5. **Admin Publishes** leaderboard

---

## 📁 Project Structure

```
automated-evaluation-system/
│
├── backend/
│   ├── models/              # Database schemas
│   ├── routes/              # API endpoints
│   ├── middleware/          # Auth middleware
│   ├── server.js            # Express app
│   └── package.json
│
├── src/
│   ├── components/          # React components
│   ├── App.js               # Main app with routes
│   ├── index.js             # React entry
│   └── index.css            # Global styles
│
├── public/
├── package.json
├── tailwind.config.js
└── README.md
```

---

## 👥 User Roles

| Role | Count | Capabilities |
|------|-------|--------------|
| **Teams** | Unlimited | Submit projects, view feedback, chat, see leaderboard |
| **Evaluators** | Unlimited | Evaluate submissions (3 per submission), provide feedback |
| **Admin** | 1 | Manage all users, control settings, publish leaderboard |

---

## 📊 Evaluation Criteria

| # | Criterion | Weight | Max Points |
|---|-----------|--------|------------|
| 1 | Relevance to Learning Objectives | 5% | 5 |
| 2 | Innovation & Creativity | 15% | 15 |
| 3 | Clarity & Accessibility | 10% | 10 |
| 4 | Depth | 5% | 5 |
| 5 | Interactivity & Engagement | 25% | 25 |
| 6 | Use of Technology | 5% | 5 |
| 7 | Scalability & Adaptability | 10% | 10 |
| 8 | Alignment with Ethical Standards | 5% | 5 |
| 9 | Practical Application | 10% | 10 |
| 10 | Video Quality | 10% | 10 |

**Total: 100 points** (Average of 3 evaluators)

---

## 🔐 Security Features

### Password Requirements:
- Minimum 8 characters
- At least 1 uppercase letter
- At least 1 lowercase letter
- At least 1 number
- At least 1 special character (@$!%*?&#)

### Authentication:
- JWT tokens for session management
- bcrypt password hashing (10 rounds)
- Protected API routes
- Role-based access control (RBAC)

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Mirza Moazzam**
- Email: baighmm.458@gmail.com
- GitHub: [@baig-458](https://github.com/baig-458)

---

## 🎓 Academic Information

**Project Title:** Automated Content Submission Evaluation System  
**Academic Year:** 2023-2026  
**Institution:** Virtual University 
**Supervisor:** Adnan Asif

---

**Made with ❤️ for streamlining educational evaluations**
