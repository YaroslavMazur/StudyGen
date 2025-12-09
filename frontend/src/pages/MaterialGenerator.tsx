import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiService } from '../services/api';
import { MaterialCreate, DifficultyLevel, ContentLength, PresentationStyle } from '../types';

function MaterialGenerator() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<MaterialCreate>({
    topic: '',
    difficulty_level: DifficultyLevel.UNDERGRADUATE,
    content_length: ContentLength.MEDIUM,
    presentation_style: PresentationStyle.ACADEMIC,
    language: 'en',
    keywords: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const material = await apiService.generateMaterial(formData);
      navigate(`/materials/${material.id}`);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to generate material');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="header">
        <div className="container">
          <h1>Generate Educational Material</h1>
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
                placeholder="e.g., Introduction to Machine Learning, World War II, Photosynthesis"
                required
              />
            </div>

            <div className="form-group">
              <label>Difficulty Level *</label>
              <select
                value={formData.difficulty_level}
                onChange={(e) =>
                  setFormData({ ...formData, difficulty_level: e.target.value as DifficultyLevel })
                }
              >
                <option value={DifficultyLevel.GRADE_5_7}>Grades 5-7 (Middle School)</option>
                <option value={DifficultyLevel.GRADE_8_11}>Grades 8-11 (High School)</option>
                <option value={DifficultyLevel.UNDERGRADUATE}>Undergraduate</option>
                <option value={DifficultyLevel.PROFESSIONAL}>Professional</option>
              </select>
            </div>

            <div className="form-group">
              <label>Content Length *</label>
              <select
                value={formData.content_length}
                onChange={(e) =>
                  setFormData({ ...formData, content_length: e.target.value as ContentLength })
                }
              >
                <option value={ContentLength.SHORT}>Short (~500 words)</option>
                <option value={ContentLength.MEDIUM}>Medium (~1500 words)</option>
                <option value={ContentLength.DETAILED}>Detailed (~3000+ words)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Presentation Style *</label>
              <select
                value={formData.presentation_style}
                onChange={(e) =>
                  setFormData({ ...formData, presentation_style: e.target.value as PresentationStyle })
                }
              >
                <option value={PresentationStyle.ACADEMIC}>
                  Academic (formal with terminology)
                </option>
                <option value={PresentationStyle.POPULAR}>
                  Popular (simple with real-life examples)
                </option>
                <option value={PresentationStyle.INTERACTIVE}>
                  Interactive (with questions for students)
                </option>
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

            <div className="form-group">
              <label>Keywords (optional)</label>
              <input
                type="text"
                value={formData.keywords}
                onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                placeholder="e.g., neural networks, backpropagation, supervised learning"
              />
              <small style={{ color: '#666' }}>Comma-separated keywords to include in the material</small>
            </div>

            {error && <div className="error">{error}</div>}

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
              {loading ? 'Generating... (this may take 30-60 seconds)' : 'Generate Material'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default MaterialGenerator;
