# StudyGen - Complete Setup Guide

This guide will help you set up and run the StudyGen application from scratch.

## Prerequisites

- **Docker** and **Docker Compose** installed
- **Google Gemini API Key** (free tier available)
- **Git** (optional, for cloning)

## Quick Start (Recommended)

### 1. Get Your Gemini API Key

1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

### 2. Configure Environment Variables

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Edit the `.env` file and add your Gemini API key:

```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
SECRET_KEY=some_random_secret_string_for_jwt
```

### 3. Start the Application

```bash
docker-compose up -d
```

This will start three services:
- **PostgreSQL Database** on port 5432
- **Backend API** on port 8000
- **Frontend** on port 3000

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs

### 5. Create Your First Account

1. Go to http://localhost:3000
2. Click "Register"
3. Fill in your details
4. Start generating content!

## Development Setup (Without Docker)

If you want to run the application without Docker for development:

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Edit .env and add your Gemini API key

# Run database (using Docker)
docker run -d \
  --name studygen-db \
  -e POSTGRES_DB=studygen_db \
  -e POSTGRES_USER=studygen_user \
  -e POSTGRES_PASSWORD=studygen_password \
  -p 5432:5432 \
  postgres:15-alpine

# Update DATABASE_URL in .env to:
# DATABASE_URL=postgresql://studygen_user:studygen_password@localhost:5432/studygen_db

# Run the backend
uvicorn app.main:app --reload
```

Backend will be available at http://localhost:8000

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Run the frontend
npm start
```

Frontend will be available at http://localhost:3000

## Stopping the Application

```bash
# Stop all services
docker-compose down

# Stop and remove all data (including database)
docker-compose down -v
```

## Troubleshooting

### Port Already in Use

If you get "port already in use" errors:

```bash
# Check what's using the port
# On Windows:
netstat -ano | findstr :8000
netstat -ano | findstr :3000

# On Linux/Mac:
lsof -i :8000
lsof -i :3000

# Change ports in docker-compose.yml if needed
```

### Database Connection Issues

```bash
# Check database is running
docker ps

# View database logs
docker logs studygen_db

# Restart database
docker-compose restart db
```

### Backend Errors

```bash
# View backend logs
docker logs studygen_backend

# Check if Gemini API key is set correctly
docker exec studygen_backend env | grep GEMINI
```

### Frontend Not Loading

```bash
# View frontend logs
docker logs studygen_frontend

# Rebuild frontend
docker-compose up -d --build frontend
```

## Usage Guide

### Generating Educational Materials

1. Log in to your account
2. Click "Generate Material"
3. Fill in the form:
   - **Topic**: What you want to teach (e.g., "Introduction to Python")
   - **Difficulty Level**: Target audience (middle school to professional)
   - **Content Length**: How detailed (short, medium, detailed)
   - **Presentation Style**: Academic, popular, or interactive
   - **Language**: English or Ukrainian
   - **Keywords**: Optional specific terms to include
4. Click "Generate Material" (takes 30-60 seconds)
5. View your formatted material with proper structure

### Generating Tests

1. Click "Generate Test"
2. Fill in the form:
   - **Topic**: Test subject
   - **Total Questions**: 5-100 questions
   - **Difficulty**: Easy, medium, hard, or mixed
   - **Question Distribution**: Adjust sliders to set percentages (must total 100%)
     - Single choice (A/B/C/D)
     - Multiple choice (select multiple)
     - True/False
     - Short answer
   - **Include Explanations**: Check to get explanations for correct answers
3. Click "Generate Test"
4. Review questions, edit if needed
5. Take the test yourself or share with students

### Taking a Test

1. Go to Dashboard → Tests
2. Click "Take Test" on any test
3. Answer questions one by one
4. Navigate with Previous/Next buttons
5. Submit when complete
6. View detailed results with explanations

## API Documentation

Once the backend is running, visit http://localhost:8000/docs for interactive API documentation.

### Key Endpoints

**Authentication:**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get token

**Materials:**
- `POST /api/materials/generate` - Generate educational material
- `GET /api/materials/list` - Get all your materials
- `GET /api/materials/{id}` - Get specific material
- `DELETE /api/materials/{id}` - Delete material

**Tests:**
- `POST /api/tests/generate` - Generate test
- `GET /api/tests/list` - Get all your tests
- `GET /api/tests/{id}` - Get specific test
- `POST /api/tests/{id}/submit` - Submit test answers
- `GET /api/tests/attempts/{id}/results` - Get test results

## Project Structure

```
StudyGen/
├── backend/
│   ├── app/
│   │   ├── api/          # API endpoints
│   │   ├── core/         # Configuration, security, database
│   │   ├── models/       # Database models
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── services/     # Business logic, LangChain
│   │   └── main.py       # FastAPI application
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API client
│   │   ├── types/        # TypeScript types
│   │   └── App.tsx       # Main app component
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Technology Stack

### Backend
- **FastAPI**: Modern Python web framework
- **LangChain**: LLM orchestration framework
- **Google Gemini**: AI model for content generation
- **PostgreSQL**: Database
- **SQLAlchemy**: ORM
- **JWT**: Authentication

### Frontend
- **React 18**: UI framework
- **TypeScript**: Type safety
- **React Router**: Navigation
- **Axios**: HTTP client
- **React Markdown**: Markdown rendering

## Customization

### Changing LLM Model

Edit `backend/app/services/langchain_service.py`:

```python
self.llm = ChatGoogleGenerativeAI(
    model="gemini-pro",  # Change to other models
    google_api_key=settings.GEMINI_API_KEY,
    temperature=0.7,  # Adjust creativity
)
```

### Adding New Languages

1. Backend: No changes needed, just pass language code
2. Frontend: Add language option in `MaterialGenerator.tsx` and `TestGenerator.tsx`

### Customizing Prompts

Edit prompt templates in `backend/app/services/langchain_service.py`:
- `generate_educational_material()` - for materials
- `generate_test()` - for tests

## Production Deployment

### Environment Variables

Set these in production:

```env
SECRET_KEY=use_a_strong_random_key_here
DEBUG=False
DATABASE_URL=postgresql://user:password@db-host:5432/db-name
GEMINI_API_KEY=your_production_api_key
CORS_ORIGINS=https://yourdomain.com
```

### Security Considerations

1. Use HTTPS in production
2. Set strong SECRET_KEY
3. Configure proper CORS origins
4. Use environment-specific API keys
5. Enable database backups
6. Set up proper logging and monitoring

## Cost Considerations

### Gemini API Free Tier

- **60 requests per minute**
- **1500 requests per day**
- Free for development and small-scale use

### Scaling Tips

1. Implement request caching for similar queries
2. Add rate limiting per user
3. Consider upgrading to paid tier for production
4. Monitor API usage in Google Cloud Console

## Support

- **Documentation**: See README.md and docs/ folder
- **API Docs**: http://localhost:8000/docs
- **Issues**: Create issue on GitHub repository

## License

MIT License - See LICENSE file for details
