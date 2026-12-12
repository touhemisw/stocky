
import { Search, Bell, User } from "lucide-react";
import { useLocation } from "react-router-dom";

function Header() {
  const location = useLocation();

  const pageTitles = {
    "/": {
      title: "Dashboard",
      description: "Welcome back! Here's your inventory overview."
    },
    "/products": {
      title: "Products",
      description: "Manage and monitor your products."
    },
    "/categories": {
      title: "Categories",
      description: "Organize your product categories."
    },
    "/suppliers": {
      title: "Suppliers",
      description: "Manage your suppliers."
    },
    "/sales": {
      title: "Sales",
      description: "Track and manage your sales."
    },
    "/reports": {
      title: "Reports",
      description: "Analyze your inventory performance."
    },
    "/settings": {
      title: "Settings",
      description: "Manage your application settings."
    }
  };

  const currentPage = pageTitles[location.pathname] || pageTitles["/"];

  return (
    <header className="header">
      <div>
        <h2>{currentPage.title}</h2>
        <p>{currentPage.description}</p>
      </div>

      <div className="header-right">
        <div className="search-box">
          <Search size={18} />
          <input type="text" placeholder="Search anything..." />
        </div>

        <button className="icon-button" type="button">
          <Bell size={20} />
        </button>

        <div className="profile">
          <User size={20} />
          <span>Admin</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
