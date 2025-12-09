# StudyGen - Quick Start Guide

Get StudyGen running in **5 minutes**!

## Step 1: Get Gemini API Key (2 minutes)

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with Google
3. Click "Create API Key"
4. Copy your key

## Step 2: Configure Environment (1 minute)

Create `.env` file in project root:

```bash
# Windows
copy .env.example .env

# Linux/Mac
cp .env.example .env
```

Edit `.env` and paste your API key:

```env
GEMINI_API_KEY=paste_your_key_here
SECRET_KEY=any_random_string_123
```

## Step 3: Start the Application (2 minutes)

```bash
docker-compose up -d
```

Wait for the services to start (about 30-60 seconds).

## Step 4: Access StudyGen

Open your browser:

**Frontend**: http://localhost:3000

## Step 5: Create Account & Start Using

1. Click "Register"
2. Enter your email, name, and password
3. Click "Register"
4. You're in! Start generating content.

## First Use Examples

### Generate Educational Material

1. Click "Generate Material"
2. Enter topic: "Introduction to Python Programming"
3. Select:
   - Level: Undergraduate
   - Length: Medium
   - Style: Academic
   - Language: English
4. Click "Generate Material"
5. Wait 30-60 seconds
6. View your professionally formatted material!

### Generate a Test

1. Click "Generate Test"
2. Enter topic: "Python Basics"
3. Set:
   - Total questions: 10
   - Difficulty: Medium
   - Single choice: 60%
   - Multiple choice: 40%
   - True/False: 0%
4. Click "Generate Test"
5. Review questions
6. Click "Take Test" to try it yourself!

## Troubleshooting

### "Connection refused" or "Cannot connect"

Services are still starting. Wait another minute and refresh.

### "Failed to generate"

1. Check your Gemini API key in `.env`
2. Ensure you have internet connection
3. Check Gemini API quota (60 requests/minute free tier)

### Port already in use

Change ports in `docker-compose.yml`:
```yaml
ports:
  - "3001:3000"  # Frontend
  - "8001:8000"  # Backend
```

## Stopping the Application

```bash
docker-compose down
```

## Next Steps

- Check [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed documentation
- See [API_EXAMPLES.md](docs/API_EXAMPLES.md) for API usage
- Read [README.md](README.md) for full feature list

## Need Help?

1. Check logs: `docker-compose logs`
2. Check backend: `docker logs studygen_backend`
3. Check frontend: `docker logs studygen_frontend`
4. Review full setup guide: [SETUP_GUIDE.md](SETUP_GUIDE.md)

---

**That's it! You're ready to generate educational content with AI.**
