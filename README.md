
# ChatNexus

### The Future of Messaging Starts Here.

**ChatNexus** is a responsive messaging application built with React, Firebase, and n8n. It features Google Authentication, persistent conversations, customizable wallpapers, and an AI assistant powered by OpenAI.

Developed as a **React JS Final Integrative Project**, ChatNexus demonstrates modern frontend development, cloud integration, and workflow automation.

## Application Preview

![ChatNexus Screenshot](https://drive.google.com/thumbnail?id=1V4O8w5R8mUFZR64zVcpByQnWwowDqRBv&sz=w1600)

[View Full Screenshot](https://drive.google.com/file/d/1V4O8w5R8mUFZR64zVcpByQnWwowDqRBv/view)

## Features

- **Google Authentication:** Secure sign-in and sign-out with Firebase.
- **Persistent Chats:** Conversations stored in Cloud Firestore.
- **Contact Management:** Create, search, and select conversations.
- **Simulated Messaging:** Exchange messages with automated contacts.
- **OpenAI Assistant:** Ask questions and receive AI-generated responses through n8n.
- **Custom Wallpapers:** Upload and save personalized chat backgrounds locally.
- **Responsive Design:** Modern interface with native CSS and artistic typography.
- **Notifications:** Interactive feedback using react-hot-toast.

> ChatNexus is an educational messaging simulation. Regular contacts do not support real-time communication between different users.

## Tech Stack

| Frontend | Backend & Services | Tools |
|---|---|---|
| React | Firebase Authentication | Vite |
| JavaScript | Cloud Firestore | Git & GitHub |
| CSS3 | n8n + OpenAI API | Render |
| react-hot-toast | Browser Local Storage | npm |

## Project Structure

```text
ChatNexus/
├── public/
│   └── chat-wallpaper.png
├── src/
│   ├── components/
│   │   ├── ChatHarbor.jsx
│   │   ├── TalkSpace.jsx
│   │   └── EchoBubble.jsx
│   ├── firebase/
│   │   └── config.js
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/Nicolas2001git/ChatNexus.git
cd ChatNexus
npm install
```

Create a `.env` file in the project root:

```dotenv
VITE_FIREBASE_API_KEY=your_firebase_web_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_APP_ID=your-firebase-app-id
VITE_N8N_WEBHOOK_URL=your-n8n-webhook-url
```

Enable Google Authentication and create a Cloud Firestore database in the [Firebase Console](https://console.firebase.google.com/). Configure Firestore rules so authenticated users can access only their own conversations.

Start the application:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## AI Integration

The `OPENAI` contact connects React to the OpenAI API through an n8n webhook.

**Workflow:** User Message → React → n8n → OpenAI API → ChatNexus

Users provide their own OpenAI API keys. AI conversations are saved in Firestore, and API usage is subject to OpenAI's applicable charges and limits.

**Security:** The current webhook integration is intended for controlled educational use. Public deployment requires additional webhook authentication and protection of user-provided API keys.

## Deployment

ChatNexus can be deployed on [Render](https://render.com/) as a **Static Site**.

| Setting | Value |
|---|---|
| Branch | `main` |
| Build Command | `npm install && npm run build` |
| Publish Directory | `dist` |

Configure the environment variables in Render, authorize the deployed domain in Firebase Authentication, and update the n8n webhook's allowed origins.
