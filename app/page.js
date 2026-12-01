'use client';

import { useEffect, useState } from 'react';

const STRIPE_CHECKOUT_URL = 'https://buy.stripe.com/test_your_link_here';
const PRO_ACCESS_CODE = 'PULSE2026';

export default function MineralPulseDashboard() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mineralFilter, setMineralFilter] = useState('ALL');
  const [langFilter, setLangFilter] = useState('ALL');
  const [minRisk, setMinRisk] = useState(5);
  const [isPro, setIsPro] = useState(false);
  const [codeInput, setCodeInput] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('mineralpulse_pro');
    if (saved === 'true') setIsPro(true);

    async function fetchAlerts() {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      try {
        const res = await fetch(`${url}/rest/v1/mineral_alerts?select=*&order=created_at.desc&limit=100`, {
          headers: { apikey: key, Authorization: `Bearer ${key}` },
        });
        const data = await res.json();
        if (Array.isArray(data)) setAlerts(data);
      } catch (err) {
        console.error('Error loading alerts:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchAlerts();
  }, []);

  const handleUnlock = (e) => {
    e.preventDefault();
    if (codeInput.trim().toUpperCase() === PRO_ACCESS_CODE) {
      setIsPro(true);
      localStorage.setItem('mineralpulse_pro', 'true');
    } else {
      alert('Invalid access code. Enter PULSE2026 to unlock beta access.');
    }
  };

  const uniqueMinerals = ['ALL', ...new Set(alerts.map((a) => a.mineral))];

  const filteredAlerts = alerts.filter((a) => {
    if (mineralFilter !== 'ALL' && a.mineral !== mineralFilter) return false;
    if (langFilter !== 'ALL' && a.source_language !== langFilter) return false;
    if (a.risk_score < minRisk) return false;
    return true;
  });

  const exportCSV = () => {
    if (!isPro) {
      alert('Enter subscriber key PULSE2026 at the top to unlock CSV export.');
      return;
    }
    const headers = ['Date', 'Mineral', 'Country', 'Language', 'Risk Score', 'Executive Summary', 'Procurement Action', 'Source URL'];
    const rows = filteredAlerts.map((a) => [
      `"${a.published_date || ''}"`,
      `"${a.mineral}"`,
      `"${a.country}"`,
      `"${a.source_language}"`,
      a.risk_score,
      `"${(a.executive_summary || '').replace(/"/g, '""')}"`,
      `"${(a.procurement_action || '').replace(/"/g, '""')}"`,
      `"${a.source_url}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `MineralPulse_Risk_Tracker_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const riskBadgeColor = (score) => {
    if (score >= 8) return '#dc2626';
    if (score >= 6) return '#d97706';
    return '#2563eb';
  };

  return (
    <div style={{ maxWidth: '1150px', margin: '0 auto', padding: '32px 20px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid #1e293b', paddingBottom: '24px' }}>
        <div>
          <span style={{ backgroundColor: '#10b98120', color: '#34d399', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 600 }}>
            LIVE PRIMARY-SOURCE FEED • ZH / FR / EN
          </span>
          <h1 style={{ margin: '10px 0 6px', fontSize: '28px', letterSpacing: '-0.5px' }}>MineralPulse AI</h1>
          <p style={{ margin: 0, color: '#94a3b8', fontSize: '15px' }}>
            Automated critical mineral & rare earth supply chain risk intelligence translated from Chinese & Francophone regulatory feeds.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            onClick={exportCSV}
            style={{ backgroundColor: '#1e293b', color: '#f8fafc', border: '1px solid #334155', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
          >
            {isPro ? '⬇ Export CSV / Excel' : '🔒 Export CSV (Pro)'}
          </button>
        </div>
      </header>

      <section style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', margin: '24px 0', backgroundColor: '#111827', padding: '16px', borderRadius: '10px', border: '1px solid #1f2937' }}>
        <div>
          <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Mineral</label>
          <select value={mineralFilter} onChange={(e) => setMineralFilter(e.target.value)} style={{ backgroundColor: '#1f2937', color: '#fff', border: '1px solid #374151', padding: '8px 12px', borderRadius: '6px' }}>
            {uniqueMinerals.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Source Language</label>
          <select value={langFilter} onChange={(e) => setLangFilter(e.target.value)} style={{ backgroundColor: '#1f2937', color: '#fff', border: '1px solid #374151', padding: '8px 12px', borderRadius: '6px' }}>
            <option value="ALL">All Languages (ZH, FR, EN)</option>
            <option value="ZH">Chinese (MOFCOM / SMM)</option>
            <option value="FR">French (DRC / West Africa)</option>
            <option value="EN">English Global</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Minimum Risk Score: {minRisk}/10</label>
          <input type="range" min="5" max="10" value={minRisk} onChange={(e) => setMinRisk(Number(e.target.value))} style={{ marginTop: '8px' }} />
        </div>

        {!isPro && (
          <form onSubmit={handleUnlock} style={{ marginLeft: 'auto', display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Subscriber Key</label>
              <input
                type="text"
                placeholder="PULSE2026"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                style={{ backgroundColor: '#1f2937', color: '#fff', border: '1px solid #374151', padding: '8px 10px', borderRadius: '6px', width: '120px' }}
              />
            </div>
            <button type="submit" style={{ backgroundColor: '#10b981', color: '#064e3b', border: 'none', padding: '9px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: 700 }}>
              Unlock
            </button>
          </form>
        )}
      </section>

      {loading ? (
        <p style={{ color: '#94a3b8' }}>Loading live intelligence feed...</p>
      ) : (
        <div style={{ display: 'grid', gap: '14px' }}>
          {filteredAlerts.map((alert, idx) => {
            const locked = !isPro && idx >= 3;
            return (
              <div
                key={alert.id}
                style={{
                  backgroundColor: '#111827',
                  border: '1px solid #1f2937',
                  borderRadius: '10px',
                  padding: '18px',
                  filter: locked ? 'blur(5px)' : 'none',
                  userSelect: locked ? 'none' : 'auto',
                  pointerEvents: locked ? 'none' : 'auto',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span style={{ backgroundColor: riskBadgeColor(alert.risk_score), color: '#fff', fontWeight: 700, padding: '3px 9px', borderRadius: '6px', fontSize: '13px' }}>
                      RISK {alert.risk_score}/10
                    </span>
                    <strong style={{ fontSize: '16px', color: '#f8fafc' }}>{alert.mineral}</strong>
                    <span style={{ color: '#94a3b8', fontSize: '14px' }}>• {alert.country}</span>
                    <span style={{ backgroundColor: '#1e293b', color: '#38bdf8', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 600 }}>
                      {alert.source_language}
                    </span>
                  </div>
                  <span style={{ color: '#64748b', fontSize: '13px' }}>{alert.published_date}</span>
                </div>

                <p style={{ margin: '8px 0', color: '#e2e8f0', lineHeight: 1.5, fontSize: '15px' }}>{alert.executive_summary}</p>

                <div style={{ backgroundColor: '#0f172a', padding: '10px 12px', borderRadius: '6px', borderLeft: '3px solid #10b981', marginTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <span style={{ fontSize: '13px', color: '#a7f3d0' }}>
                    <strong>Action:</strong> {alert.procurement_action}
                  </span>
                  <a href={alert.source_url} target="_blank" rel="noreferrer" style={{ color: '#38bdf8', fontSize: '13px', textDecoration: 'none' }}>
                    Primary Source ↗
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
