import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { apiService } from '../services/api';
import { Material } from '../types';

function MaterialView() {
  const { id } = useParams<{ id: string }>();
  const [material, setMaterial] = useState<Material | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      loadMaterial();
    }
  }, [id]);

  const loadMaterial = async () => {
    try {
      const data = await apiService.getMaterial(id!);
      setMaterial(data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load material');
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

  if (!material) {
    return null;
  }

  return (
    <div>
      <div className="header">
        <div className="container">
          <h1>{material.title}</h1>
          <div className="nav">
            <Link to="/dashboard">Dashboard</Link>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="card">
          <div style={{ marginBottom: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '4px' }}>
            <p style={{ margin: '5px 0' }}>
              <strong>Topic:</strong> {material.topic}
            </p>
            <p style={{ margin: '5px 0' }}>
              <strong>Level:</strong> {material.difficulty_level}
            </p>
            <p style={{ margin: '5px 0' }}>
              <strong>Style:</strong> {material.presentation_style}
            </p>
            <p style={{ margin: '5px 0' }}>
              <strong>Language:</strong> {material.language}
            </p>
            {material.keywords && (
              <p style={{ margin: '5px 0' }}>
                <strong>Keywords:</strong> {material.keywords}
              </p>
            )}
            <p style={{ margin: '5px 0', color: '#666', fontSize: '14px' }}>
              Created: {new Date(material.created_at).toLocaleString()}
            </p>
          </div>

          <div className="markdown-content">
            <ReactMarkdown>{material.content}</ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MaterialView;
