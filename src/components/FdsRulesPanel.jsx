import React, { useState, useEffect } from 'react';
import { getFdsDashboard } from '../services/api';
import './FdsRulesPanel.css';

/**
 * FDS Rules Panel - Displays Tazama FDS rules and test scenarios
 */
function FdsRulesPanel({ activeRules = [] }) {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expandedRule, setExpandedRule] = useState(null);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const data = await getFdsDashboard();
                setDashboard(data);
                setError(null);
            } catch (err) {
                console.error('Failed to fetch FDS dashboard:', err);
                setError('Failed to load FDS data');
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    const toggleRule = (ruleId) => {
        setExpandedRule(expandedRule === ruleId ? null : ruleId);
    };

    const getResultClass = (result) => {
        switch (result) {
            case 'PASS': return 'result-pass';
            case 'ALERT': return 'result-alert';
            case 'BLOCK': return 'result-block';
            default: return '';
        }
    };

    const getRuleStatusClass = (ruleId) => {
        const activeRule = activeRules.find(r => r.code === ruleId);
        if (activeRule?.status === 'block') return 'rule-blocked';
        if (activeRule?.status === 'pass') return 'rule-passed';
        return '';
    };

    const formatAmount = (amount) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);
    };

    if (loading) {
        return (
            <div className="fds-panel">
                <div className="fds-header">
                    <h2>🛡️ Tazama FDS Rules</h2>
                </div>
                <div className="fds-loading">Loading FDS data...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="fds-panel">
                <div className="fds-header">
                    <h2>🛡️ Tazama FDS Rules</h2>
                </div>
                <div className="fds-error">{error}</div>
            </div>
        );
    }

    return (
        <div className="fds-panel">
            <div className="fds-header">
                <h2>🛡️ Tazama FDS Rules</h2>
                <div className="fds-stats">
                    <span className="stat-item">
                        <span className="stat-value">{dashboard?.stats?.activeRules || 0}</span>
                        <span className="stat-label">Active Rules</span>
                    </span>
                    <span className="stat-item">
                        <span className="stat-value">{dashboard?.stats?.totalAccounts || 0}</span>
                        <span className="stat-label">Accounts</span>
                    </span>
                </div>
            </div>

            <div className="fds-rules-list">
                {dashboard?.rules?.map((rule) => {
                    const statusClass = getRuleStatusClass(rule.ruleId);

                    return (
                        <div key={rule.ruleId} className={`fds-rule-card ${statusClass}`}>
                            <div
                                className="rule-header"
                                onClick={() => toggleRule(rule.ruleId)}
                            >
                                <div className="rule-id">Rule {rule.ruleId}</div>
                                <div className="rule-name">{rule.ruleName}</div>
                                <div className="rule-expand">
                                    {expandedRule === rule.ruleId ? '▼' : '▶'}
                                </div>
                            </div>

                            {expandedRule === rule.ruleId && (
                                <div className="rule-details">
                                    <p className="rule-description">{rule.description}</p>
                                    <div className="rule-trigger">
                                        <strong>Trigger:</strong> {rule.triggerCondition}
                                    </div>

                                    <div className="test-scenario">
                                        <h4>📋 Test Scenario</h4>
                                        <table className="scenario-table">
                                            <thead>
                                                <tr>
                                                    <th>Step</th>
                                                    <th>Debtor</th>
                                                    <th>Creditor</th>
                                                    <th>Amount</th>
                                                    <th>Result</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {rule.testSteps?.map((step) => (
                                                    <tr key={step.step}>
                                                        <td>{step.step}</td>
                                                        <td>{step.debtor}</td>
                                                        <td>{step.creditor}</td>
                                                        <td>{formatAmount(step.amount)}</td>
                                                        <td>
                                                            <span className={`result-badge ${getResultClass(step.expectedResult)}`}>
                                                                {step.expectedResult}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                        <div className="scenario-notes">
                                            {rule.testSteps?.map((step) => (
                                                <div key={step.step} className="note-item">
                                                    <span className="note-step">Step {step.step}:</span> {step.note}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            <div className="fds-legend">
                <span className="legend-item">
                    <span className="result-badge result-pass">PASS</span> Normal
                </span>
                <span className="legend-item">
                    <span className="result-badge result-alert">ALERT</span> Review
                </span>
                <span className="legend-item">
                    <span className="result-badge result-block">BLOCK</span> Fraud
                </span>
            </div>
        </div>
    );
}

export default FdsRulesPanel;
