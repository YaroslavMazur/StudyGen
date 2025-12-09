# StudyGen API Examples

This document provides practical examples for using the StudyGen API.

## Base URL

```
http://localhost:8000
```

## Authentication

All protected endpoints require a Bearer token in the Authorization header.

### Register a New User

```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teacher@example.com",
    "password": "securepassword123",
    "name": "John Teacher"
  }'
```

Response:
```json
{
  "id": "123e4567-e89b-12d3-a456-426614174000",
  "email": "teacher@example.com",
  "name": "John Teacher",
  "created_at": "2024-01-15T10:30:00"
}
```

### Login

```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teacher@example.com",
    "password": "securepassword123"
  }'
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

Save the `access_token` for subsequent requests.

## Educational Materials

### Generate Educational Material

```bash
curl -X POST http://localhost:8000/api/materials/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "topic": "Introduction to Machine Learning",
    "difficulty_level": "undergraduate",
    "content_length": "medium",
    "presentation_style": "academic",
    "language": "en",
    "keywords": "neural networks, supervised learning, algorithms"
  }'
```

Response:
```json
{
  "id": "456e7890-e89b-12d3-a456-426614174001",
  "user_id": "123e4567-e89b-12d3-a456-426614174000",
  "title": "Introduction to Machine Learning",
  "topic": "Introduction to Machine Learning",
  "content": "# Introduction to Machine Learning\n\n## Introduction\n...",
  "difficulty_level": "undergraduate",
  "content_length": "medium",
  "presentation_style": "academic",
  "language": "en",
  "keywords": "neural networks, supervised learning, algorithms",
  "created_at": "2024-01-15T11:00:00",
  "updated_at": "2024-01-15T11:00:00"
}
```

### Get All Materials

```bash
curl -X GET http://localhost:8000/api/materials/list \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Response:
```json
[
  {
    "id": "456e7890-e89b-12d3-a456-426614174001",
    "title": "Introduction to Machine Learning",
    "topic": "Introduction to Machine Learning",
    "difficulty_level": "undergraduate",
    "language": "en",
    "created_at": "2024-01-15T11:00:00"
  },
  {
    "id": "789e1234-e89b-12d3-a456-426614174002",
    "title": "World War II Overview",
    "topic": "World War II: Main Events 1939-1945",
    "difficulty_level": "grade_8_11",
    "language": "en",
    "created_at": "2024-01-14T09:30:00"
  }
]
```

### Get Specific Material

```bash
curl -X GET http://localhost:8000/api/materials/456e7890-e89b-12d3-a456-426614174001 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Update Material

```bash
curl -X PUT http://localhost:8000/api/materials/456e7890-e89b-12d3-a456-426614174001 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "Advanced Machine Learning Concepts",
    "content": "# Updated content here..."
  }'
```

### Delete Material

```bash
curl -X DELETE http://localhost:8000/api/materials/456e7890-e89b-12d3-a456-426614174001 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Tests

### Generate Test

```bash
curl -X POST http://localhost:8000/api/tests/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "topic": "Python Programming Basics",
    "total_questions": 20,
    "difficulty": "medium",
    "language": "en",
    "single_choice_percent": 50,
    "multiple_choice_percent": 30,
    "true_false_percent": 20,
    "short_answer_percent": 0,
    "include_explanations": true
  }'
```

Response:
```json
{
  "id": "abc12345-e89b-12d3-a456-426614174003",
  "user_id": "123e4567-e89b-12d3-a456-426614174000",
  "title": "Python Programming Basics Test",
  "topic": "Python Programming Basics",
  "total_questions": 20,
  "difficulty": "medium",
  "language": "en",
  "single_choice_percent": 50,
  "multiple_choice_percent": 30,
  "true_false_percent": 20,
  "short_answer_percent": 0,
  "include_explanations": true,
  "created_at": "2024-01-15T12:00:00",
  "updated_at": "2024-01-15T12:00:00",
  "questions": [
    {
      "id": "q1-uuid",
      "test_id": "abc12345-e89b-12d3-a456-426614174003",
      "question_text": "What is the output of print(2 ** 3)?",
      "question_type": "single_choice",
      "options": ["6", "8", "9", "16"],
      "correct_answer": 1,
      "explanation": "The ** operator is the exponentiation operator in Python. 2 ** 3 means 2 raised to the power of 3, which equals 8.",
      "points": 1,
      "order": 0
    },
    {
      "id": "q2-uuid",
      "test_id": "abc12345-e89b-12d3-a456-426614174003",
      "question_text": "Which of the following are valid Python data types?",
      "question_type": "multiple_choice",
      "options": ["int", "string", "list", "array", "dict"],
      "correct_answer": [0, 2, 4],
      "explanation": "In Python, int, list, and dict are built-in data types. 'string' should be 'str', and 'array' is not a built-in type.",
      "points": 1,
      "order": 1
    }
  ]
}
```

