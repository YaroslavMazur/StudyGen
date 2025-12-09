import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { Test, Question, QuestionType } from '../types';

function TestTaking() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [test, setTest] = useState<Test | null>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<any>(null);

  useEffect(() => {
    if (id) {
      loadTest();
    }
  }, [id]);

  const loadTest = async () => {
    try {
      const data = await apiService.getTest(id!);
      setTest(data);
    } catch (err) {
      console.error('Failed to load test:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId: string, answer: any) => {
    setAnswers({ ...answers, [questionId]: answer });
  };

  const handleMultipleChoiceToggle = (questionId: string, optionIndex: number) => {
    const currentAnswers = answers[questionId] || [];
    const newAnswers = currentAnswers.includes(optionIndex)
      ? currentAnswers.filter((idx: number) => idx !== optionIndex)
      : [...currentAnswers, optionIndex];
    setAnswers({ ...answers, [questionId]: newAnswers });
  };

  const handleSubmit = async () => {
    if (!window.confirm('Are you sure you want to submit your test?')) {
      return;
    }

    setSubmitting(true);
    try {
      const attempt = await apiService.submitTest(id!, answers);
      const resultsData = await apiService.getTestResults(attempt.id);
      setResults(resultsData);
    } catch (err) {
      console.error('Failed to submit test:', err);
      alert('Failed to submit test');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading test...</div>;
  }

  if (!test) {
    return <div className="container"><div className="card">Test not found</div></div>;
  }

  if (results) {
    return (
      <div>
        <div className="header">
          <div className="container">
            <h1>Test Results</h1>
            <div className="nav">
              <Link to="/dashboard">Dashboard</Link>
            </div>
          </div>
        </div>

        <div className="container">
          <div className="card">
            <h2>Your Score: {results.attempt.score?.toFixed(1)}%</h2>
            <p>
              Points: {results.attempt.earned_points} / {results.attempt.total_points}
            </p>

            <h3 style={{ marginTop: '30px' }}>Detailed Results</h3>

            {results.details.map((detail: any, index: number) => (
              <div
                key={detail.question_id}
                style={{
                  border: '1px solid #ddd',
                  padding: '15px',
                  marginTop: '15px',
                  borderRadius: '4px',
                  background: detail.is_correct ? '#e8f5e9' : '#ffebee',
                }}
              >
                <p style={{ fontWeight: 'bold' }}>
                  {index + 1}. {detail.question_text}
                </p>
                <p style={{ marginTop: '10px' }}>
                  <strong>Your Answer:</strong> {JSON.stringify(detail.user_answer)}
                </p>
                <p>
                  <strong>Correct Answer:</strong> {JSON.stringify(detail.correct_answer)}
                </p>
                <p style={{ color: detail.is_correct ? 'green' : 'red', fontWeight: 'bold' }}>
                  {detail.is_correct ? '✓ Correct' : '✗ Incorrect'}
                </p>
                {detail.explanation && (
                  <div style={{ marginTop: '10px', padding: '10px', background: 'white', borderRadius: '4px' }}>
                    <p style={{ fontSize: '14px', fontWeight: 'bold' }}>Explanation:</p>
                    <p style={{ fontSize: '14px' }}>{detail.explanation}</p>
                  </div>
                )}
              </div>
            ))}

            <div style={{ marginTop: '30px' }}>
              <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const sortedQuestions = test.questions.sort((a, b) => a.order - b.order);
  const question = sortedQuestions[currentQuestion];
  const totalQuestions = sortedQuestions.length;

  return (
    <div>
      <div className="header">
        <div className="container">
          <h1>{test.title}</h1>
          <p>
            Question {currentQuestion + 1} of {totalQuestions}
          </p>
        </div>
      </div>

      <div className="container">
        <div className="card">
          <div style={{ marginBottom: '20px' }}>
            <div
              style={{
                background: '#007bff',
                height: '10px',
                borderRadius: '5px',
                width: `${((currentQuestion + 1) / totalQuestions) * 100}%`,
              }}
            />
          </div>

          <h2 style={{ marginBottom: '20px' }}>
            {currentQuestion + 1}. {question.question_text}
          </h2>

          {question.question_type === QuestionType.SINGLE_CHOICE && question.options && (
            <div>
              {question.options.map((option: string, idx: number) => (
                <div key={idx} style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      checked={answers[question.id] === idx}
                      onChange={() => handleAnswer(question.id, idx)}
                      style={{ marginRight: '10px' }}
                    />
                    {option}
                  </label>
                </div>
              ))}
            </div>
          )}

          {question.question_type === QuestionType.MULTIPLE_CHOICE && question.options && (
            <div>
              {question.options.map((option: string, idx: number) => (
                <div key={idx} style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={(answers[question.id] || []).includes(idx)}
                      onChange={() => handleMultipleChoiceToggle(question.id, idx)}
                      style={{ marginRight: '10px' }}
                    />
                    {option}
                  </label>
                </div>
              ))}
            </div>
          )}

          {question.question_type === QuestionType.TRUE_FALSE && (
            <div>
              <div style={{ marginBottom: '10px' }}>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    checked={answers[question.id] === 0}
                    onChange={() => handleAnswer(question.id, 0)}
                    style={{ marginRight: '10px' }}
                  />
                  True
                </label>
              </div>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    checked={answers[question.id] === 1}
                    onChange={() => handleAnswer(question.id, 1)}
                    style={{ marginRight: '10px' }}
                  />
                  False
                </label>
              </div>
            </div>
          )}

          {question.question_type === QuestionType.SHORT_ANSWER && (
            <div>
              <textarea
                value={answers[question.id] || ''}
                onChange={(e) => handleAnswer(question.id, e.target.value)}
                rows={4}
                style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                placeholder="Type your answer here..."
              />
            </div>
          )}

          <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'space-between' }}>
            <button
              onClick={() => setCurrentQuestion(currentQuestion - 1)}
              disabled={currentQuestion === 0}
              className="btn btn-secondary"
            >
              Previous
            </button>

            {currentQuestion < totalQuestions - 1 ? (
              <button onClick={() => setCurrentQuestion(currentQuestion + 1)} className="btn btn-primary">
                Next
              </button>
            ) : (
              <button onClick={handleSubmit} className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Test'}
              </button>
            )}
          </div>

          <div style={{ marginTop: '20px', textAlign: 'center', color: '#666' }}>
            <p>
              Answered: {Object.keys(answers).length} / {totalQuestions}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TestTaking;
