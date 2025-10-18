import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Milestone, Project } from '../types/types';

const Milestones: React.FC = () => {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    isCompleted: false
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      fetchMilestones();
    }
  }, [selectedProject]);

  const fetchProjects = async () => {
    try {
      const response = await api.get('/projects');
      setProjects(response.data);
      if (response.data.length > 0) {
        setSelectedProject(response.data[0].id);
      }
    } catch (err: any) {
      setError('Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  const fetchMilestones = async () => {
    try {
      const response = await api.get(`/projects/${selectedProject}/milestones`);
      setMilestones(response.data);
    } catch (err: any) {
      setError('Failed to fetch milestones');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${selectedProject}/milestones`, {
        ...formData,
        createdById: user?.id
      });
      setShowForm(false);
      setFormData({ title: '', description: '', dueDate: '', isCompleted: false });
      fetchMilestones();
    } catch (err: any) {
      setError('Failed to create milestone');
    }
  };

  const toggleCompletion = async (milestone: Milestone) => {
    try {
      await api.put(`/milestones/${milestone.id}`, {
        ...milestone,
        isCompleted: !milestone.isCompleted
      });
      fetchMilestones();
    } catch (err: any) {
      setError('Failed to update milestone');
    }
  };

  if (loading) return <div className="text-center">Loading...</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Milestones</h2>
        {user?.role !== 'VIEWER' && (
          <button 
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancel' : 'Add Milestone'}
          </button>
        )}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row mb-4">
        <div className="col-md-6">
          <label htmlFor="projectSelect" className="form-label">Select Project</label>
          <select
            id="projectSelect"
            className="form-select"
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
          >
            {projects.map(project => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showForm && (
        <div className="card mb-4">
          <div className="card-body">
            <h5 className="card-title">Add New Milestone</h5>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="title" className="form-label">Title</label>
                <input
                  type="text"
                  className="form-control"
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                />
              </div>
              <div className="mb-3">
                <label htmlFor="description" className="form-label">Description</label>
                <textarea
                  className="form-control"
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows={3}
                />
              </div>
              <div className="mb-3">
                <label htmlFor="dueDate" className="form-label">Due Date</label>
                <input
                  type="date"
                  className="form-control"
                  id="dueDate"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
                  required
                />
              </div>
              <button type="submit" className="btn btn-success">Create Milestone</button>
            </form>
          </div>
        </div>
      )}

      <div className="row">
        {milestones.map(milestone => (
          <div key={milestone.id} className="col-md-6 mb-3">
            <div className="card">
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-start">
                  <h5 className="card-title">{milestone.title}</h5>
                  <div className="form-check form-switch">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={milestone.isCompleted}
                      onChange={() => toggleCompletion(milestone)}
                      disabled={user?.role === 'VIEWER'}
                    />
                    <label className="form-check-label">
                      {milestone.isCompleted ? 'Completed' : 'Pending'}
                    </label>
                  </div>
                </div>
                <p className="card-text">{milestone.description}</p>
                <div className="text-muted">
                  <small>
                    Due: {new Date(milestone.dueDate).toLocaleDateString()} | 
                    Created by: {milestone.createdBy?.fullName}
                  </small>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {milestones.length === 0 && selectedProject && (
        <div className="text-center text-muted">
          <p>No milestones found for this project.</p>
        </div>
      )}
    </div>
  );
};

export default Milestones;