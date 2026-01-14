import React from 'react';

/**
 * Debtors Panel Component
 * Left sidebar showing sender accounts
 */
export default function DebtorsPanel({ accounts, selectedId, onSelect }) {
    return (
        <div className="side-panel">
            <div className="panel-header">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="M9 12h6" />
                </svg>
                <span className="panel-title">Debtors</span>
            </div>

            <div className="panel-content scrollbar-thin">
                {accounts.map((account) => (
                    <div
                        key={account.id}
                        className={`account-item ${selectedId === account.id ? 'selected' : ''}`}
                        onClick={() => onSelect(account.id)}
                    >
                        <div className={`account-checkbox ${selectedId === account.id ? 'checked' : ''}`}>
                            {selectedId === account.id && (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                            )}
                        </div>

                        <div className="account-info">
                            <div className="account-name">{account.accountName}</div>
                            <div className="account-number">{account.accountNumber}</div>
                        </div>

                        <div className={`status-icon ${account.status === 'validated' ? 'pass' : 'pending'}`} />
                    </div>
                ))}
            </div>
        </div>
    );
}
