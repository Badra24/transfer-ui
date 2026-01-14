import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import DebtorsPanel from './components/DebtorsPanel';
import CreditorsPanel from './components/CreditorsPanel';
import PhoneSimulator from './components/PhoneSimulator';
import FooterPanels from './components/FooterPanels';
import FdsRulesPanel from './components/FdsRulesPanel';
import {
  checkHealth,
  getAccounts,
  prepareTransfer,
  executeTransfer,
  generateRules,
  generateTypologies,
} from './services/api';

function App() {
  // State
  const [accounts, setAccounts] = useState({ debtors: [], creditors: [] });
  const [selectedDebtor, setSelectedDebtor] = useState(null);
  const [selectedCreditor, setSelectedCreditor] = useState(null);
  const [rules, setRules] = useState([]);
  const [typologies, setTypologies] = useState([]);
  const [activeRules, setActiveRules] = useState([]);
  const [activeTypologies, setActiveTypologies] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transferStatus, setTransferStatus] = useState('');
  const [eventDirectorStatus, setEventDirectorStatus] = useState('');
  const [tadProcStatus, setTadProcStatus] = useState('');
  const [flowStatus, setFlowStatus] = useState([false, false, false, false, false, false, false, false]);
  const [toast, setToast] = useState(null);
  const [backendConnected, setBackendConnected] = useState(false);

  // Initialize data
  useEffect(() => {
    const init = async () => {
      // Generate rules and typologies
      setRules(generateRules());
      setTypologies(generateTypologies());

      // Check backend health and fetch accounts
      try {
        await checkHealth();
        setBackendConnected(true);
        showToast('Connected to Transfer Service', 'success');

        // Fetch accounts from backend
        const accountsData = await getAccounts();
        // Map backend response to UI format
        const mappedAccounts = {
          debtors: (accountsData.debtors || []).map(a => ({
            ...a,
            status: a.accountStatus === 'BUKA' ? 'validated' : 'pending'
          })),
          creditors: (accountsData.creditors || []).map(a => ({
            ...a,
            status: a.accountStatus === 'BUKA' ? 'validated' : 'pending'
          }))
        };
        setAccounts(mappedAccounts);
      } catch (error) {
        console.error('Failed to connect to backend:', error);
        setBackendConnected(false);
        showToast('Failed to connect to Transfer Service', 'error');
      }
    };

    init();
  }, []);

  // Show toast notification
  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Find selected accounts
  const debtorAccount = accounts.debtors.find(a => a.id === selectedDebtor);
  const creditorAccount = accounts.creditors.find(a => a.id === selectedCreditor);

  // Handle transfer preparation (FDS check)
  const handlePrepare = async (amount) => {
    if (!debtorAccount || !creditorAccount) {
      showToast('Please select both debtor and creditor', 'error');
      return null;
    }

    setEventDirectorStatus('active');

    // Animate flow dots (first half)
    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        setFlowStatus(prev => {
          const next = [...prev];
          next[i] = true;
          return next;
        });
      }, i * 150);
    }

    try {
      if (backendConnected) {
        // Real API call - pass debtorAccount for dynamic CIF header
        const prepResponse = await prepareTransfer('intrabank', {
          accountNumber: debtorAccount.accountNumber,
          beneficiaryAccountNumber: creditorAccount.accountNumber,
          beneficiaryBankCode: '009',
          amount: amount,
          note: 'Transfer via Tazama UI',
          authType: 'MPIN',
          scenario: 'demo',
        }, debtorAccount);

        // Update rules based on FDS response (Real Results)
        if (prepResponse.ruleResults && prepResponse.ruleResults.length > 0) {
          console.log('FDS Rule Results:', prepResponse.ruleResults);

          const mappedRules = prepResponse.ruleResults.map(r => ({
            code: r.ruleId.split('@')[0],
            status: r.result === 'PASS' || r.result === 'NINT' ? 'pass' : 'block'
          }));

          setActiveRules(mappedRules);

          if (prepResponse.fdsStatus === 'BLOCK' || prepResponse.fdsStatus === 'ALRT') {
            setTadProcStatus('block');
            setActiveTypologies([{ code: '999', status: 'block' }]);
            showToast(`FDS Alert: ${prepResponse.fdsRecommendation}`, 'error');
          } else {
            setTadProcStatus('pass');
            setActiveTypologies([{ code: '999', status: 'pass' }]);
          }
        } else {
          // Fallback if no rule results (e.g. older backend or error)
          if (prepResponse.fdsStatus === 'BLOCK' || prepResponse.fdsStatus === 'ALRT') {
            setActiveRules([
              { code: '018', status: 'block' },
              { code: '024', status: 'block' },
              { code: '030', status: 'block' },
            ]);
            setTadProcStatus('block');
            showToast(`FDS Alert: ${prepResponse.fdsRecommendation}`, 'error');
          } else {
            setActiveRules([
              { code: '901', status: 'pass' },
              { code: '902', status: 'pass' },
              { code: '006', status: 'pass' },
              { code: '018', status: 'pass' },
            ]);
          }
        }

        return prepResponse;
      } else {
        // Demo mode - simulate preparation
        await new Promise(r => setTimeout(r, 1000));

        // Return mock response
        return {
          transactionId: `TRX-${Date.now()}`,
          fdsStatus: 'PASS',
          beneficiaryName: creditorAccount.accountName,
        };
      }
    } catch (error) {
      console.error('Preparation error:', error);
      showToast(`Error: ${error.message}`, 'error');
      return null;
    }
  };

  // Handle transfer execution (after PIN)
  const handleExecute = async (transactionId) => {
    setEventDirectorStatus('active');

    // Animate flow dots (second half)
    for (let i = 4; i < 8; i++) {
      setTimeout(() => {
        setFlowStatus(prev => {
          const next = [...prev];
          next[i] = true;
          return next;
        });
      }, (i - 4) * 150);
    }

    try {
      if (backendConnected) {
        // Real API call - pass debtorAccount for dynamic CIF header
        const execResponse = await executeTransfer('intrabank', transactionId, debtorAccount);

        setTransferStatus('SUCCESS');
        setTadProcStatus('pass');
        setEventDirectorStatus('pass');
        showToast(`Transfer successful! Ref: ${execResponse.refNumber}`, 'success');
        return { status: 'SUCCESS', refNumber: execResponse.refNumber };
      } else {
        // Demo mode - simulate execution
        await new Promise(r => setTimeout(r, 1500));

        // Randomly simulate PASS or BLOCK (30% block chance)
        const isBlocked = Math.random() < 0.3;

        if (isBlocked) {
          setActiveRules([
            { code: '018', status: 'block' },
          ]);
          setTransferStatus('BLOCKED');
          setTadProcStatus('block');
          setEventDirectorStatus('block');
          showToast('Transfer BLOCKED by FDS', 'error');
          return { status: 'BLOCKED' };
        } else {
          setTransferStatus('SUCCESS');
          setTadProcStatus('pass');
          setEventDirectorStatus('pass');
          showToast('Transfer successful!', 'success');
          return { status: 'SUCCESS', refNumber: `REF-${Date.now()}` };
        }
      }
    } catch (error) {
      console.error('Execution error:', error);

      try {
        // Try to parse error message as JSON (if it comes from backend ErrorResponse)
        const errorData = JSON.parse(error.message);

        if (errorData && errorData.data && errorData.data.ruleResults) {
          console.log('Blocked Transfer FDS Rules:', errorData.data.ruleResults);

          const mappedRules = errorData.data.ruleResults.map(r => ({
            code: r.ruleId.split('@')[0],
            status: r.result === 'PASS' || r.result === 'NINT' ? 'pass' : 'block'
          }));

          setActiveRules(mappedRules);

          if (errorData.data.fdsStatus === 'BLOCK' || errorData.data.fdsStatus === 'ALRT') {
            setTadProcStatus('block');
            setActiveTypologies([{ code: '999', status: 'block' }]);
            showToast(`FDS Alert: ${errorData.data.fdsRecommendation}`, 'error');
          }
        }
      } catch (e) {
        // Not a JSON error message, ignore
      }

      if (error.message?.includes('FDS') || error.message?.includes('BLOCKED') || error.message?.includes('TRF-022-640')) {
        setTransferStatus('BLOCKED');
        setTadProcStatus('block');
        // If we didn't get specific rules, ensure we highlight at least the common ones or keep existing
        if (activeRules.length === 0) {
          setActiveRules([
            { code: '018', status: 'block' },
            { code: '901', status: 'block' }
          ]);
        }
        showToast('Transfer BLOCKED by FDS', 'error');
        return { status: 'BLOCKED' };
      }

      showToast(`Error: ${error.message}`, 'error');
      throw error;
    }
  };

  // Reset transfer state
  const handleTransferReset = () => {
    setActiveRules([]);
    setActiveTypologies([]);
    setTransferStatus('');
    setEventDirectorStatus('');
    setTadProcStatus('');
    setFlowStatus([false, false, false, false, false, false, false, false]);
  };

  // Clear all state
  const handleClearAll = () => {
    setSelectedDebtor(null);
    setSelectedCreditor(null);
    setActiveRules([]);
    setActiveTypologies([]);
    setTransferStatus('');
    setEventDirectorStatus('');
    setTadProcStatus('');
    setFlowStatus([false, false, false, false, false, false, false, false]);
    showToast('All cleared', 'success');
  };

  return (
    <div className="app-container">
      <Header onClearAll={handleClearAll} />

      <div className="main-content">
        <DebtorsPanel
          accounts={accounts.debtors}
          selectedId={selectedDebtor}
          onSelect={setSelectedDebtor}
        />

        <div className="phone-area">
          <PhoneSimulator
            type="sender"
            debtorAccount={debtorAccount}
            creditorAccount={creditorAccount}
            onPrepare={handlePrepare}
            onExecute={handleExecute}
            onReset={handleTransferReset}
            transferStatus={transferStatus}
          />

          <div className="transfer-flow">
            {flowStatus.map((active, i) => (
              <div key={i} className={`flow-dot ${active ? 'active' : ''}`} />
            ))}
          </div>

          <PhoneSimulator
            type="receiver"
            debtorAccount={debtorAccount}
            creditorAccount={creditorAccount}
            onPrepare={handlePrepare}
            onExecute={handleExecute}
            onReset={handleTransferReset}
            transferStatus={transferStatus}
          />
        </div>

        <CreditorsPanel
          accounts={accounts.creditors}
          selectedId={selectedCreditor}
          onSelect={setSelectedCreditor}
        />
      </div>

      <FooterPanels
        rules={rules}
        typologies={typologies}
        activeRules={activeRules}
        activeTypologies={activeTypologies}
        eventDirectorStatus={eventDirectorStatus}
        tadProcStatus={tadProcStatus}
      />

      {/* FDS Rules Panel */}
      <FdsRulesPanel activeRules={activeRules} />

      {/* Toast notification */}
      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default App;
