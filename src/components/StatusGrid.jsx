import React from 'react';

/**
 * Status Grid Component
 * Grid of rules or typologies with status indicators
 */
export default function StatusGrid({ items, activeItems = [] }) {
    const getStatus = (code) => {
        const active = activeItems.find(a => a.code === code);
        return active?.status || 'inactive';
    };

    return (
        <div className="status-grid scrollbar-thin">
            {items.map((item) => (
                <div key={item.code} className="status-grid-item">
                    <span className={`dot ${getStatus(item.code)}`} />
                    <span>{item.code}</span>
                </div>
            ))}
        </div>
    );
}
