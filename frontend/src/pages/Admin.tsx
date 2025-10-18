import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { User, Project, Milestone, Document } from '../types/types';

const Admin: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, projectsRes] = await Promise.all([
        api.get('/users'),
        api.get('/projects')
      ]);
      setUsers(usersRes.data);
      setProjects(projectsRes.data);
      
      // For milestones and documents, we'll get from all projects
      const allMilestones: Milestone[] = [];
      const allDocuments: Document[] = [];
      
      for (const project of projectsRes.data) {
        try {
          const [milestonesRes, documentsRes] = await Promise.all([
            api.get(`/projects/${project.id}/milestones`),
            api.get(`/projects/${project.id}/documents`)
          ]);
          allMilestones.push(...milestonesRes.data);
          allDocuments.push(...documentsRes.data);
        } catch (err) {
          console.log(`Failed to fetch data for project ${project.id}`);
        }
      }
      
      setMilestones(allMilestones);
      setDocuments(allDocuments);
    } catch (err: any) {
      console.error('Failed to fetch admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await api.delete(`/users/${userId}`);
      setUsers(users.filter(user => user.id !== userId));
    } catch (err: any) {
      alert('Failed to delete user');
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    
    try {
      await api.delete(`/projects/${projectId}`);
      setProjects(projects.filter(project => project.id !== projectId));
    } catch (err: any) {
      alert('Failed to delete project');
    }
  };

  if (loading) return <div className="text-center">Loading...</div>;

  return (
    <div>
      <h2 className="mb-4">Admin Dashboard</h2>

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Users ({users.length})
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'projects' ? 'active' : ''}`}
            onClick={() => setActiveTab('projects')}
          >
            Projects ({projects.length})
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'milestones' ? 'active' : ''}`}
            onClick={() => setActiveTab('milestones')}
          >
            Milestones ({milestones.length})
          </button>
        </li>
        <li className="nav-item">
          <button 
            className={`nav-link ${activeTab === 'documents' ? 'active' : ''}`}
            onClick={() => setActiveTab('documents')}
          >
            Documents ({documents.length})
          </button>
        </li>
      </ul>

      {activeTab === 'users' && (
        <div className="card">
          <div className="card-body">
            <h5 className="card-title">User Management</h5>
            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Full Name</th>
                    <th>Role</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id}>
                      <td>{user.username}</td>
                      <td>{user.fullName}</td>
                      <td>
                        <span className={`badge ${
                          user.role === 'ADMIN' ? 'bg-danger' :
                          user.role === 'PI' ? 'bg-warning' :
                          user.role === 'MEMBER' ? 'bg-primary' : 'bg-secondary'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="btn btn-danger btn-sm"
                          disabled={user.role === 'ADMIN'} // Prevent deleting own admin account
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'projects' && (
        <div className="card">
          <div className="card-body">
            <h5 className="card-title">Project Management</h5>
            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>PI</th>
                    <th>Status</th>
                    <th>Start Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map(project => (
                    <tr key={project.id}>
                      <td>{project.title}</td>
                      <td>{project.pi?.fullName}</td>
                      <td>
                        <span className={`badge ${
                          project.status === 'ACTIVE' ? 'bg-success' :
                          project.status === 'PLANNING' ? 'bg-warning' :
                          project.status === 'COMPLETED' ? 'bg-info' : 'bg-secondary'
                        }`}>
                          {project.status}
                        </span>
                      </td>
                      <td>{new Date(project.startDate).toLocaleDateString()}</td>
                      <td>
                        <button
                          onClick={() => handleDeleteProject(project.id)}
                          className="btn btn-danger btn-sm"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'milestones' && (
        <div className="card">
          <div className="card-body">
            <h5 className="card-title">All Milestones</h5>
            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Project</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Created By</th>
                  </tr>
                </thead>
                <tbody>
                  {milestones.map(milestone => (
                    <tr key={milestone.id}>
                      <td>{milestone.title}</td>
                      <td>{milestone.project?.title}</td>
                      <td>{new Date(milestone.dueDate).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge ${milestone.isCompleted ? 'bg-success' : 'bg-warning'}`}>
                          {milestone.isCompleted ? 'Completed' : 'Pending'}
                        </span>
                      </td>
                      <td>{milestone.createdBy?.fullName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'documents' && (
        <div className="card">
          <div className="card-body">
            <h5 className="card-title">All Documents</h5>
            <div className="table-responsive">
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Project</th>
                    <th>Uploaded By</th>
                    <th>Upload Date</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map(document => (
                    <tr key={document.id}>
                      <td>{document.title}</td>
                      <td>{document.project?.title}</td>
                      <td>{document.uploadedBy?.fullName}</td>
                      <td>{new Date(document.uploadedAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;