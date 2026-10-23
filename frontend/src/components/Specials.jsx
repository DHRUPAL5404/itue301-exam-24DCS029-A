import React, { useState, useEffect, useCallback } from 'react';

export default function Specials() {
  const [specials, setSpecials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSpecials = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=10');
      // If HTTP status is outside 200–299, throw to handle gracefully
      if (!response.ok) {
        throw new Error(`HTTP status error: ${response.status}`);
      }
      const data = await response.json();
      setSpecials(data);
    } catch (err) {
      console.error('Specials fetch error caught:', err);
      setError('Could not load specials');
    } finally {
      setLoading(false);
    }
  }, []);

  // Request https://jsonplaceholder.typicode.com/todos?_limit=10 exactly once on opening
  useEffect(() => {
    fetchSpecials();
  }, [fetchSpecials]);

  // Loading state
  if (loading) {
    return (
      <section className="section-container">
        <div className="section-header">
          <h2>The Specials Board</h2>
        </div>
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading specials...</p>
        </div>
      </section>
    );
  }

  // Error state with Retry button
  if (error) {
    return (
      <section className="section-container">
        <div className="section-header">
          <h2>The Specials Board</h2>
        </div>
        <div className="error-state">
          <p className="error-text">Could not load specials</p>
          <button type="button" className="btn-retry" onClick={fetchSpecials}>
            Retry
          </button>
        </div>
      </section>
    );
  }

  // Count available (not sold out)
  const availableCount = specials.filter((item) => !item.completed).length;
  const totalCount = specials.length;

  // Stable sort: available (completed: false) first, otherwise keep API order
  const sortedSpecials = [...specials].sort((a, b) => {
    if (a.completed === b.completed) return 0;
    return a.completed ? 1 : -1;
  });

  return (
    <section className="section-container">
      <div className="section-header">
        <h2>The Specials Board</h2>
        <p className="specials-count-badge">
          {availableCount} of {totalCount} available
        </p>
      </div>

      <div className="specials-grid">
        {sortedSpecials.map((special) => (
          <div
            key={special.id}
            className={`special-card ${special.completed ? 'card-sold-out' : 'card-available'}`}
          >
            <div className="special-header">
              <span className="special-id">Special #{special.id}</span>
              <span
                className={`status-pill ${special.completed ? 'pill-sold-out' : 'pill-available'}`}
              >
                {special.completed ? 'Sold out' : 'Available'}
              </span>
            </div>
            <p className="special-title">{special.title}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
