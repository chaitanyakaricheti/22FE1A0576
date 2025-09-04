import React from 'react';

interface HeaderProps {
  title: string;
  onLogout?: () => void;
  showStatsButton?: boolean;
  onShowStats?: () => void;
  showBackButton?: boolean;
  onBack?: () => void;
  children?: React.ReactNode;
}

const Header: React.FC<HeaderProps> = ({ 
  title, 
  onLogout, 
  showStatsButton, 
  onShowStats,
  showBackButton,
  onBack,
  children 
}) => {
  return (
    <header className="header">
      <div className="header-left">
        <h1>{title}</h1>
      </div>
      
      <div className="header-right">
        {children}
        
        {showBackButton && onBack && (
          <button onClick={onBack} className="back-button">
            ← Back
          </button>
        )}
        
        {showStatsButton && onShowStats && (
          <button onClick={onShowStats} className="nav-button">
            View Statistics
          </button>
        )}
        
        {onLogout && (
          <button onClick={onLogout} className="logout-button">
            Logout
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;