import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Project, Milestone, Document } from '../types/types';

const ProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    if (id) {
      fetchProjectData();
    }
  }, [id]);

  const fetchProjectData = async () => {
    try {
      const [projectRes, milestonesRes, documentsRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/projects/${id}/milestones`),
        api.get(`/projects/${id}/documents`)
      ]);
      
      setProject(projectRes.data);
      setMilestones(milestonesRes.data);
      setDocuments(documentsRes.data);
    } catch (err: any) {
      setError('Failed to fetch project data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center">Loading...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!project) return <div className="alert alert-warning">Project not found</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>{project.title}</h2>
        <Link to="/projects" className="btn btn-outline-secondary">
          Back to Projects
        </Link>
      </div>

      <div className="row">
        <div className="col-md-8">
          <div className="card mb-4">
            <div className="card-body">
              <h5 className="card-title">Project Details</h5>
              <p><strong>Summary:</strong> {project.summary}</p>
              <p><strong>Status:</strong> 
                <span className={`badge ms-2 ${
                  project.status === 'ACTIVE' ? 'bg-success' :
                  project.status === 'PLANNING' ? 'bg-warning' :
                  project.status === 'COMPLETED' ? 'bg-info' :
                  'bg-secondary'
                }`}>
                  {project.status}
                </span>
              </p>
              <p><strong>Principal Investigator:</strong> {project.pi?.fullName}</p>
              <p><strong>Tags:</strong> {project.tags}</p>
              <p><strong>Start Date:</strong> {new Date(project.startDate).toLocaleDateString()}</p>
              <p><strong>End Date:</strong> {new Date(project.endDate).toLocaleDateString()}</p>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card mb-4">
            <div className="card-body">
              <h5 className="card-title">Quick Stats</h5>
              <p>Milestones: {milestones.length}</p>
              <p>Documents: {documents.length}</p>
              <p>Completed Milestones: {milestones.filter(m => m.isCompleted).length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Milestones</h5>
              {milestones.map(milestone => (
                <div key={milestone.id} className="mb-3 p-2 border rounded">
                  <h6>{milestone.title}</h6>
                  <p className="small text-muted">{milestone.description}</p>
                  <div className="d-flex justify-content-between">
                    <small>Due: {new Date(milestone.dueDate).toLocaleDateString()}</small>
                    <span className={`badge ${milestone.isCompleted ? 'bg-success' : 'bg-warning'}`}>
                      {milestone.isCompleted ? 'Completed' : 'Pending'}
                    </span>
                  </div>
                </div>
              ))}
              {milestones.length === 0 && <p className="text-muted">No milestones yet.</p>}
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Documents</h5>
              {documents.map(document => (
                <div key={document.id} className="mb-3 p-2 border rounded">
                  <h6>{document.title}</h6>
                  <p className="small text-muted">{document.description}</p>
                  <div className="d-flex justify-content-between align-items-center">
                    <small>By: {document.uploadedBy?.fullName}</small>
                    <a href={document.urlOrPath} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-primary">
                      View
                    </a>
                  </div>
                </div>
              ))}
              {documents.length === 0 && <p className="text-muted">No documents yet.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;