# StudyGen - AI-Powered Educational Content Generator

## 📚 Overview

StudyGen is an intelligent educational platform that leverages Large Language Models (LLMs) to help teachers and educators create high-quality educational materials, presentations, tests, and quizzes. The platform uses Google's Gemini API through LangChain pipelines to generate contextually relevant, well-structured content tailored to specific difficulty levels and teaching styles.

## 🎯 Key Features

### 1. Educational Materials Generation
- Generate lecture notes and educational content on any topic
- Customizable difficulty levels (grades 5-7, 8-11, undergraduate, professional)
- Adjustable content volume (500-3000+ words)
- Multiple presentation styles (academic, popular, interactive)
- Multi-language support (Ukrainian/English)
- Professionally formatted output with headings, tables, lists, and code blocks

### 2. Test & Quiz Generation
- Create comprehensive tests with multiple question types:
  - Single choice (A/B/C/D)
  - Multiple choice
  - True/False
  - Short answer
  - Matching
- Configurable difficulty levels and question distribution
- Automatic generation of answer explanations
- Edit and customize generated questions

### 3. Interactive Test-Taking
- Take tests directly on the platform
- Real-time progress tracking
- Automatic grading for objective questions
- Detailed results with explanations
- Review incorrect answers for learning

### 4. Library & History Management
- Automatic saving of all generated materials
- Advanced search and filtering
- Organize materials into folders/categories
- Quick access to recent materials
- Duplicate and modify existing content

### 5. Export & Publishing
- Export materials to PDF, DOCX, Markdown, or plain text
- Export tests to Google Forms, Moodle XML, or JSON
- Generate public links for student access
- QR code generation for quick access

## 🏗️ Architecture

### Tech Stack

**Backend:**
- FastAPI (Python web framework)
- LangChain (LLM orchestration)
- Google Gemini API (content generation)
- PostgreSQL (database)
- SQLAlchemy (ORM)
- Pydantic (data validation)
- JWT authentication

**Frontend:**
- React 18
- TypeScript
- Tailwind CSS
- React Router
- Axios (API client)
- React Query (state management)
- React Markdown (content rendering)

**DevOps:**
- Docker & Docker Compose
- Nginx (reverse proxy)
- PostgreSQL container

### System Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   React     │────▶│   FastAPI    │────▶│  PostgreSQL │
│  Frontend   │     │   Backend    │     │  Database   │
└─────────────┘     └──────────────┘     └─────────────┘
                           │
                           ▼
                    ┌──────────────┐
                    │  LangChain   │
                    │   Pipeline   │
                    └──────────────┘
                           │
                           ▼
                    ┌──────────────┐
                    │ Gemini API   │
                    └──────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for local development)
- Python 3.11+ (for local development)
- Google Gemini API key

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd StudyGen
```

2. **Set up environment variables**
```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env and add your Gemini API key
```

3. **Start with Docker Compose**
```bash
docker-compose up -d
```

4. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

## 📖 Documentation

### For Users
- [User Guide](docs/USER_GUIDE.md) - How to use the platform
- [Use Cases](docs/USE_CASES.md) - Real-world scenarios

### For Developers
- [API Documentation](docs/API.md) - Backend API reference
- [Database Schema](docs/DATABASE.md) - Database structure
- [LangChain Pipelines](docs/LANGCHAIN.md) - LLM integration details
- [Deployment Guide](docs/DEPLOYMENT.md) - Production deployment

## 🔧 Development

### Backend Development
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend Development
```bash
cd frontend
npm install
npm start
```

### Database Migrations
```bash
cd backend
alembic revision --autogenerate -m "Description"
alembic upgrade head
```

## 📝 Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/studygen
GEMINI_API_KEY=your_gemini_api_key
SECRET_KEY=your_secret_key_for_jwt
CORS_ORIGINS=http://localhost:3000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:8000
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📦 Project Structure

```
StudyGen/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth.py
│   │   │   ├── materials.py
│   │   │   ├── tests.py
│   │   │   └── export.py
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── security.py
│   │   │   └── database.py
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   │   ├── langchain_service.py
│   │   │   ├── generation_service.py
│   │   │   └── export_service.py
│   │   └── main.py
│   ├── tests/
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── App.tsx
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
├── docs/
└── README.md
```

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) for details.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Google Gemini API for powerful content generation
- LangChain for LLM orchestration framework
- FastAPI and React communities

## 📞 Support

For issues and questions:
- Create an issue on GitHub
- Email: support@studygen.com

---

**Built with ❤️ for educators worldwide**
