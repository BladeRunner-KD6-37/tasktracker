import React, { useRef } from 'react';
import Home from './pages/Home';
import useLocomotiveScroll from './hooks/useLocomotiveScroll';
import useGSAPAnimations from './hooks/useGSAPAnimations';

function App() {
  const scrollRef = useRef(null);
  // Initialize Locomotive Scroll (smooth scrolling)
  useLocomotiveScroll(scrollRef);
  // Register global GSAP animations (header/footer, etc.)
  useGSAPAnimations();

  return (
    <div className="app-container" data-scroll-container ref={scrollRef}>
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
