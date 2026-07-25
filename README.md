# AI Mock Interview Platform

An AI-powered mock interview platform that delivers personalized technical and HR interview experiences using Google's Gemini AI. The platform generates adaptive interview questions, evaluates candidate responses, and provides structured, actionable feedback in real time.

## 🚀 Overview

AI Mock Interview Platform is a modern full-stack web application that simulates real-world interviews using Generative AI. Users can practice interviews based on a selected job role, experience level, and technology stack while receiving intelligent feedback powered by Google's Gemini API.

The platform focuses on creating an interactive interview environment that helps candidates improve confidence, communication skills, and technical knowledge before actual interviews.

## ✨ Features

### 🤖 AI Interview Generation
- Dynamic interview generation using Google Gemini AI
- Personalized questions based on:
  - Job Role
  - Years of Experience
  - Tech Stack
  - Difficulty Level
- Technical + HR interview support
- Context-aware follow-up questions

### 🎤 Interactive Interview Experience
- Professional interview interface
- Voice-enabled interview support
- Question-by-question interview flow
- Timer support
- Real interview simulation

### 🧠 AI Evaluation Engine
Gemini evaluates every response and provides:
- Technical Accuracy
- Communication Score
- Problem Solving Ability
- Confidence Score
- Improvement Suggestions
- Overall Performance Rating

### 📊 Performance Dashboard
- Interview History
- Performance Trends
- Previous Scores
- Feedback Reports
- Strength Analysis
- Weakness Detection

### 🔐 Authentication
- Secure authentication powered by Clerk
- Google Login
- Protected Routes
- Session Management
- User Profiles

### 🎨 Modern UI
- Responsive Design
- Clean Dashboard
- Dark Mode Support
- Mobile Friendly
- Professional Interview Interface

## 🏗 Architecture
```
                        User
                          │
                          ▼
                  Next.js Frontend
                          │
      ┌───────────────────┼──────────────────┐
      ▼                   ▼                  ▼
   Clerk Auth        Gemini API         Database
      │                   │                 │
      ▼                   ▼                 ▼
 Authentication     AI Generation      Interview Data
                          │
                          ▼
                AI Evaluation Engine
                          │
                          ▼
                  Feedback Generator
                          │
                          ▼
                 Performance Dashboard
```

## ⚙ Tech Stack

### Frontend
- Next.js 15
- React
- TypeScript
- Tailwind CSS
- Shadcn UI

### Backend
- Next.js API Routes
- Server Actions

### AI
- Google Gemini API
- Prompt Engineering
- JSON Structured Output

### Authentication
- Clerk Authentication

### Database
- PostgreSQL
- Drizzle ORM

### Deployment
- Vercel

## AI Workflow
```
User Creates Interview
        │
        ▼
Choose Role
        │
        ▼
Experience Level
        │
        ▼
Tech Stack
        │
        ▼
Gemini AI
        │
        ▼
Interview Questions
        │
        ▼
User Answers
        │
        ▼
Gemini Evaluation
        │
        ▼
JSON Response
        │
        ▼
Feedback Dashboard
```

## API Integration

The application is powered primarily by Google Gemini AI, which serves as the intelligence layer for the platform.

Gemini is responsible for:
- Dynamic interview question generation
- Context-aware follow-up questions
- Technical answer evaluation
- HR answer evaluation
- Candidate scoring
- Improvement recommendations
- Personalized feedback generation
- Interview performance analysis

All AI responses are generated in structured JSON format, enabling seamless integration with the frontend and consistent rendering of interview results.

## Folder Structure
```
app/
components/
lib/
hooks/
actions/
constants/
public/
styles/
drizzle/
middleware.ts
```

## Installation

```bash
git clone https://github.com/AtharvCodingHub-888/AI-Mock-Interview-Platform.git
cd ai-mock-interview
npm install
npm run dev
```

## Environment Variables
```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
DATABASE_URL=
NEXT_PUBLIC_GEMINI_API_KEY=
GOOGLE_API_KEY=
```

## Performance Optimizations
- Optimized API architecture
- Efficient AI request handling
- Structured JSON responses
- Client-side caching
- Secure authentication flow
- Optimized database queries
- Production-ready folder structure
- Modular component architecture

## Security
- Clerk Authentication
- Protected API Routes
- Environment Variable Protection
- Secure Session Management
- Role-based Access Architecture
- Secure Database Communication

## Future Enhancements
- Multi-language interviews
- Resume analysis
- ATS score generation
- Voice sentiment analysis
- Coding interview module
- Live interviewer mode
- AI career roadmap
- Team interview simulation
- Company-specific interview preparation
- Real-time collaborative interviews

## System Architecture
```
                    ┌─────────────────────┐
                    │       Client        │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │     Next.js App     │
                    └──────────┬──────────┘
                               │
          ┌────────────────────┼────────────────────┐
          │                    │                    │
          ▼                    ▼                    ▼
     Clerk Auth          Gemini AI API        PostgreSQL
          │                    │                    │
          ▼                    ▼                    ▼
   User Authentication   AI Intelligence      Data Storage
          │                    │                    │
          └────────────────────┼────────────────────┘
                               ▼
                    Interview Processing Engine
                               │
                               ▼
                    AI Feedback & Analytics
                               │
                               ▼
                      Performance Dashboard
```

## Current Project Status
| Module | Status |
|--------|--------|
| Authentication | ✅ Completed |
| AI Interview Generation | ✅ Completed |
| Interview Flow | ✅ Completed |
| Feedback Engine | ✅ Completed |
| Dashboard | ✅ Completed |
| Database Integration | ✅ Completed |
| Responsive UI | ✅ Completed |
| API Integration | ✅ Integrated |
| Production Architecture | ✅ Ready |

**Note**: The application's core functionality is centered around the Gemini API. Authentication, interview generation, AI evaluation, and structured feedback depend on successful communication with the Gemini service. With valid API credentials and available quota, the platform operates as designed, delivering an end-to-end AI-powered mock interview experience.
