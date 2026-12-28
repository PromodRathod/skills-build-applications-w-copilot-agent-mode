import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<Record<string, LeaderboardEntry[]>>('/api/leaderboard')
      .then((response) => {
        if (!Array.isArray(response.leaderboard)) throw new Error('Expected leaderboard in API response');
        if (active) setEntries(response.leaderboard);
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
        <h2 className="h4">Leaderboard</h2>
        <p>Compare team point totals.</p>
        {error ? (
          <p role="alert">Unable to load leaderboard: {error}</p>
        ) : entries === null ? (
          <p role="status">Loading leaderboard...</p>
        ) : entries.length === 0 ? (
          <p>No leaderboard scores yet.</p>
        ) : (
          <ul>
            {entries.map((entry, index) => (
              <li key={index}>{`#${entry.rank} ${entry.teamName} — ${entry.totalPoints} points`}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
