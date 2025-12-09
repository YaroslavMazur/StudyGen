import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import { Material, Test } from '../types';

function Dashboard() {
  const navigate = useNavigate();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'materials' | 'tests'>('materials');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [materialsData, testsData] = await Promise.all([
        apiService.getMaterials(),
        apiService.getTests(),
      ]);
      setMaterials(materialsData);
      setTests(testsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    apiService.logout();
  };

  const handleDeleteMaterial = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this material?')) {
      try {
        await apiService.deleteMaterial(id);
        setMaterials(materials.filter((m) => m.id !== id));
      } catch (error) {
        console.error('Failed to delete material:', error);
      }
    }
  };

  const handleDeleteTest = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this test?')) {
      try {
        await apiService.deleteTest(id);
        setTests(tests.filter((t) => t.id !== id));
      } catch (error) {
        console.error('Failed to delete test:', error);
      }
    }
  };

  const getDifficultyColor = (level: string) => {
    const colors: Record<string, string> = {
      grade_5_7: '#10b981',
      grade_8_11: '#3b82f6',
      undergraduate: '#8b5cf6',
      professional: '#ef4444',
      easy: '#10b981',
      medium: '#f59e0b',
      hard: '#ef4444',
      mixed: '#8b5cf6',
    };
    return colors[level] || '#6b7280';
  };

  return (
    <div>
      <div className="header">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h1>📚 Dashboard</h1>
              <p style={{ marginTop: '4px' }}>Manage your educational content</p>
            </div>
            <div className="nav">
              <Link to="/materials/generate" style={{ textDecoration: 'none' }}>
                <button className="btn btn-primary btn-sm">
                  ✏️ Create Material
                </button>
              </Link>
              <Link to="/tests/generate" style={{ textDecoration: 'none' }}>
                <button className="btn btn-primary btn-sm">
                  🧪 Create Test
                </button>
              </Link>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                🚪 Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Stats Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px',
          marginBottom: '32px'
        }}>
          <div className="card" style={{
            padding: '24px',
            background: 'linear-gradient(135deg, var(--primary-50), var(--primary-100))',
            border: '2px solid var(--primary-200)',
            cursor: 'pointer'
          }} onClick={() => setActiveTab('materials')}>
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📖</div>
            <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--primary-700)' }}>
              {materials.length}
            </div>
            <div style={{ color: 'var(--primary-600)', fontWeight: '600' }}>Materials</div>
          </div>

          <div className="card" style={{
            padding: '24px',
            background: 'linear-gradient(135deg, var(--secondary-50), var(--secondary-100))',
            border: '2px solid var(--secondary-200)',
            cursor: 'pointer'
          }} onClick={() => setActiveTab('tests')}>
            <div style={{ fontSize: '2rem', marginBottom: '8px' }}>🧪</div>
            <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--secondary-700)' }}>
              {tests.length}
            </div>
            <div style={{ color: 'var(--secondary-600)', fontWeight: '600' }}>Tests</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'materials' ? 'active' : ''}`}
            onClick={() => setActiveTab('materials')}
          >
            📖 Materials ({materials.length})
          </button>
          <button
            className={`tab ${activeTab === 'tests' ? 'active' : ''}`}
            onClick={() => setActiveTab('tests')}
          >
            🧪 Tests ({tests.length})
          </button>
        </div>

        {loading ? (
          <div className="loading">
            <div className="spinner" />
            Loading your content...
          </div>
        ) : (
          <>
            {/* Materials Grid */}
            {activeTab === 'materials' && (
              <div className="fade-in">
                {materials.length === 0 ? (
                  <div className="card" style={{
                    textAlign: 'center',
                    padding: '60px 20px',
                    background: 'var(--gray-50)'
                  }}>
                    <div style={{ fontSize: '4rem', marginBottom: '16px' }}>📚</div>
                    <h3 style={{ marginBottom: '8px' }}>No materials yet</h3>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                      Create your first educational material to get started
                    </p>
                    <Link to="/materials/generate" style={{ textDecoration: 'none' }}>
                      <button className="btn btn-primary">
                        ✏️ Create Your First Material
                      </button>
                    </Link>
                  </div>
                ) : (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                    gap: '24px'
                  }}>
                    {materials.map((material) => (
                      <div
                        key={material.id}
                        className="card"
                        style={{
                          padding: '24px',
                          display: 'flex',
                          flexDirection: 'column',
                          height: '100%',
                          position: 'relative',
                          overflow: 'hidden'
                        }}
                      >
                        {/* Icon Badge */}
                        <div style={{
                          position: 'absolute',
                          top: '-20px',
                          right: '-20px',
                          width: '80px',
                          height: '80px',
                          background: 'linear-gradient(135deg, var(--primary-100), var(--primary-200))',
                          borderRadius: '50%',
                          opacity: 0.5
                        }} />

                        <div style={{
                          fontSize: '2rem',
                          marginBottom: '12px',
                          position: 'relative'
                        }}>
                          📖
                        </div>

                        <h3 style={{
                          fontSize: '1.25rem',
                          marginBottom: '12px',
                          lineHeight: '1.4',
                          position: 'relative'
                        }}>
                          {material.title}
                        </h3>

                        <div style={{
                          flex: 1,
                          marginBottom: '16px',
                          position: 'relative'
                        }}>
                          <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                            fontSize: '0.875rem'
                          }}>
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              color: 'var(--text-secondary)'
                            }}>
                              <span>🎯</span>
                              <span style={{ fontWeight: '500' }}>Topic:</span>
                              <span style={{
                                flex: 1,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}>
                                {material.topic}
                              </span>
                            </div>

                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px'
                            }}>
                              <span>📊</span>
                              <span style={{ fontWeight: '500', color: 'var(--text-secondary)' }}>Level:</span>
                              <span
                                className="badge"
                                style={{
                                  background: getDifficultyColor(material.difficulty_level) + '20',
                                  color: getDifficultyColor(material.difficulty_level),
                                  border: `1px solid ${getDifficultyColor(material.difficulty_level)}40`
                                }}
                              >
                                {material.difficulty_level.replace('_', ' ')}
                              </span>
                            </div>

                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              color: 'var(--text-secondary)'
                            }}>
                              <span>🌐</span>
                              <span style={{ fontWeight: '500' }}>Language:</span>
                              <span className="badge badge-secondary">
                                {material.language.toUpperCase()}
                              </span>
                            </div>

                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              color: 'var(--text-tertiary)',
                              fontSize: '0.8125rem',
                              marginTop: '8px'
                            }}>
                              <span>📅</span>
                              <span>{new Date(material.created_at).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })}</span>
                            </div>
                          </div>
                        </div>

                        <div style={{
                          display: 'flex',
                          gap: '8px',
                          position: 'relative'
                        }}>
                          <button
                            onClick={() => navigate(`/materials/${material.id}`)}
                            className="btn btn-primary btn-sm"
                            style={{ flex: 1 }}
                          >
                            👁️ View
                          </button>
                          <button
                            onClick={() => handleDeleteMaterial(material.id)}
                            className="btn btn-danger btn-sm"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tests Grid */}
            {activeTab === 'tests' && (
              <div className="fade-in">
                {tests.length === 0 ? (
                  <div className="card" style={{
                    textAlign: 'center',
                    padding: '60px 20px',
                    background: 'var(--gray-50)'
                  }}>
                    <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🧪</div>
                    <h3 style={{ marginBottom: '8px' }}>No tests yet</h3>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
                      Create your first test to assess knowledge
                    </p>
                    <Link to="/tests/generate" style={{ textDecoration: 'none' }}>
                      <button className="btn btn-primary">
                        🧪 Create Your First Test
                      </button>
                    </Link>
                  </div>
                ) : (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                    gap: '24px'
                  }}>
                    {tests.map((test) => (
                      <div
                        key={test.id}
                        className="card"
                        style={{
                          padding: '24px',
                          display: 'flex',
                          flexDirection: 'column',
                          height: '100%',
                          position: 'relative',
                          overflow: 'hidden'
                        }}
                      >
                        {/* Icon Badge */}
                        <div style={{
                          position: 'absolute',
                          top: '-20px',
                          right: '-20px',
                          width: '80px',
                          height: '80px',
                          background: 'linear-gradient(135deg, var(--secondary-100), var(--secondary-200))',
                          borderRadius: '50%',
                          opacity: 0.5
                        }} />

                        <div style={{
                          fontSize: '2rem',
                          marginBottom: '12px',
                          position: 'relative'
                        }}>
                          🧪
                        </div>

                        <h3 style={{
                          fontSize: '1.25rem',
                          marginBottom: '12px',
                          lineHeight: '1.4',
                          position: 'relative'
                        }}>
                          {test.title}
                        </h3>

                        <div style={{
                          flex: 1,
                          marginBottom: '16px',
                          position: 'relative'
                        }}>
                          <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                            fontSize: '0.875rem'
                          }}>
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              color: 'var(--text-secondary)'
                            }}>
                              <span>🎯</span>
                              <span style={{ fontWeight: '500' }}>Topic:</span>
                              <span style={{
                                flex: 1,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}>
                                {test.topic}
                              </span>
                            </div>

                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px'
                            }}>
                              <span>❓</span>
                              <span style={{ fontWeight: '500', color: 'var(--text-secondary)' }}>Questions:</span>
                              <span className="badge badge-primary">
                                {test.total_questions}
                              </span>
                            </div>

                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px'
                            }}>
                              <span>📊</span>
                              <span style={{ fontWeight: '500', color: 'var(--text-secondary)' }}>Difficulty:</span>
                              <span
                                className="badge"
                                style={{
                                  background: getDifficultyColor(test.difficulty) + '20',
                                  color: getDifficultyColor(test.difficulty),
                                  border: `1px solid ${getDifficultyColor(test.difficulty)}40`
                                }}
                              >
                                {test.difficulty}
                              </span>
                            </div>

                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              color: 'var(--text-tertiary)',
                              fontSize: '0.8125rem',
                              marginTop: '8px'
                            }}>
                              <span>📅</span>
                              <span>{new Date(test.created_at).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })}</span>
                            </div>
                          </div>
                        </div>

                        <div style={{
                          display: 'flex',
                          gap: '8px',
                          position: 'relative',
                          flexDirection: 'column'
                        }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              onClick={() => navigate(`/tests/${test.id}`)}
                              className="btn btn-secondary btn-sm"
                              style={{ flex: 1 }}
                            >
                              👁️ View
                            </button>
                            <button
                              onClick={() => navigate(`/tests/${test.id}/take`)}
                              className="btn btn-primary btn-sm"
                              style={{ flex: 1 }}
                            >
                              ✅ Take
                            </button>
                          </div>
                          <button
                            onClick={() => handleDeleteTest(test.id)}
                            className="btn btn-danger btn-sm"
                            style={{ width: '100%' }}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
