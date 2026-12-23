import { LogOut, User } from "lucide-react";
import { useLocation } from "react-router-dom";

function Header({ user, onSignOut }) {
  const location = useLocation();
  const pageTitles = {
    "/": "Dashboard", "/products": "Products", "/categories": "Categories",
    "/suppliers": "Suppliers", "/sales": "Sales", "/reports": "Reports", "/settings": "Settings"
  };
  const currentTitle = pageTitles[location.pathname] || "Dashboard";

  return (
    <header className="header">
      <div><h2>{currentTitle}</h2></div>
      <div className="header-right">
        <div className="profile"><User size={20} /><span>{user?.name || "Account"}</span></div>
        <button type="button" className="stocky-logout" onClick={onSignOut} title="Sign out" aria-label="Sign out"><LogOut size={17} /><span>Sign out</span></button>
      </div>
    </header>
  );
}

export default Header;
