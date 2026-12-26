import 'react';

import type { PageHealth } from '../types';

export const HealthTab = ({ metrics }: { metrics: PageHealth }) => {
  const accessibilityIssues = metrics.imagesWithoutAlt + metrics.unnamedButtons;
  const checks = [
    { label: 'Images without alt text', count: metrics.imagesWithoutAlt },
    { label: 'Buttons without a name', count: metrics.unnamedButtons },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
      {/* Visual Summary */}
      <div className="glass-card" style={{ padding: '24px', gridColumn: 'span 2', textAlign: 'center' }}>
        <h2 style={{ fontSize: '32px', marginBottom: '16px' }}>Page Health</h2>
        <div style={{ display: 'flex', justifyContent: 'space-around' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '48px', fontWeight: 900, color: '#3b82f6' }}>{metrics.totalElements}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>Total DOM Elements</div>
          </div>
          <div style={{ flex: 1, borderLeft: '1px solid var(--border-glass)', borderRight: '1px solid var(--border-glass)' }}>
            <div style={{ fontSize: '48px', fontWeight: 900, color: '#8b5cf6' }}>{metrics.maxDepth}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>Max Tree Depth</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '48px', fontWeight: 900, color: '#ef4444' }}>{accessibilityIssues}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>Potential A11y Issues</div>
          </div>
        </div>
      </div>

      {/* Page size */}
      <div className="glass-card" style={{ padding: '20px' }}>
        <h3 style={{ marginBottom: '16px', fontSize: '16px' }}>Page Size</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid var(--border-glass)' }}>
             <span style={{ fontSize: '13px' }}>DOM Depth</span>
             <span style={{ color: metrics.maxDepth > 32 ? '#ef4444' : '#10b981', fontWeight: 'bold' }}>{metrics.maxDepth > 32 ? 'DEEP' : 'OK'}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid var(--border-glass)' }}>
             <span style={{ fontSize: '13px' }}>Elements Count</span>
             <span style={{ color: metrics.totalElements > 1500 ? '#f59e0b' : '#10b981', fontWeight: 'bold' }}>{metrics.totalElements > 1500 ? 'HEAVY' : 'OK'}</span>
          </div>
        </div>
      </div>

      {/* Accessibility Recommendations */}
      <div className="glass-card" style={{ padding: '20px' }}>
        <h3 style={{ marginBottom: '16px', fontSize: '16px' }}>Accessibility Checks</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {checks.map((check) => (
            <div key={check.label} style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '13px' }}>{check.label}</span>
              <span style={{ color: check.count > 0 ? '#f59e0b' : '#10b981', fontWeight: 'bold' }}>{check.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
