import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiService } from '../services/api';
import { TestCreate, TestDifficulty } from '../types';

function TestGenerator() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<TestCreate>({
    topic: '',
    total_questions: 20,
    difficulty: TestDifficulty.MEDIUM,
    language: 'en',
    single_choice_percent: 50,
    multiple_choice_percent: 30,
    true_false_percent: 20,
    short_answer_percent: 0,
    include_explanations: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePercentageChange = (field: string, value: number) => {
    setFormData({ ...formData, [field]: value });
  };

  const getTotalPercentage = () => {
    return (
      formData.single_choice_percent +
      formData.multiple_choice_percent +
      formData.true_false_percent +
      formData.short_answer_percent
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const total = getTotalPercentage();
    if (total !== 100) {
      setError(`Question percentages must sum to 100% (currently ${total}%)`);
      return;
    }

    setError('');
    setLoading(true);

    try {
      const test = await apiService.generateTest(formData);
      navigate(`/tests/${test.id}`);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to generate test');
    } finally {
      setLoading(false);
    }
  };

  const totalPercentage = getTotalPercentage();

  return (
    <div>
      <div className="header">
        <div className="container">
          <h1>Generate Test</h1>
          <div className="nav">
            <Link to="/dashboard">Dashboard</Link>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Topic *</label>
              <input
                type="text"
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                placeholder="e.g., World War II, Sorting Algorithms, Cell Biology"
                required
              />
            </div>

            <div className="form-group">
              <label>Total Questions *</label>
              <input
                type="number"
                value={formData.total_questions}
                onChange={(e) => setFormData({ ...formData, total_questions: parseInt(e.target.value) })}
                min="5"
                max="100"
                required
              />
            </div>

            <div className="form-group">
              <label>Difficulty Level *</label>
              <select
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as TestDifficulty })}
              >
                <option value={TestDifficulty.EASY}>Easy</option>
                <option value={TestDifficulty.MEDIUM}>Medium</option>
                <option value={TestDifficulty.HARD}>Hard</option>
                <option value={TestDifficulty.MIXED}>Mixed</option>
              </select>
            </div>

            <div className="form-group">
              <label>Language *</label>
              <select
                value={formData.language}
                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
              >
                <option value="en">English</option>
                <option value="uk">Ukrainian</option>
              </select>
            </div>

            <div className="card" style={{ background: '#f8f9fa', marginBottom: '20px' }}>
              <h3>Question Type Distribution (must sum to 100%)</h3>
              <p style={{ color: totalPercentage === 100 ? 'green' : 'red', fontWeight: 'bold' }}>
                Total: {totalPercentage}%
              </p>

              <div className="form-group">
                <label>Single Choice Questions: {formData.single_choice_percent}%</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.single_choice_percent}
                  onChange={(e) => handlePercentageChange('single_choice_percent', parseInt(e.target.value))}
                />
              </div>

              <div className="form-group">
                <label>Multiple Choice Questions: {formData.multiple_choice_percent}%</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.multiple_choice_percent}
                  onChange={(e) =>
                    handlePercentageChange('multiple_choice_percent', parseInt(e.target.value))
                  }
                />
              </div>

              <div className="form-group">
                <label>True/False Questions: {formData.true_false_percent}%</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.true_false_percent}
                  onChange={(e) => handlePercentageChange('true_false_percent', parseInt(e.target.value))}
                />
              </div>

              <div className="form-group">
                <label>Short Answer Questions: {formData.short_answer_percent}%</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.short_answer_percent}
                  onChange={(e) => handlePercentageChange('short_answer_percent', parseInt(e.target.value))}
                />
              </div>
            </div>

            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  checked={formData.include_explanations}
                  onChange={(e) => setFormData({ ...formData, include_explanations: e.target.checked })}
                  style={{ width: 'auto', marginRight: '10px' }}
                />
                Include explanations for correct answers
              </label>
            </div>

            {error && <div className="error">{error}</div>}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || totalPercentage !== 100}
              style={{ width: '100%' }}
            >
              {loading ? 'Generating... (this may take 30-60 seconds)' : 'Generate Test'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default TestGenerator;
