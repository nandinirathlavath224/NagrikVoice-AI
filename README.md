# NagrikVoice AI
### Every Citizen Deserves to Be Heard.

NagrikVoice AI is a multilingual, voice-first civic complaint management platform designed to help citizens report public issues easily using their preferred language.

The platform allows citizens to submit complaints through voice or text, receive a complaint reference ID, and track complaint status through an integrated tracking system.

## About the Project

Many citizens face difficulties reporting civic problems because of language barriers, complicated complaint procedures, and limited digital accessibility.

NagrikVoice AI aims to simplify this process through a user-friendly platform supporting English, Telugu, and Hindi.

## Key Features

- **Multilingual Support:** Supports English, Telugu, and Hindi.
- **Voice-Based Complaints:** Citizens can report problems using speech recognition.
- **Text-Based Complaints:** Allows users to submit complaints through text.
- **Complaint Categorization:** Identifies complaint categories using predefined keywords.
- **Location Support:** Supports GPS-based and manually entered locations.
- **Complaint Tracking:** Tracks complaints using unique reference IDs.
- **Admin Dashboard:** Displays complaints, categories, priorities, departments, and statuses.
- **Department Recommendation:** Suggests the relevant department and recommended solution.
- **Voice Confirmation:** Provides spoken complaint confirmations.
- **Complaint Status Management:** Supports Submitted, In Progress, and Resolved statuses.

## Supported Languages

| Language | Code |
|---|---|
| English | en-IN |
| Telugu | te-IN |
| Hindi | hi-IN |

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Lucide React

### Backend
- Node.js
- Express.js
- REST API

### Database
- SQLite
- better-sqlite3

### Browser Technologies
- Web Speech Recognition
- Speech Synthesis API
- Geolocation API

## How It Works

1. Citizen opens the NagrikVoice AI platform.
2. Selects a preferred language.
3. Reports a civic issue using voice or text.
4. The application converts speech into text when voice input is used.
5. The system identifies the complaint category using configured keywords.
6. The backend generates a unique complaint reference ID.
7. Complaint information is stored in the SQLite database.
8. Citizens can track their complaints using the reference ID.
9. Administrators can view complaint details and manage complaint statuses.

## Complaint Categories

- Road & Potholes
- Garbage & Cleanliness
- Water Supply
- Streetlights
- Drainage & Sewage
- Waterlogging & Flooding
- Public Toilets & Sanitation
- Stray Animals
- Fallen Trees & Road Blockages
- Parks & Public Spaces
- General Civic Complaints

## Project Structure

```text
NagrikVoice-AI/
│
├── backend/
│   ├── db.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/nandinirathlavath224/NagrikVoice-AI.git
```

### 2. Open the Project

```bash
cd NagrikVoice-AI
```

### 3. Start the Backend

```bash
cd backend
npm install
node server.js
```

Backend runs on:

```text
http://localhost:5000
```

### 4. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, normally:

```text
http://localhost:5173
```

## Important Notes

- Voice recognition depends on browser support and microphone permission.
- Complaint categorization currently uses predefined keyword matching.
- Automatic complaint status transitions are simulated for demonstration purposes. They do not represent verified municipal action.
- This is a prototype and is not connected to an actual municipal complaint management system.

## Future Enhancements

- Integration with real municipal complaint systems.
- Advanced multilingual AI-based complaint classification.
- Real-time notifications and complaint updates.
- Live administrative department integration.
- Improved accessibility and mobile support.
- Verified complaint resolution workflows.

## Project Repository

GitHub: https://github.com/nandinirathlavath224/NagrikVoice-AI

---

**NagrikVoice AI – Every Citizen Deserves to Be Heard.**