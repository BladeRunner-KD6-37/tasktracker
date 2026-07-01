import React from 'react';

const FilterBar = ({ filters, onFilterChange }) => {
  const handleChange = (e) => {
    const { name, value } = e.target;
    onFilterChange({ ...filters, [name]: value });
  };

  return (
    <div className="filter-bar">
      <div className="search-group">
        <input
          type="text"
          name="search"
          placeholder="Search tasks..."
          value={filters.search || ''}
          onChange={handleChange}
          className="search-input"
        />
      </div>

      <div className="filters-group">
        <select
          name="status"
          value={filters.status || ''}
          onChange={handleChange}
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        <select
          name="priority"
          value={filters.priority || ''}
          onChange={handleChange}
        >
          <option value="">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>

        <select
          name="sortBy"
          value={filters.sortBy || '-createdAt'}
          onChange={handleChange}
        >
          <option value="-createdAt">Newest First</option>
          <option value="createdAt">Oldest First</option>
          <option value="dueDate">Due Date (Asc)</option>
          <option value="-dueDate">Due Date (Desc)</option>
          <option value="-priority">Priority (High to Low)</option>
        </select>
      </div>
    </div>
  );
};

export default FilterBar;
