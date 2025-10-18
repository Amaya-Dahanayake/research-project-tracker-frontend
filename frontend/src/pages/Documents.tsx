import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Document, Project } from '../types/types';

const Documents: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    urlOrPath: ''
  });
  const { user } = useAuth();

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      fetchDocuments();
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

  const fetchDocuments = async () => {
    try {
      const response = await api.get(`/projects/${selectedProject}/documents`);
      setDocuments(response.data);
    } catch (err: any) {
      setError('Failed to fetch documents');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${selectedProject}/documents`, {
        ...formData,
        uploadedById: user?.id
      });
      setShowForm(false);
      setFormData({ title: '', description: '', urlOrPath: '' });
      fetchDocuments();
    } catch (err: any) {
      setError('Failed to upload document');
    }
  };

  const handleDelete = async (documentId: string) => {
    if (!window.confirm('Are you sure you want to delete this document?')) return;
    
    try {
      await api.delete(`/documents/${documentId}`);
      setDocuments(documents.filter(doc => doc.id !== documentId));
    } catch (err: any) {
      setError('Failed to delete document');
    }
  };

  if (loading) return <div className="text-center">Loading...</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Documents</h2>
        {user?.role !== 'VIEWER' && (
          <button 
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancel' : 'Upload Document'}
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
            <h5 className="card-title">Upload New Document</h5>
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
                <label htmlFor="urlOrPath" className="form-label">File URL/Path</label>
                <input
                  type="text"
                  className="form-control"
                  id="urlOrPath"
                  value={formData.urlOrPath}
                  onChange={(e) => setFormData({...formData, urlOrPath: e.target.value})}
                  placeholder="Enter file path or URL"
                  required
                />
              </div>
              <button type="submit" className="btn btn-success">Upload Document</button>
            </form>
          </div>
        </div>
      )}

      <div className="row">
        {documents.map(document => (
          <div key={document.id} className="col-md-6 mb-3">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">{document.title}</h5>
                <p className="card-text">{document.description}</p>
                <div className="text-muted mb-2">
                  <small>
                    Uploaded by: {document.uploadedBy?.fullName} on {' '}
                    {new Date(document.uploadedAt).toLocaleDateString()}
                  </small>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <a 
                    href={document.urlOrPath} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="btn btn-outline-primary btn-sm"
                  >
                    View Document
                  </a>
                  {(user?.role === 'ADMIN' || user?.role === 'PI') && (
                    <button
                      onClick={() => handleDelete(document.id)}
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

      {documents.length === 0 && selectedProject && (
        <div className="text-center text-muted">
          <p>No documents found for this project.</p>
        </div>
      )}
    </div>
  );
};

export default Documents;