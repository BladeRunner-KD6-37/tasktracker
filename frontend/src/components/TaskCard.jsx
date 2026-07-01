import React from 'react';

const TaskCard = ({ task, onEdit, onDelete }) => {
  const { _id, title, description, status, priority, dueDate, createdAt } = task;

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'High': return 'badge-priority-high';
      case 'Medium': return 'badge-priority-medium';
      case 'Low': return 'badge-priority-low';
      default: return '';
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Completed': return 'badge-status-completed';
      case 'In Progress': return 'badge-status-inprogress';
      case 'Pending': return 'badge-status-pending';
      default: return '';
    }
  };

  const formattedDueDate = new Date(dueDate).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  const formattedCreatedDate = new Date(createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  return (
    <div className="task-card">
      <div className="task-card-header">
        <h3 className="task-title">{title}</h3>
        <div className="task-badges">
          <span className={`badge ${getStatusClass(status)}`}>{status}</span>
          <span className={`badge ${getPriorityClass(priority)}`}>{priority}</span>
        </div>
      </div>
      
      <p className="task-description">{description || 'No description provided.'}</p>
      
      <div className="task-card-footer">
        <div className="task-dates">
          <span><strong>Due:</strong> {formattedDueDate}</span>
          <span className="created-date">Created: {formattedCreatedDate}</span>
        </div>
        
        <div className="task-actions">
          <button 
            className="btn btn-secondary btn-sm" 
            onClick={() => onEdit(task)}
          >
            Edit
          </button>
          <button 
            className="btn btn-danger btn-sm" 
            onClick={() => onDelete(task)}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
