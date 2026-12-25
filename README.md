# 📝 NotesFlow

**Likho Dil Khol ke.**

NotesFlow is a full-stack note-taking application designed to help users create, organize, manage, and summarize their notes with the power of AI.

It combines a clean user interface with secure authentication, persistent data storage, drawing capabilities, and AI-powered summarization.

##  Features

- **User Authentication:** Secure registration and login using JWT and password hashing with bcrypt.
- **Note Management:** Create, edit, view, and delete personal notes.
- **AI-Powered Summarization:** Generate concise summaries of lengthy notes using Google Gemini AI.
- **Drawing Notes:** Create and save handwritten or sketched notes using an interactive drawing canvas.
- **Persistent Storage:** Store notes and drawings in PostgreSQL.
- **Protected Routes:** Restrict access to authenticated users.
- **Responsive Interface:** Clean and intuitive user interface built with React.

##  Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| AI Integration | Google Gemini API |
| Version Control | Git, GitHub |

##  Project Structure

```text
NotesFlow/
│
├── Backend/
│   ├── services/
│   │   └── geminiService.js
│   ├── auth.js
│   ├── authmiddleware.js
│   ├── db.js
│   ├── drawings.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └
