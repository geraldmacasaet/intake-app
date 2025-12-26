import { useState, useEffect } from 'react';

export default function AdminQueue() {
    const [intakes, setIntakes] = useState([]);
    const [tokenInput, setTokenInput] = useState(localStorage.getItem('admin_token') || '');
    const [activeToken, setActiveToken] = useState(localStorage.getItem('admin_token') || '');
    const [showToken, setShowToken] = useState(false);
    const [authError, setAuthError] = useState('');
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({ status: '', category: '' });
    const [selectedIntake, setSelectedIntake] = useState(null);
    const [notes, setNotes] = useState('');
    const [updateStatus, setUpdateStatus] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    const fetchIntakes = async () => {
        if (!activeToken || activeToken.trim() === '') {
            setAuthError('Please enter an admin token to view the queue.');
            return;
        }

        setLoading(true);
        const query = new URLSearchParams(filters).toString();
        console.log(`Fetching intakes with token: ${activeToken.substring(0, 3)}...`);

        try {
            const res = await fetch(`http://localhost:3001/api/intakes?${query}`, {
                headers: { 'x-admin-token': activeToken },
            });
            console.log('Fetch response status:', res.status);

            if (res.ok) {
                const data = await res.json();
                setIntakes(data);
                setAuthError('');
            } else if (res.status === 401) {
                setAuthError('Invalid Admin Token. Access Denied.');
                setIntakes([]);
            } else {
                setAuthError(`Server error: ${res.status}`);
            }
        } catch (error) {
            console.error('Fetch error:', error);
            setAuthError('Could not connect to the server. Is the backend running?');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchIntakes();
    }, [filters, activeToken]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`http://localhost:3001/api/intakes/${selectedIntake.id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'x-admin-token': activeToken
                },
                body: JSON.stringify({ status: updateStatus, internal_notes: notes }),
            });
            if (res.ok) {
                const updated = await res.json();
                setIntakes(intakes.map(i => i.id === updated.id ? updated : i));
                setSelectedIntake(updated);
                alert('Updated successfully!');
            }
        } catch (error) {
            alert('Update failed');
        }
    };

    const selectIntake = (intake) => {
        setSelectedIntake(intake);
        setNotes(intake.internal_notes || '');
        setUpdateStatus(intake.status);
    };

    const handleTokenSave = (e) => {
        e.preventDefault();
        localStorage.setItem('admin_token', tokenInput);
        setActiveToken(tokenInput);
    };

    return (
        <div>
            <div className="card" style={{ marginBottom: '2rem' }}>
                <h2>Admin Authentication</h2>
                <form onSubmit={handleTokenSave} style={{ display: 'flex', gap: '1rem', marginTop: '1rem', alignItems: 'flex-start' }}>
                    <div className="input-group">
                        <input
                            type={showToken ? "text" : "password"}
                            placeholder="Enter Admin Token"
                            value={tokenInput}
                            onChange={(e) => setTokenInput(e.target.value)}
                        />
                        <button
                            type="button"
                            className="input-toggle"
                            onClick={() => setShowToken(!showToken)}
                            title={showToken ? "Hide Token" : "Show Token"}
                        >
                            {showToken ? '👁️' : '🙈'}
                        </button>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button type="submit" className="btn-primary">Save Token</button>
                        <button
                            type="button"
                            onClick={() => {
                                localStorage.removeItem('admin_token');
                                setTokenInput('');
                                setActiveToken('');
                                setIntakes([]);
                                setAuthError('Token cleared.');
                            }}
                            style={{ background: 'transparent', border: '1px solid var(--danger)', color: 'var(--danger)' }}
                        >
                            Clear Token
                        </button>
                    </div>
                </form>
                {authError && (
                    <p style={{
                        color: authError === 'Token cleared.' ? 'var(--info)' : 'var(--danger)',
                        fontSize: '0.875rem',
                        marginTop: '0.75rem',
                        fontWeight: '500'
                    }}>
                        {authError}
                    </p>
                )}
            </div>

            <div style={{ marginTop: '2rem' }}>
                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h1>Admin Queue</h1>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
                                <option value="">All Statuses</option>
                                <option value="new">New</option>
                                <option value="in_review">In Review</option>
                                <option value="resolved">Resolved</option>
                            </select>
                            <select value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}>
                                <option value="">All Categories</option>
                                <option value="billing">Billing</option>
                                <option value="technical_support">Support</option>
                                <option value="new_matter_project">New Matter</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="table-container">
                        {loading ? (
                            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading intakes...</div>
                        ) : intakes.length === 0 ? (
                            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No intakes found or access not authorized.</div>
                        ) : (
                            <table>
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Urgency</th>
                                        <th>Category</th>
                                        <th>Status</th>
                                        <th>Date</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {intakes.map(intake => (
                                        <tr key={intake.id} onClick={() => { setIsEditing(false); selectIntake(intake); }} style={{ cursor: 'pointer' }}>
                                            <td>{intake.name}</td>
                                            <td>
                                                <div className="urgency-dots">
                                                    {[1, 2, 3, 4, 5].map(num => (
                                                        <div
                                                            key={num}
                                                            className={`urgency-dot ${num <= intake.urgency ? 'filled' : ''} ${intake.urgency >= 4 && num <= intake.urgency ? 'high' : ''}`}
                                                        />
                                                    ))}
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`badge badge-${intake.category === 'technical_support' ? 'tech' : intake.category === 'new_matter_project' ? 'new' : intake.category}`}>
                                                    {intake.category.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`badge-status ${intake.status}`}>
                                                    {intake.status.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td>{new Date(intake.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setIsEditing(false);
                                                            selectIntake(intake);
                                                        }}
                                                        className="btn-outline"
                                                        style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
                                                    >
                                                        View
                                                    </button>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setIsEditing(true);
                                                            selectIntake(intake);
                                                        }}
                                                        className="btn-primary"
                                                        style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
                                                    >
                                                        Edit
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>

            {selectedIntake && (
                <div className="modal-overlay" onClick={() => setSelectedIntake(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                            <h2 style={{ margin: 0 }}>Intake Details</h2>
                            <button onClick={() => setSelectedIntake(null)} style={{ background: 'transparent', fontSize: '1.5rem', padding: 0, color: 'var(--text-muted)', border: 'none' }}>&times;</button>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <p><strong>From:</strong> {selectedIntake.name}</p>
                            <div className="urgency-dots">
                                {[1, 2, 3, 4, 5].map(num => (
                                    <div
                                        key={num}
                                        className={`urgency-dot ${num <= selectedIntake.urgency ? 'filled' : ''} ${selectedIntake.urgency >= 4 && num <= selectedIntake.urgency ? 'high' : ''}`}
                                        title={`Urgency: ${selectedIntake.urgency}/5`}
                                    />
                                ))}
                            </div>
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                            {selectedIntake.email} • {new Date(selectedIntake.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                        </p>

                        <p style={{ marginTop: '1rem', fontWeight: 'bold' }}>Description:</p>
                        <p style={{ background: 'var(--bg)', padding: '1rem', borderRadius: '8px', marginTop: '0.5rem', whiteSpace: 'pre-wrap', fontSize: '0.9rem' }}>
                            {selectedIntake.description}
                        </p>

                        {selectedIntake.internal_notes && (
                            <>
                                <p style={{ marginTop: '1rem', fontWeight: 'bold' }}>Internal Notes:</p>
                                <p style={{ background: '#fef3c7', padding: '1rem', borderRadius: '8px', marginTop: '0.5rem', fontSize: '0.9rem', color: '#92400e' }}>
                                    {selectedIntake.internal_notes}
                                </p>
                            </>
                        )}

                        {isEditing ? (
                            <form onSubmit={handleUpdate} style={{ marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                                <h3>Update Intake</h3>
                                <div className="form-group" style={{ marginTop: '1rem' }}>
                                    <label>Status</label>
                                    <select value={updateStatus} onChange={e => setUpdateStatus(e.target.value)}>
                                        <option value="new">New</option>
                                        <option value="in_review">In Review</option>
                                        <option value="resolved">Resolved</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Internal Notes</label>
                                    <textarea
                                        rows="4"
                                        value={notes}
                                        onChange={e => setNotes(e.target.value)}
                                        placeholder="Add triage notes here..."
                                    ></textarea>
                                </div>
                                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                    <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Changes</button>
                                    <button type="button" onClick={() => setIsEditing(false)} className="btn-outline" style={{ flex: 1 }}>Cancel</button>
                                </div>
                            </form>
                        ) : (
                            <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                                <button onClick={() => setIsEditing(true)} className="btn-primary" style={{ flex: 1 }}>
                                    Edit Intake
                                </button>
                                <button onClick={() => setSelectedIntake(null)} className="btn-outline" style={{ flex: 1 }}>
                                    Close
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
