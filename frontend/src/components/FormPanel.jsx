import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateField } from '../store/formSlice';

const FormPanel = () => {
  const dispatch = useDispatch();
  const formData = useSelector((state) => state.form);
  const [realTime, setRealTime] = useState('');

  // Implement the real-time clock
  useEffect(() => {
    const updateTime = () => {
      setRealTime(new Date().toLocaleTimeString());
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    dispatch(updateField({ field: name, value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Submitting Interaction:', formData);
    alert('Interaction data saved successfully!');
  };

  const getSentimentEmoji = (sentiment) => {
    switch (sentiment) {
      case 'Positive':
        return '😊';
      case 'Negative':
        return '😢';
      default:
        return '😐';
    }
  };

  return (
    <div style={{ padding: '24px', borderRight: '1px solid #e0e0e0', height: '100vh', overflowY: 'auto', backgroundColor: '#ffffff' }}>
      <h2>Log HCP Interaction</h2>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>HCP Name</label>
          <input
            type="text"
            name="hcpName"
            placeholder="Search or select HCP..."
            value={formData.hcpName}
            onChange={handleChange}
            style={{ width: '100%', padding: '10px', border: '1px solid #cccccc', borderRadius: '4px' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>Interaction Type</label>
          <select
            name="interactionType"
            value={formData.interactionType}
            onChange={handleChange}
            style={{ width: '100%', padding: '10px', border: '1px solid #cccccc', borderRadius: '4px' }}
          >
            <option value="Meeting">Meeting</option>
            <option value="Call">Call</option>
            <option value="Email">Email</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>Date</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              style={{ width: '100%', padding: '10px', border: '1px solid #cccccc', borderRadius: '4px' }}
            />
          </div>
          
          {/* Restyled Compact Time Box */}
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>Time</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                style={{ flex: 1, padding: '10px', border: '1px solid #cccccc', borderRadius: '4px' }}
              />
              <span style={{ fontSize: '0.85rem', color: '#0066cc', whiteSpace: 'nowrap' }}>
                ⏰ {realTime}
              </span>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>Topics Discussed</label>
          <textarea
            name="topicsDiscussed"
            placeholder="Enter key discussion points..."
            value={formData.topicsDiscussed}
            onChange={handleChange}
            style={{ width: '100%', padding: '10px', height: '80px', border: '1px solid #cccccc', borderRadius: '4px' }}
          />
        </div>

        {/* Combined Materials Shared & Samples Distributed Section */}
        <div style={{ marginBottom: '16px', border: '1px solid #eeeeee', padding: '12px', borderRadius: '4px', backgroundColor: '#fafafa' }}>
          <label style={{ display: 'block', fontWeight: '600', marginBottom: '12px', color: '#333333' }}>
            Materials Shared / Samples Distributed
          </label>

          {/* Materials Shared Row */}
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '4px', fontSize: '0.9rem', color: '#555' }}>
              Materials Shared
            </label>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                type="text"
                name="materialsShared"
                placeholder="e.g., Brochures, Samples"
                value={formData.materialsShared}
                onChange={handleChange}
                style={{ flex: 1, padding: '8px', border: '1px solid #cccccc', borderRadius: '4px' }}
              />
              <button
                type="button"
                onClick={() => alert('Search/Add clicked')}
                style={{
                  padding: '8px 12px',
                  backgroundColor: '#ffffff',
                  color: '#0066cc',
                  border: '1px solid #0066cc',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                🔍 Search/Add
              </button>
            </div>
          </div>

          {/* Samples Distributed Row */}
          <div>
            <label style={{ display: 'block', fontWeight: '500', marginBottom: '4px', fontSize: '0.9rem', color: '#555' }}>
              Samples Distributed
            </label>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0' }}>
              <span style={{ color: '#777777', fontSize: '0.9rem' }}>No samples added.</span>
              <button
                type="button"
                onClick={() => alert('Add Sample clicked')}
                style={{
                  padding: '6px 12px',
                  backgroundColor: '#e8f4fd',
                  color: '#0066cc',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: '500',
                  fontSize: '0.85rem'
                }}
              >
                + Add Sample
              </button>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>Observed / Inferred Sentiment</label>
          <div style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
            {['Positive', 'Neutral', 'Negative'].map((s) => (
              <label key={s} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="radio"
                  name="sentiment"
                  value={s}
                  checked={formData.sentiment === s}
                  onChange={handleChange}
                />
                {getSentimentEmoji(s)} {s}
              </label>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontWeight: '500', marginBottom: '8px' }}>Outcomes</label>
          <textarea
            name="outcomes"
            placeholder="AI will summarize outcomes here..."
            value={formData.outcomes}
            onChange={handleChange}
            style={{ width: '100%', padding: '10px', height: '80px', border: '1px solid #cccccc', borderRadius: '4px' }}
          />
        </div>

        <div style={{ marginBottom: '24px', padding: '14px', border: '1px solid #b3e5fc', backgroundColor: '#e1f5fe', borderRadius: '4px' }}>
          <label style={{ display: 'block', fontWeight: '600', marginBottom: '8px', color: '#0277bd' }}>
            Follow-up Action
          </label>
          <textarea
            name="followUpAction"
            placeholder="Action items from meeting..."
            value={formData.followUpAction}
            onChange={handleChange}
            style={{ width: '100%', padding: '10px', height: '60px', border: '1px solid #81d4fa', borderRadius: '4px' }}
          />
        </div>

        <button
          type="submit"
          style={{ padding: '12px 24px', backgroundColor: '#0066cc', color: '#ffffff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}
        >
          Submit Interaction
        </button>
      </form>
    </div>
  );
};

export default FormPanel;