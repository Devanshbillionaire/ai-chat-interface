import React, { useState, useRef, useEffect } from 'react';
import './Dropdown.css';

const Dropdown = ({ trigger, items, position = 'bottom-right' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') setIsOpen(false);
  };

  return (
    <div className="dropdown" ref={ref} onKeyDown={handleKeyDown}>
      <div
        className="dropdown__trigger"
        onClick={() => setIsOpen((p) => !p)}
        role="button"
        aria-haspopup="true"
        aria-expanded={isOpen}
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setIsOpen((p) => !p)}
      >
        {trigger}
      </div>

      {isOpen && (
        <div className={`dropdown__menu dropdown__menu--${position}`} role="menu">
          {items.map((item, idx) =>
            item.divider ? (
              <div key={idx} className="dropdown__divider" />
            ) : (
              <button
                key={idx}
                className={`dropdown__item ${item.danger ? 'dropdown__item--danger' : ''} ${item.disabled ? 'dropdown__item--disabled' : ''}`}
                onClick={() => {
                  if (!item.disabled) {
                    item.onClick?.();
                    setIsOpen(false);
                  }
                }}
                role="menuitem"
                disabled={item.disabled}
              >
                {item.icon && <span className="dropdown__item-icon">{item.icon}</span>}
                <span>{item.label}</span>
                {item.shortcut && <span className="dropdown__shortcut">{item.shortcut}</span>}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
};

export default Dropdown;
