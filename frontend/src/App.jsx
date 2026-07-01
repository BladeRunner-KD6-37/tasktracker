import React from 'react';
import Home from './pages/Home';

function App() {
  return (
    <div className="app-container">
      <header className="app-header">
        <div className="container">
          <h1>MERN Task Tracker</h1>
          <p>Organize your work with style.</p>
        </div>
      </header>
      <main className="app-main">
        <Home />
      </main>
      <footer className="app-footer">
        <p>&copy; {new Date().getFullYear()} Task Tracker Internship Assignment</p>
      </footer>
    </div>
  );
}

export default App;
