import { useState } from 'react';

export default function IntakeForm() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        description: '',
        urgency: 3,
    });
    const [status, setStatus] = useState({ type: '', msg: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus({ type: 'info', msg: 'Submitting...' });

        try {
            const res = await fetch('http://localhost:3001/api/intakes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setStatus({ type: 'success', msg: 'Thank you! Your request has been received.' });
                setFormData({ name: '', email: '', description: '', urgency: 3 });
            } else {
                const err = await res.json();
                setStatus({ type: 'error', msg: err.error?.[0]?.message || 'Submission failed.' });
            }
        } catch (error) {
            setStatus({ type: 'error', msg: 'Could not connect to server.' });
        }
    };

    return (
        <div className="card">
            <h1>Submit an Intake</h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                Provide details about your request and our system will triage it automatically.
            </p>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Name</label>
                    <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="John Doe"
                    />
                </div>

                <div className="form-group">
                    <label>Email</label>
                    <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="john@example.com"
                    />
                </div>

                <div className="form-group">
                    <label>Urgency (1-5)</label>
                    <div className="urgency-circles">
                        {[1, 2, 3, 4, 5].map((num) => (
                            <div
                                key={num}
                                className={`urgency-circle ${formData.urgency === num ? 'active' : ''}`}
                                onClick={() => setFormData({ ...formData, urgency: num })}
                            >
                                {num}
                            </div>
                        ))}
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
                        <span>Minor</span>
                        <span>Critical</span>
                    </div>
                </div>

                <div className="form-group">
                    <label>Description</label>
                    <textarea
                        required
                        rows="4"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Describe your request..."
                    ></textarea>
                </div>

                <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                    Submit Request
                </button>

                {status.msg && (
                    <div style={{
                        marginTop: '1rem',
                        padding: '0.75rem',
                        borderRadius: '8px',
                        backgroundColor: status.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: status.type === 'success' ? 'var(--success)' : 'var(--danger)',
                        fontSize: '0.875rem'
                    }}>
                        {status.msg}
                    </div>
                )}
            </form>
        </div>
    );
}
