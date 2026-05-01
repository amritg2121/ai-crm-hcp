import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { setFormData } from '../store/formSlice';

const ChatPanel = () => {
  const dispatch = useDispatch();
  const [messages, setMessages] = useState([
    {
      sender: 'AI Assistant',
      text: 'Log Interaction details here (e.g., "Met Dr. Smith, discussed Product X efficacy, positive sentiment, shared brochure") or ask for help.',
    },
  ]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = { sender: 'Me', text: input };
    const textLower = input.toLowerCase();

    // Data extraction
    const extractedData = {
      date: '2026-05-01',
      time: '13:54',
    };

    const nameMatch = input.match(/(?:Dr\.|Doctor)\s+([a-zA-Z]+)/i);
    if (nameMatch) {
      extractedData.hcpName = `Dr. ${nameMatch[1].charAt(0).toUpperCase() + nameMatch[1].slice(1)}`;
    }

    if (textLower.includes('discussed')) {
      const parts = input.split(/discussed/i);
      if (parts.length > 1) {
        extractedData.topicsDiscussed = parts[1].split(/[,.]|\band\b/)[0].trim();
      }
    }

    if (textLower.includes('shared')) {
      const parts = input.split(/shared/i);
      if (parts.length > 1) {
        extractedData.materialsShared = parts[1].split(/[,.]|\band\b/)[0].trim();
      }
    }

    if (textLower.includes('positive') || textLower.includes('good')) {
      extractedData.sentiment = 'Positive';
    } else if (textLower.includes('negative') || textLower.includes('bad')) {
      extractedData.sentiment = 'Negative';
    } else {
      extractedData.sentiment = 'Neutral';
    }

    extractedData.outcomes = 'Discussion completed and data parsed for submission.';
    extractedData.followUpAction = 'Schedule a follow-up call with the HCP.';

    dispatch(setFormData(extractedData));

    const aiMessage = {
      sender: 'AI Assistant',
      text: `**Interaction logged successfully!** Data has been parsed and set on the form.`,
    };

    setMessages([...messages, userMessage, aiMessage]);
    setInput('');
  };

  return (
    <div style={{ padding: '24px', height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#fafafa' }}>
      <h3>AI Assistant</h3>
      <p style={{ color: '#666666', marginBottom: '16px' }}>Log Interaction details here via chat</p>

      <div style={{ flex: 1, overflowY: 'auto', marginBottom: '16px', padding: '16px', border: '1px solid #e0e0e0', borderRadius: '4px', backgroundColor: '#ffffff' }}>
        {messages.map((msg, index) => (
          <div key={index} style={{ marginBottom: '16px' }}>
            <strong>{msg.sender}:</strong>
            <div
              style={{
                marginTop: '4px',
                padding: '10px',
                backgroundColor: msg.sender === 'Me' ? '#e3f2fd' : '#f1f8e9',
                borderRadius: '4px',
                lineHeight: '1.5',
              }}
              dangerouslySetInnerHTML={{ __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>') }}
            />
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe interaction..."
          style={{ flex: 1, padding: '10px', border: '1px solid #cccccc', borderRadius: '4px' }}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        <button
          onClick={handleSend}
          style={{ padding: '10px 20px', backgroundColor: '#0066cc', color: '#ffffff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Log
        </button>
      </div>
    </div>
  );
};

export default ChatPanel;