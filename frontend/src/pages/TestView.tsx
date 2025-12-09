import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { Test } from '../types';

function TestView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [test, setTest] = useState<Test | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      loadTest();
    }
  }, [id]);

  const loadTest = async () => {
    try {
      const data = await apiService.getTest(id!);
      setTest(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load test');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (error) {
    return (
      <div className="container">
        <div className="card">
          <div className="error">{error}</div>
          <Link to="/dashboard">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  if (!test) {
    return null;
  }

  return (
    <div>
      <div className="header">
        <div className="container">
          <h1>{test.title}</h1>
          <div className="nav">
            <Link to="/dashboard">Dashboard</Link>
            <button onClick={() => navigate(`/tests/${test.id}/take`)} className="btn btn-primary">
              Take Test
            </button>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="card">
          <div style={{ marginBottom: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '4px' }}>
            <p style={{ margin: '5px 0' }}>
              <strong>Topic:</strong> {test.topic}
            </p>
            <p style={{ margin: '5px 0' }}>
              <strong>Total Questions:</strong> {test.total_questions}
            </p>
            <p style={{ margin: '5px 0' }}>
              <strong>Difficulty:</strong> {test.difficulty}
            </p>
            <p style={{ margin: '5px 0' }}>
              <strong>Language:</strong> {test.language}
            </p>
            <p style={{ margin: '5px 0', color: '#666', fontSize: '14px' }}>
              Created: {new Date(test.created_at).toLocaleString()}
            </p>
          </div>

          <h2>Questions ({test.questions.length})</h2>

          {test.questions
            .sort((a, b) => a.order - b.order)
            .map((question, index) => (
              <div
                key={question.id}
                style={{
                  border: '1px solid #ddd',
                  padding: '15px',
                  marginTop: '15px',
                  borderRadius: '4px',
                }}
              >
                <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>
                  {index + 1}. {question.question_text}
                </p>
                <p style={{ color: '#666', fontSize: '14px' }}>
                  Type: {question.question_type} | Points: {question.points}
                </p>

                {question.options && (
                  <div style={{ marginTop: '10px' }}>
                    <p style={{ fontSize: '14px', fontWeight: 'bold' }}>Options:</p>
                    <ul>
                      {Array.isArray(question.options) &&
                        question.options.map((option: string, idx: number) => (
                          <li key={idx}>{option}</li>
                        ))}
                    </ul>
                  </div>
                )}

                {question.explanation && (
                  <div style={{ marginTop: '10px', padding: '10px', background: '#e7f3ff', borderRadius: '4px' }}>
                    <p style={{ fontSize: '14px', fontWeight: 'bold' }}>Explanation:</p>
                    <p style={{ fontSize: '14px' }}>{question.explanation}</p>
                  </div>
                )}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

export default TestView;
