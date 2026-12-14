
import { User } from "lucide-react";
import { useLocation } from "react-router-dom";

function Header() {
  const location = useLocation();

  const pageTitles = {
    "/": {
      title: "Dashboard"
    },
    "/products": {
      title: "Products"
    },
    "/categories": {
      title: "Categories"
    },
    "/suppliers": {
      title: "Suppliers"
    },
    "/sales": {
      title: "Sales"
    },
    "/reports": {
      title: "Reports"
    },
    "/settings": {
      title: "Settings"
    }
  };

  const currentPage = pageTitles[location.pathname] || pageTitles["/"];

  return (
    <header className="header">
      <div>
        <h2>{currentPage.title}</h2>
      </div>

      <div className="header-right">

        <div className="profile">
          <User size={20} />
          <span>Admin</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
