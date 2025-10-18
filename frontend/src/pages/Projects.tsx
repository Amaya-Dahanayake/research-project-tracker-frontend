import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Project } from '../types/types';

const Projects: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await api.get('/projects');
      setProjects(response.data);
    } catch (err: any) {
      setError('Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    
    try {
      await api.delete(`/projects/${id}`);
      setProjects(projects.filter(project => project.id !== id));
    } catch (err: any) {
      setError('Failed to delete project');
    }
  };

  if (loading) return <div className="text-center">Loading...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Research Projects</h2>
        {(user?.role === 'ADMIN' || user?.role === 'PI') && (
          <button className="btn btn-primary" disabled>
            Create Project (API Required)
          </button>
        )}
      </div>

      <div className="row">
        {projects.map(project => (
          <div key={project.id} className="col-md-6 col-lg-4 mb-4">
            <div className="card h-100">
              <div className="card-body">
                <h5 className="card-title">{project.title}</h5>
                <p className="card-text text-muted small">{project.summary}</p>
                
                <div className="mb-2">
                  <span className={`badge ${
                    project.status === 'ACTIVE' ? 'bg-success' :
                    project.status === 'PLANNING' ? 'bg-warning' :
                    project.status === 'COMPLETED' ? 'bg-info' :
                    'bg-secondary'
                  }`}>
                    {project.status}
                  </span>
                </div>

                <div className="mb-2">
                  <small className="text-muted">
                    PI: {project.pi?.fullName}
                  </small>
                </div>

                <div className="mb-2">
                  <small className="text-muted">
                    Start: {new Date(project.startDate).toLocaleDateString()}
                  </small>
                </div>

                <div className="d-flex justify-content-between">
                  <Link 
                    to={`/projects/${project.id}`} 
                    className="btn btn-outline-primary btn-sm"
                  >
                    View Details
                  </Link>
                  
                  {(user?.role === 'ADMIN' || user?.id === project.pi?.id) && (
                    <button
                      onClick={() => handleDelete(project.id)}
                      className="btn btn-outline-danger btn-sm"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {projects.length === 0 && (
        <div className="text-center text-muted">
          <p>No projects found.</p>
          {(user?.role === 'ADMIN' || user?.role === 'PI') && (
            <button className="btn btn-primary" disabled>
              Create First Project (API Required)
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default Projects;