import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type WorkoutSuggestion = { title: string; reason?: string };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<Record<string, WorkoutSuggestion[]>>(
      `/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`,
    )
      .then((response) => {
        if (!Array.isArray(response.suggestions)) throw new Error('Expected suggestions in API response');
        if (active) setSuggestions(response.suggestions);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Unknown error');
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Workout suggestions</h2>
        <p>Recommend workouts from activity patterns.</p>
        {error ? (
          <p role="alert">Unable to load workout suggestions: {error}</p>
        ) : suggestions === null ? (
          <p role="status">Loading workout suggestions...</p>
        ) : suggestions.length === 0 ? (
          <p>No workout suggestions yet.</p>
        ) : (
          <ul>
            {suggestions.map((suggestion, index) => (
              <li key={index}>
                {suggestion.reason ? `${suggestion.title} — ${suggestion.reason}` : suggestion.title}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