### Get All Tests

```bash
curl -X GET http://localhost:8000/api/tests/list \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get Specific Test

```bash
curl -X GET http://localhost:8000/api/tests/abc12345-e89b-12d3-a456-426614174003 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Add Question to Test

```bash
curl -X POST http://localhost:8000/api/tests/abc12345-e89b-12d3-a456-426614174003/questions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "question_text": "What is a list comprehension in Python?",
    "question_type": "short_answer",
    "correct_answer": "A list comprehension is a concise way to create lists in Python",
    "explanation": "List comprehensions provide a compact syntax for creating lists",
    "points": 2
  }'
```

### Update Question

```bash
curl -X PUT http://localhost:8000/api/tests/questions/q1-uuid \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "question_text": "What is the output of print(3 ** 2)?",
    "options": ["6", "9", "8", "12"],
    "correct_answer": 1
  }'
```

### Delete Question

```bash
curl -X DELETE http://localhost:8000/api/tests/questions/q1-uuid \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Delete Test

```bash
curl -X DELETE http://localhost:8000/api/tests/abc12345-e89b-12d3-a456-426614174003 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Test Taking & Grading

### Submit Test Attempt

```bash
curl -X POST http://localhost:8000/api/tests/abc12345-e89b-12d3-a456-426614174003/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "answers": {
      "q1-uuid": 1,
      "q2-uuid": [0, 2, 4],
      "q3-uuid": 0,
      "q4-uuid": "My answer to the short question"
    }
  }'
```

Response:
```json
{
  "id": "attempt-uuid",
  "test_id": "abc12345-e89b-12d3-a456-426614174003",
  "user_id": "123e4567-e89b-12d3-a456-426614174000",
  "answers": {
    "q1-uuid": 1,
    "q2-uuid": [0, 2, 4],
    "q3-uuid": 0,
    "q4-uuid": "My answer"
  },
  "score": 85.5,
  "total_points": 20,
  "earned_points": 17.1,
  "started_at": "2024-01-15T13:00:00",
  "completed_at": "2024-01-15T13:25:00"
}
```

### Get Test Results

```bash
curl -X GET http://localhost:8000/api/tests/attempts/attempt-uuid/results \
  -H "Authorization: Bearer YOUR_TOKEN"
```

Response:
```json
{
  "attempt": {
    "id": "attempt-uuid",
    "score": 85.5,
    "total_points": 20,
    "earned_points": 17.1,
    "completed_at": "2024-01-15T13:25:00"
  },
  "test": {
    "id": "abc12345-e89b-12d3-a456-426614174003",
    "title": "Python Programming Basics Test",
    "topic": "Python Programming Basics"
  },
  "details": [
    {
      "question_id": "q1-uuid",
      "question_text": "What is the output of print(2 ** 3)?",
      "user_answer": 1,
      "correct_answer": 1,
      "is_correct": true,
      "explanation": "The ** operator is the exponentiation operator...",
      "points_earned": 1,
      "points_possible": 1
    },
    {
      "question_id": "q2-uuid",
      "question_text": "Which are valid Python data types?",
      "user_answer": [0, 2, 4],
      "correct_answer": [0, 2, 4],
      "is_correct": true,
      "explanation": "In Python, int, list, and dict...",
      "points_earned": 1,
      "points_possible": 1
    }
  ]
}
```

## Python Examples

### Using Python Requests Library

