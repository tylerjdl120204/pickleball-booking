import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const tabs = ['All', 'Player', 'Coach'];

function initials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function ProfileCard({ person, onAdd, onRespond, busyId }) {
  const status = person.connectionStatus;
  const isBusy = busyId === person.id || busyId === person.requestId;

  return (
    <article className="social-card glass card-hover">
      <div className="social-card-top">
        <div className="avatar-mark">{initials(person.name)}</div>
        <div>
          <h3>{person.name}</h3>
          <div className="social-tags">
            <span className={person.profileType === 'Coach' ? 'badge badge-warning' : 'badge badge-success'}>
              {person.profileType}
            </span>
            <span className="social-skill">{person.skillLevel}</span>
          </div>
        </div>
      </div>

      <p className="social-bio">{person.bio || 'Ready to meet more players on PicklePlay.'}</p>

      <div className="social-meta">
        <span>{person.homeCourt || 'Home court not set'}</span>
        <span>{person.availability || 'Availability not set'}</span>
      </div>

      <div className="social-actions">
        {status === 'none' && (
          <button className="btn btn-primary btn-sm" type="button" onClick={() => onAdd(person.id)} disabled={isBusy}>
            {isBusy ? 'Sending...' : 'Add Friend'}
          </button>
        )}
        {status === 'pending_sent' && <span className="social-status">Request sent</span>}
        {status === 'pending_received' && (
          <>
            <button className="btn btn-primary btn-sm" type="button" onClick={() => onRespond(person.requestId, 'accepted')} disabled={isBusy}>
              Accept
            </button>
            <button className="btn btn-secondary btn-sm" type="button" onClick={() => onRespond(person.requestId, 'declined')} disabled={isBusy}>
              Decline
            </button>
          </>
        )}
        {status === 'friend' && <span className="social-status">Friends</span>}
        {status === 'declined' && <span className="social-status">Request closed</span>}
      </div>
    </article>
  );
}

export default function Social() {
  const { user } = useAuth();
  const [people, setPeople] = useState([]);
  const [summary, setSummary] = useState({ friends: [], incoming: [], outgoing: [] });
  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const headers = useMemo(
    () => ({
      'Content-Type': 'application/json',
      'x-user-id': String(user?.id || ''),
    }),
    [user],
  );

  async function loadSocial() {
    if (!user) return;
    setIsLoading(true);
    setError('');

    try {
      const params = new URLSearchParams({ profileType: activeTab, search });
      const [peopleResponse, summaryResponse] = await Promise.all([
        fetch(`/api/social/people?${params}`, { headers }),
        fetch('/api/social/summary', { headers }),
      ]);
      const peopleData = await peopleResponse.json();
      const summaryData = await summaryResponse.json();

      if (!peopleResponse.ok) throw new Error(peopleData.error || 'Unable to load people.');
      if (!summaryResponse.ok) throw new Error(summaryData.error || 'Unable to load social summary.');

      setPeople(peopleData.people);
      setSummary(summaryData);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadSocial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, search, user]);

  async function addFriend(targetUserId) {
    setBusyId(targetUserId);
    setMessage('');
    setError('');

    try {
      const response = await fetch('/api/social/friend-requests', {
        method: 'POST',
        headers,
        body: JSON.stringify({ targetUserId }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to send request.');
      setMessage('Friend request sent.');
      await loadSocial();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function respond(requestId, action) {
    setBusyId(requestId);
    setMessage('');
    setError('');

    try {
      const response = await fetch(`/api/social/friend-requests/${requestId}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ action }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to update request.');
      setMessage(action === 'accepted' ? 'Friend request accepted.' : 'Friend request declined.');
      await loadSocial();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  if (!user) {
    return (
      <section className="social-shell page-enter">
        <div className="social-login glass-strong">
          <h1>Find Players and Coaches</h1>
          <p>Log in to add friends, connect with coaches, and build your pickleball circle.</p>
          <Link className="btn btn-primary" to="/login">Log In</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="social-shell page-enter">
      <div className="container">
        <div className="social-header">
          <div>
            <span className="badge badge-success">Community</span>
            <h1>Players and Coaches</h1>
            <p>Build your network for games, practice sessions, coaching, and doubles partners.</p>
          </div>
          <div className="social-stats glass">
            <strong>{summary.friends.length}</strong>
            <span>Friends</span>
            <strong>{summary.incoming.length}</strong>
            <span>Requests</span>
          </div>
        </div>

        <div className="social-controls glass">
          <div className="social-tabs" role="tablist" aria-label="Profile type">
            {tabs.map((tab) => (
              <button
                key={tab}
                className={activeTab === tab ? 'social-tab active' : 'social-tab'}
                type="button"
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>
          <input
            className="input-control"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, skill, court"
          />
        </div>

        {message && <p className="auth-message">{message}</p>}
        {error && <p className="auth-message auth-error">{error}</p>}

        {summary.incoming.length > 0 && (
          <div className="social-section">
            <h2>Friend Requests</h2>
            <div className="social-grid compact">
              {summary.incoming.map((person) => (
                <ProfileCard
                  key={person.requestId}
                  person={{ ...person, connectionStatus: 'pending_received' }}
                  onAdd={addFriend}
                  onRespond={respond}
                  busyId={busyId}
                />
              ))}
            </div>
          </div>
        )}

        <div className="social-section">
          <h2>Discover</h2>
          {isLoading ? (
            <div className="empty-state glass">Loading community...</div>
          ) : (
            <div className="social-grid">
              {people.map((person) => (
                <ProfileCard
                  key={person.id}
                  person={person}
                  onAdd={addFriend}
                  onRespond={respond}
                  busyId={busyId}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
