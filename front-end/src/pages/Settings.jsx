
import { useState } from "react";

import {
  Settings as SettingsIcon,
  Store,
  Globe,
  Save,
  Info
} from "lucide-react";

function Settings() {
  const [settings, setSettings] = useState(() => {
    const defaults = { storeName: "Stocky Store", currency: "USD", language: "English" };
    try {
      return { ...defaults, ...JSON.parse(localStorage.getItem("stocky-settings")) };
    } catch {
      return defaults;
    }
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setSettings({
      ...settings,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem("stocky-settings", JSON.stringify(settings));
      setMessage("Settings saved on this device");
    } catch {
      setMessage("Settings could not be saved");
    }
  };

  return (
    <main className="dashboard">
      <section className="products-section">
        <div className="section-header">
          <div>
            <h2>Application Settings</h2>
            <p>Configure your Stocky application.</p>
          </div>
        </div>

        <form className="settings-form" onSubmit={handleSubmit}>
          <div className="settings-group">
            <div className="settings-heading">
              <Store size={21} />
              <h3>Store Information</h3>
            </div>

            <label>Store Name</label>
            <input
              type="text"
              name="storeName"
              value={settings.storeName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="settings-group">
            <div className="settings-heading">
              <Globe size={21} />
              <h3>Regional Settings</h3>
            </div>

            <label>Currency</label>
            <select
              name="currency"
              value={settings.currency}
              onChange={handleChange}
            >
              <option value="USD">USD ($)</option>
              <option value="TND">TND (د.ت)</option>
              <option value="EUR">EUR (€)</option>
            </select>

            <label>Language</label>
            <select
              name="language"
              value={settings.language}
              onChange={handleChange}
            >
              <option value="English">English</option>
              <option value="French">French</option>
              <option value="Arabic">Arabic</option>
            </select>
          </div>

          <button type="submit" className="add-button">
            <Save size={18} />
            Save Settings
          </button>

          {message && (
            <p className="category-message success">
              {message}
            </p>
          )}
        </form>
      </section>

      <section className="products-section">
        <div className="settings-heading">
          <Info size={21} />
          <h3>About Stocky</h3>
        </div>

        <p className="settings-description">
          Stocky is an inventory management application designed
          to manage products, categories, suppliers and sales.
        </p>

        <p className="settings-version">Version 1.0.0</p>
      </section>
    </main>
  );
}

export default Settings;