```python
import requests

# Configuration
BASE_URL = "http://localhost:8000"
email = "teacher@example.com"
password = "securepassword123"

# Login
response = requests.post(
    f"{BASE_URL}/api/auth/login",
    json={"email": email, "password": password}
)
token = response.json()["access_token"]

# Headers for authenticated requests
headers = {
    "Authorization": f"Bearer {token}",
    "Content-Type": "application/json"
}

# Generate educational material
material_data = {
    "topic": "Quantum Computing Basics",
    "difficulty_level": "undergraduate",
    "content_length": "medium",
    "presentation_style": "academic",
    "language": "en",
    "keywords": "qubits, superposition, entanglement"
}

response = requests.post(
    f"{BASE_URL}/api/materials/generate",
    headers=headers,
    json=material_data
)

material = response.json()
print(f"Generated material: {material['title']}")
print(f"Content length: {len(material['content'])} characters")

# Generate test
test_data = {
    "topic": "Quantum Computing",
    "total_questions": 15,
    "difficulty": "medium",
    "language": "en",
    "single_choice_percent": 60,
    "multiple_choice_percent": 40,
    "true_false_percent": 0,
    "short_answer_percent": 0,
    "include_explanations": True
}

response = requests.post(
    f"{BASE_URL}/api/tests/generate",
    headers=headers,
    json=test_data
)

test = response.json()
print(f"Generated test: {test['title']}")
print(f"Number of questions: {len(test['questions'])}")

# Submit test answers
answers = {}
for question in test['questions']:
    if question['question_type'] == 'single_choice':
        answers[question['id']] = 0  # Answer A for all questions
    elif question['question_type'] == 'multiple_choice':
        answers[question['id']] = [0, 1]  # Select first two options

response = requests.post(
    f"{BASE_URL}/api/tests/{test['id']}/submit",
    headers=headers,
    json={"answers": answers}
)

attempt = response.json()
print(f"Test score: {attempt['score']}%")
```

## JavaScript/TypeScript Examples

### Using Axios

```typescript
import axios from 'axios';

const BASE_URL = 'http://localhost:8000';

// Create API client
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Login
async function login(email: string, password: string) {
  const response = await api.post('/api/auth/login', { email, password });
  localStorage.setItem('access_token', response.data.access_token);
  return response.data;
}

// Generate material
async function generateMaterial(data: MaterialCreate) {
  const response = await api.post('/api/materials/generate', data);
  return response.data;
}

// Generate test
async function generateTest(data: TestCreate) {
  const response = await api.post('/api/tests/generate', data);
  return response.data;
}

// Submit test
async function submitTest(testId: string, answers: Record<string, any>) {
  const response = await api.post(`/api/tests/${testId}/submit`, { answers });
  return response.data;
}

// Usage
(async () => {
  await login('teacher@example.com', 'password123');

  const material = await generateMaterial({
    topic: 'Neural Networks',
    difficulty_level: 'undergraduate',
    content_length: 'medium',
    presentation_style: 'academic',
    language: 'en',
  });

  console.log('Material generated:', material.title);
})();
```

## Error Handling

### Common Error Responses

**401 Unauthorized:**
```json
{
  "detail": "Could not validate credentials"
}
```

**404 Not Found:**
```json
{
  "detail": "Material not found"
}
```

**400 Bad Request:**
```json
{
  "detail": "Question type percentages must sum to 100, got 95"
}
```

**500 Internal Server Error:**
```json
{
  "detail": "Failed to generate material: API error"
}
```

### Error Handling Example

```python
import requests

try:
    response = requests.post(
        f"{BASE_URL}/api/materials/generate",
        headers=headers,
        json=material_data
    )
    response.raise_for_status()  # Raise exception for 4xx/5xx
    material = response.json()
except requests.exceptions.HTTPError as e:
    if e.response.status_code == 401:
        print("Authentication failed. Please login again.")
    elif e.response.status_code == 500:
        print(f"Server error: {e.response.json()['detail']}")
    else:
        print(f"Error: {e}")
except requests.exceptions.ConnectionError:
    print("Failed to connect to server")
```

## Rate Limiting

The Gemini API has the following limits on the free tier:
- 60 requests per minute
- 1500 requests per day

Consider implementing:
- Request queuing for bulk operations
- Caching for similar requests
- User-facing rate limit warnings

## Best Practices

1. **Store tokens securely** - Use environment variables or secure storage
2. **Handle errors gracefully** - Implement proper error handling and retry logic
3. **Validate input** - Check data before sending to API
4. **Monitor API usage** - Track Gemini API consumption
5. **Cache results** - Store generated content when appropriate
6. **Use pagination** - For large lists of materials/tests
7. **Implement timeouts** - Set reasonable request timeouts

## Additional Resources

- **Interactive API Docs**: http://localhost:8000/docs
- **OpenAPI Schema**: http://localhost:8000/openapi.json
- **Gemini API Docs**: https://ai.google.dev/docs
