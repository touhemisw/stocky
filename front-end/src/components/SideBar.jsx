
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  Tags,
  Truck,
  ShoppingCart,
  BarChart3,
  Settings,
  Warehouse
} from "lucide-react";

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="logo">
        <Warehouse size={24} />
        <h2>Stocky</h2>
      </div>

      <p className="menu-title">Menu</p>

      <nav>
        <NavLink to="/" end className="nav-link">
          <LayoutDashboard size={20} />
          Dashboard
        </NavLink>

        <NavLink to="/products" className="nav-link">
          <Package size={20} />
          Products
        </NavLink>

        <NavLink to="/categories" className="nav-link">
          <Tags size={20} />
          Categories
        </NavLink>

        <NavLink to="/suppliers" className="nav-link">
          <Truck size={20} />
          Suppliers
        </NavLink>

        <NavLink to="/sales" className="nav-link">
          <ShoppingCart size={20} />
          Sales
        </NavLink>

        <NavLink to="/reports" className="nav-link">
          <BarChart3 size={20} />
          Reports
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <NavLink to="/settings" className="nav-link">
          <Settings size={20} />
          Settings
        </NavLink>
      </div>
    </aside>
  );
}

export default Sidebar;
