import 'react';

import type { SiteSafety } from '../siteSafety';

export const SafetyTab = ({ safety }: { safety: SiteSafety }) => {
  const { verdict, score, piiFindings, flags, https, shield } = safety;
  const getVerdictColor = (v: string) => {
    switch(v) {
      case 'safe': return '#10b981';
      case 'suspicious': return '#f59e0b';
      case 'dangerous': return '#ef4444';
      default: return '#94a3b8';
    }
  };

  const color = getVerdictColor(verdict);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Top Banner */}
      <div className="glass-card" style={{ 
        padding: '16px', 
        textAlign: 'center', 
        border: `1px solid ${color}40`,
        background: `linear-gradient(135deg, ${color}08, transparent)`
      }}>
        <div style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', color: color, marginBottom: '4px', letterSpacing: '0.05em' }}>Verdict</div>
        <h1 style={{ fontSize: '32px', color: color, textTransform: 'uppercase', marginBottom: '8px', fontWeight: 900 }}>{verdict}</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '11px', lineHeight: 1.4 }}>Based on personal data in captured requests and signs of phishing. A guide, not a guarantee.</p>
        
        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '16px', borderTop: '1px solid var(--border-glass)', paddingTop: '16px' }}>
           <div style={{ flex: 1 }}>
             <div style={{ fontSize: '18px', fontWeight: 800 }}>{score}/100</div>
             <div style={{ fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Risk</div>
           </div>
           <div style={{ flex: 1, borderLeft: '1px solid var(--border-glass)', borderRight: '1px solid var(--border-glass)' }}>
             <div style={{ fontSize: '18px', fontWeight: 800 }}>{piiFindings}</div>
             <div style={{ fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>PII</div>
           </div>
           <div style={{ flex: 1 }}>
             <div style={{ fontSize: '18px', fontWeight: 800 }}>{flags.length}</div>
             <div style={{ fontSize: '9px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Flags</div>
           </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* Security Checklist */}
        <div className="glass-card" style={{ padding: '16px' }}>
          <h3 style={{ marginBottom: '12px', fontSize: '13px' }}>Security Report</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Uses HTTPS</span>
               <span style={{ color: https ? '#10b981' : '#ef4444', fontWeight: 800, fontSize: '10px' }}>{https ? 'YES' : 'NO'}</span>
             </div>
             <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
               <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Phishing signs</span>
               <span style={{ color: flags.length > 0 ? '#f59e0b' : '#10b981', fontWeight: 800, fontSize: '10px' }}>{!shield ? 'CHECK OFF' : flags.length > 0 ? 'FOUND' : 'NONE FOUND'}</span>
             </div>
          </div>
        </div>

        {/* Flagged Areas */}
        <div className="glass-card" style={{ padding: '16px' }}>
           <h3 style={{ marginBottom: '8px', fontSize: '13px' }}>System Flags</h3>
           {flags.length === 0 ? (
             <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>{shield ? 'No active security flags detected.' : 'Shield Protection is off in Settings.'}</div>
           ) : (
             <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {flags.map((f, i) => (
                  <div key={i} style={{ padding: '8px', borderRadius: '6px', backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.15)', fontSize: '11px', color: '#ef4444' }}>
                     🚩 {f}
                  </div>
                ))}
             </div>
           )}
        </div>
      </div>
    </div>
  );
};
