import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Package, Tags, Truck, ShoppingCart,
  BarChart3, Settings, Warehouse, Menu, X
} from "lucide-react";

const links = [
  ["/", "Dashboard", LayoutDashboard],
  ["/products", "Products", Package],
  ["/categories", "Categories", Tags],
  ["/suppliers", "Suppliers", Truck],
  ["/sales", "Sales", ShoppingCart],
  ["/reports", "Reports", BarChart3]
];

function Sidebar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <div className="logo">
        <Warehouse size={24} />
        <h2>Stocky</h2>
        <button
          type="button"
          className="menu-toggle"
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <div className="menu">
        <p className="menu-title">Menu</p>

        <nav>
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end={to === "/"} className="nav-link" onClick={close}>
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <NavLink to="/settings" className="nav-link" onClick={close}>
            <Settings size={20} />
            Settings
          </NavLink>
        </div>
      </div>
      {open && <div className="backdrop" onClick={() => setOpen(false)} />}
    </aside>
  );
}

export default Sidebar;