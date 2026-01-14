import React from 'react';
import StatusGrid from './StatusGrid';

/**
 * Footer Panels Component
 * Event Director, Rules, Typologies, TadProc status panels
 */
export default function FooterPanels({
    rules,
    typologies,
    activeRules,
    activeTypologies,
    eventDirectorStatus,
    tadProcStatus,
}) {
    return (
        <div className="footer-panels">
            {/* Event Director */}
            <div className="status-panel">
                <div className="status-panel-header">Event Director</div>
                <div className="status-single">
                    <div className={`status-indicator ${eventDirectorStatus}`} />
                </div>
            </div>

            {/* Rules */}
            <div className="status-panel">
                <div className="status-panel-header">Rules</div>
                <StatusGrid items={rules} activeItems={activeRules} />
            </div>

            {/* Typologies */}
            <div className="status-panel">
                <div className="status-panel-header">Typologies</div>
                <StatusGrid items={typologies} activeItems={activeTypologies} />
            </div>

            {/* TadProc */}
            <div className="status-panel">
                <div className="status-panel-header">TadProc</div>
                <div className="status-single">
                    <div className={`status-indicator ${tadProcStatus}`} />
                </div>
            </div>
        </div>
    );
}
