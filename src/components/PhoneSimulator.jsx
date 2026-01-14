import React, { useState } from 'react';
import './PhoneSimulator.css';

// Transfer flow states
const STATES = {
    IDLE: 'IDLE',
    PREPARING: 'PREPARING',
    CONFIRMATION: 'CONFIRMATION',
    PIN_ENTRY: 'PIN_ENTRY',
    EXECUTING: 'EXECUTING',
    SUCCESS: 'SUCCESS',
    BLOCKED: 'BLOCKED',
    ERROR: 'ERROR',
};

// Static PIN for demo
const VALID_PIN = '1234';

/**
 * Phone Simulator Component
 * Mobile banking UI with proper transfer flow:
 * IDLE → PREPARING → CONFIRMATION → PIN_ENTRY → EXECUTING → SUCCESS/BLOCKED
 */
export default function PhoneSimulator({
    type = 'sender',
    debtorAccount,
    creditorAccount,
    onPrepare,
    onExecute,
    preparationResult,
    transferStatus,
    onReset,
}) {
    const [amount, setAmount] = useState('');
    const [flowState, setFlowState] = useState(STATES.IDLE);
    const [pin, setPin] = useState('');
    const [pinError, setPinError] = useState('');
    const [transactionId, setTransactionId] = useState(null);

    const account = type === 'sender' ? debtorAccount : creditorAccount;

    const getCurrentTime = () => {
        const now = new Date();
        return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    const formatAmount = (amt) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amt);
    };

    // Handle Send button - Start preparation
    const handleSend = async () => {
        if (amount && debtorAccount && creditorAccount) {
            setFlowState(STATES.PREPARING);
            try {
                const result = await onPrepare(parseFloat(amount));
                if (result?.transactionId) {
                    setTransactionId(result.transactionId);
                    if (result.fdsStatus === 'BLOCK') {
                        setFlowState(STATES.BLOCKED);
                    } else {
                        setFlowState(STATES.CONFIRMATION);
                    }
                } else {
                    setFlowState(STATES.ERROR);
                }
            } catch (err) {
                console.error('Preparation failed:', err);
                setFlowState(STATES.ERROR);
            }
        }
    };

    // Handle Confirm button - Go to PIN entry
    const handleConfirm = () => {
        setPin('');
        setPinError('');
        setFlowState(STATES.PIN_ENTRY);
    };

    // Handle PIN input
    const handlePinChange = (digit) => {
        if (pin.length < 4) {
            const newPin = pin + digit;
            setPin(newPin);
            setPinError('');

            // Auto-submit when 4 digits entered
            if (newPin.length === 4) {
                setTimeout(() => verifyPin(newPin), 300);
            }
        }
    };

    // Handle PIN backspace
    const handlePinBackspace = () => {
        setPin(pin.slice(0, -1));
        setPinError('');
    };

    // Verify PIN and execute
    const verifyPin = async (enteredPin) => {
        if (enteredPin !== VALID_PIN) {
            setPinError('PIN salah. Gunakan 1234');
            setPin('');
            return;
        }

        setFlowState(STATES.EXECUTING);
        try {
            const result = await onExecute(transactionId);
            if (result?.status === 'BLOCKED' || result?.status === 'FAILED_BY_FDS') {
                setFlowState(STATES.BLOCKED);
            } else {
                setFlowState(STATES.SUCCESS);
            }
        } catch (err) {
            console.error('Execution failed:', err);
            if (err.message?.includes('FDS') || err.message?.includes('BLOCKED')) {
                setFlowState(STATES.BLOCKED);
            } else {
                setFlowState(STATES.ERROR);
            }
        }
    };

    // Reset to initial state
    const handleReset = () => {
        setAmount('');
        setFlowState(STATES.IDLE);
        setPin('');
        setPinError('');
        setTransactionId(null);
        onReset?.();
    };

    // Render sender phone content based on state
    const renderSenderContent = () => {
        switch (flowState) {
            case STATES.IDLE:
                return (
                    <>
                        <div className="phone-field">
                            <label>From Account</label>
                            <input
                                type="text"
                                value={account ? `${account.accountName}` : 'Select debtor'}
                                disabled
                            />
                        </div>

                        <div className="phone-field">
                            <label>To Account</label>
                            <input
                                type="text"
                                value={creditorAccount ? `${creditorAccount.accountName}` : 'Select creditor'}
                                disabled
                            />
                        </div>

                        <div className="phone-field">
                            <label>Amount (IDR)</label>
                            <input
                                type="number"
                                placeholder="Enter amount"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                            />
                        </div>

                        <button
                            className="phone-button"
                            onClick={handleSend}
                            disabled={!amount || !debtorAccount || !creditorAccount}
                        >
                            Send
                        </button>
                    </>
                );

            case STATES.PREPARING:
                return (
                    <div className="phone-loading">
                        <div className="spinner"></div>
                        <p>Checking transaction...</p>
                        <p className="loading-sub">FDS Validation</p>
                    </div>
                );

            case STATES.CONFIRMATION:
                return (
                    <div className="phone-confirmation">
                        <h3>Confirm Transfer</h3>
                        <div className="confirm-row">
                            <span>To:</span>
                            <span className="confirm-value">{creditorAccount?.accountName}</span>
                        </div>
                        <div className="confirm-row">
                            <span>Account:</span>
                            <span className="confirm-value">{creditorAccount?.accountNumber}</span>
                        </div>
                        <div className="confirm-row">
                            <span>Amount:</span>
                            <span className="confirm-value amount">{formatAmount(parseFloat(amount))}</span>
                        </div>
                        <div className="confirm-row">
                            <span>Fee:</span>
                            <span className="confirm-value">Rp 0</span>
                        </div>
                        <div className="confirm-row total">
                            <span>Total:</span>
                            <span className="confirm-value">{formatAmount(parseFloat(amount))}</span>
                        </div>



                        <button className="phone-button" onClick={handleConfirm}>
                            Confirm & Enter PIN
                        </button>
                    </div>
                );

            case STATES.PIN_ENTRY:
                return (
                    <div className="phone-pin">
                        <h3>Enter PIN</h3>
                        <p className="pin-hint">Demo PIN: 1234</p>

                        <div className="pin-display">
                            {[0, 1, 2, 3].map((i) => (
                                <div key={i} className={`pin-dot ${pin.length > i ? 'filled' : ''}`}>
                                    {pin.length > i ? '●' : '○'}
                                </div>
                            ))}
                        </div>

                        {pinError && <div className="pin-error">{pinError}</div>}

                        <div className="pin-keypad">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map((key, i) => (
                                <button
                                    key={i}
                                    className="keypad-btn"
                                    onClick={() => {
                                        if (key === '⌫') handlePinBackspace();
                                        else if (key !== '') handlePinChange(String(key));
                                    }}
                                    disabled={key === ''}
                                >
                                    {key}
                                </button>
                            ))}
                        </div>
                    </div>
                );

            case STATES.EXECUTING:
                return (
                    <div className="phone-loading">
                        <div className="spinner"></div>
                        <p>Processing transfer...</p>
                        <p className="loading-sub">Please wait</p>
                    </div>
                );

            case STATES.SUCCESS:
                return (
                    <div className="phone-result success">
                        <div className="result-icon">✓</div>
                        <h3>Transfer Successful</h3>
                        <p>Your transfer has been completed</p>
                        <div className="result-amount">{formatAmount(parseFloat(amount))}</div>
                        <button className="phone-button" onClick={handleReset}>
                            New Transfer
                        </button>
                    </div>
                );

            case STATES.BLOCKED:
                return (
                    <div className="phone-result blocked">
                        <div className="result-icon">✗</div>
                        <h3>Transfer Blocked</h3>
                        <p>Transaction blocked by FDS</p>
                        <p className="blocked-reason">Fraud Detection Alert</p>
                        <button className="phone-button" onClick={handleReset}>
                            Try Again
                        </button>
                    </div>
                );

            case STATES.ERROR:
                return (
                    <div className="phone-result error">
                        <div className="result-icon">!</div>
                        <h3>Error</h3>
                        <p>Something went wrong</p>
                        <button className="phone-button" onClick={handleReset}>
                            Try Again
                        </button>
                    </div>
                );

            default:
                return null;
        }
    };

    // Render receiver phone content
    const renderReceiverContent = () => {
        const showSuccess = flowState === STATES.SUCCESS;
        const showBlocked = flowState === STATES.BLOCKED;

        return (
            <>
                <div className="phone-field">
                    <label>Account</label>
                    <input
                        type="text"
                        value={account ? `${account.accountName}` : 'Waiting...'}
                        disabled
                    />
                </div>

                <div className="phone-field">
                    <label>Status</label>
                    <input
                        type="text"
                        value={
                            showSuccess ? 'RECEIVED' :
                                showBlocked ? 'BLOCKED' :
                                    flowState === STATES.EXECUTING ? 'PROCESSING...' :
                                        flowState === STATES.IDLE ? 'Idle' : 'Pending...'
                        }
                        disabled
                        style={{
                            color: showBlocked ? '#dc3545' :
                                showSuccess ? '#28a745' : 'inherit',
                            fontWeight: showSuccess || showBlocked ? 600 : 400,
                        }}
                    />
                </div>

                <div style={{ flex: 1 }} />

                {showSuccess && (
                    <div className="receiver-success">
                        ✓ Transfer Received
                        <div className="received-amount">{formatAmount(parseFloat(amount))}</div>
                    </div>
                )}

                {showBlocked && (
                    <div className="receiver-blocked">
                        ✗ Transfer Blocked by FDS
                    </div>
                )}
            </>
        );
    };

    return (
        <div className="phone-wrapper">
            <span className="phone-label">{type === 'sender' ? 'Sender' : 'Receiver'}</span>

            <div className="phone">
                <div className="phone-notch" />

                <div className="phone-header">
                    <span>{getCurrentTime()}</span>
                    <span style={{ display: 'flex', gap: '2px' }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M1 9l2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8l3 3 3-3c-1.65-1.66-4.34-1.66-6 0zm-4-4l2 2c2.76-2.76 7.24-2.76 10 0l2-2C15.14 9.14 8.87 9.14 5 13z" />
                        </svg>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M15.67 4H14V2h-4v2H8.33C7.6 4 7 4.6 7 5.33v15.33C7 21.4 7.6 22 8.33 22h7.33c.74 0 1.34-.6 1.34-1.33V5.33C17 4.6 16.4 4 15.67 4z" />
                        </svg>
                    </span>
                </div>

                <div className="phone-content">
                    {type === 'sender' ? renderSenderContent() : renderReceiverContent()}
                </div>
            </div>
        </div>
    );
}
