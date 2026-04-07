import React, { useState } from 'react';
import { Loader2, Sparkles, Key, DollarSign, PiggyBank, Receipt, TrendingUp } from 'lucide-react';

function App() {
  const [formData, setFormData] = useState({
    apiKey: '',
    income: '',
    savings: '',
    expenses: '',
    interest: 'mutual_fund',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.apiKey) {
      setError("Please provide a Groq API key.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    const interestLabels = {
      mutual_fund: 'Mutual Funds',
      sip: 'SIP (Systematic Investment Plan)',
      bonds: 'Bonds',
      gold: 'Gold',
    };

    const prompt = `Act as an expert financial advisor. My monthly income is $${formData.income}, my current savings are $${formData.savings}, and my monthly expenses are $${formData.expenses}. I am particularly interested in investing in ${interestLabels[formData.interest]}. Provide a brief, actionable, and colorful financial plan tailored to my situation in 3-4 paragraphs. Use markdown formatting.`;

    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${formData.apiKey}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error?.message || 'Failed to fetch from Groq API');
      }

      const data = await response.json();
      setResult(data.choices[0].message.content);
    } catch (err) {
        setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderMarkdown = (text) => {
    if (!text) return null;
    return text.split('\n\n').map((paragraph, index) => {
      const boldRegex = /\*\*(.*?)\*\*/g;
      
      if (paragraph.startsWith('###')) {
        return <h3 key={index}>{paragraph.replace('###', '').trim()}</h3>;
      }
      if (paragraph.startsWith('##')) {
        return <h2 key={index}>{paragraph.replace('##', '').trim()}</h2>;
      }
      if (paragraph.startsWith('#')) {
        return <h1 key={index}>{paragraph.replace('#', '').trim()}</h1>;
      }
      if (paragraph.trim().startsWith('- ') || paragraph.trim().startsWith('* ')) {
        return (
          <ul key={index}>
            {paragraph.split('\n').map((li, i) => {
              const content = li.replace(/^[-*]\s/, '');
              return <li key={i} dangerouslySetInnerHTML={{ __html: content.replace(boldRegex, '<strong>$1</strong>') }} />;
            })}
          </ul>
        );
      }
      return <p key={index} dangerouslySetInnerHTML={{ __html: paragraph.replace(boldRegex, '<strong>$1</strong>') }} />;
    });
  };

  return (
    <div className="container">
      <div className="card">
        <div className="header">
          <h1 className="title">Finance Guru</h1>
          <p className="subtitle">Your personal AI-driven wealth strategy</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group api-key-group">
            <label htmlFor="apiKey">Groq API Key</label>
            <input
              type="password"
              id="apiKey"
              name="apiKey"
              placeholder="gsk_..."
              value={formData.apiKey}
              onChange={handleChange}
              required
            />
            <Key className="api-key-icon" size={20} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="income">Monthly Income ($)</label>
              <input
                type="number"
                id="income"
                name="income"
                placeholder="5000"
                value={formData.income}
                onChange={handleChange}
                required
                min="0"
              />
            </div>
            <div className="form-group">
              <label htmlFor="expenses">Monthly Expenses ($)</label>
              <input
                type="number"
                id="expenses"
                name="expenses"
                placeholder="3000"
                value={formData.expenses}
                onChange={handleChange}
                required
                min="0"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="savings">Current Savings ($)</label>
            <input
              type="number"
              id="savings"
              name="savings"
              placeholder="15000"
              value={formData.savings}
              onChange={handleChange}
              required
              min="0"
            />
          </div>

          <div className="form-group">
            <label htmlFor="interest">Primary Investment Interest</label>
            <select
              id="interest"
              name="interest"
              value={formData.interest}
              onChange={handleChange}
            >
              <option value="mutual_fund">Mutual Funds</option>
              <option value="sip">SIP (Systematic Investment Plan)</option>
              <option value="bonds">Bonds</option>
              <option value="gold">Gold</option>
            </select>
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="spinner" size={24} />
                Analyzing Wealth...
              </>
            ) : (
              <>
                <Sparkles size={24} />
                Generate Strategy
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="result-card" style={{ borderColor: '#ef4444', color: '#fca5a5' }}>
            <p><strong>Error:</strong> {error}</p>
          </div>
        )}

        {result && (
          <div className="result-card">
            <h3>Your Financial Plan</h3>
            <div className="result-content">
              {renderMarkdown(result)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
