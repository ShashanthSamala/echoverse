readme-file.md
Generated File
EchoVerse 🎙️✨

AI-Powered Text Rewriting and Speech Synthesis Platform

EchoVerse is a modern web application that combines advanced AI text rewriting capabilities with natural speech synthesis, wrapped in a stunning glassmorphism interface with dark theme and neon accents.
✨ Features

    🔄 AI Text Rewriting: Transform your text with intelligent rewriting algorithms

    🎵 Speech Synthesis: Convert text to natural-sounding speech using Google TTS

    🎨 Glassmorphism UI: Beautiful dark theme with vibrant neon colors and glass effects

    ⚡ Real-time Processing: Instant text processing and audio generation

    📱 Responsive Design: Works seamlessly on desktop and mobile devices

    🎧 Audio Management: Built-in audio player with download capabilities

    📊 Activity Feed: Track your recent audio generations

🛠️ Tech Stack
Frontend

    React 18 with TypeScript

    Vite for fast development and building

    Tailwind CSS for styling

    Framer Motion for smooth animations

    Lucide React for beautiful icons

Backend

    FastAPI for high-performance API

    Python 3.11+ with async support

    Pydantic for data validation

    Google Cloud Text-to-Speech integration

    CORS enabled for cross-origin requests

🚀 Quick Start
Prerequisites

    Node.js 18+

    Python 3.11+

    Google Cloud TTS API Key (optional for full functionality)

1. Clone and Setup

bash
# Create project structure
mkdir echoverse && cd echoverse

# Create backend
mkdir backend
cd backend
python -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate   # Windows

# Create frontend
cd ..
mkdir frontend

2. Backend Setup

bash
cd backend

# Install dependencies
pip install fastapi uvicorn python-dotenv pydantic

# Create environment file
echo "GOOGLE_TTS_KEY=your_api_key_here" > .env

# Start backend server
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000

3. Frontend Setup

bash
cd frontend

# Install dependencies
npm install

# Create environment file
echo "VITE_API_BASE_URL=http://localhost:8000" > .env.local

# Start development server
npm run dev

4. Access the Application

    Frontend: http://localhost:5173

    Backend API: http://localhost:8000

    API Docs: http://localhost:8000/docs

🎨 UI Features
Glassmorphism Design

    Dark Theme: Professional dark background with subtle gradients

    Glass Effects: Translucent cards with backdrop blur

    Neon Accents: Vibrant colors (cyan, purple, yellow, green, orange)

    Smooth Animations: Framer Motion powered transitions

Layout Structure

    Left Sidebar: Navigation menu with sections

    Main Panel: Text input area with action buttons

    Right Sidebar: Activity feed showing recent audio generations

🔧 API Endpoints
Health Check

text
GET /health

Text Rewriting

text
POST /api/rewrite
Content-Type: application/json

{
  "text": "Your text here",
  "style": "professional"
}

Text-to-Speech

text
POST /api/tts
Content-Type: application/json

{
  "text": "Text to synthesize",
  "voice": "en-US-Wavenet-D",
  "language": "en-US"
}

🚢 Deployment
Using Docker

bash
# Build and run with Docker Compose
docker-compose up --build

Manual Deployment

    Backend: Deploy to Railway, Render, or similar Python hosting

    Frontend: Deploy to Vercel, Netlify, or similar static hosting

    Environment: Update API URLs for production

🔑 Environment Variables
Backend (.env)

text
GOOGLE_TTS_KEY=your_google_tts_api_key
GOOGLE_APPLICATION_CREDENTIALS=path/to/credentials.json
ENVIRONMENT=production

Frontend (.env.local)

text
VITE_API_BASE_URL=https://your-backend-url.com

🤝 Contributing

    Fork the repository

    Create a feature branch (git checkout -b feature/amazing-feature)

    Commit your changes (git commit -m 'Add amazing feature')

    Push to the branch (git push origin feature/amazing-feature)

    Open a Pull Request

📝 License

This project is licensed under the MIT License - see the LICENSE file for details.
🙏 Acknowledgments

    Google Cloud TTS for speech synthesis

    Tailwind CSS for styling framework

    Framer Motion for animations

    FastAPI for the excellent Python web framework

Made with ❤️ for the developer community
