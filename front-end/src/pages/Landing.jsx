import { useRef } from "react";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import "./landing.css";

// Sample data for the previews only
const SAMPLE_PRODUCTS = [
  { name: "T-shirt Oversize Black", sku: "TSH-001", sizes: [["S", 5], ["M", 10], ["L", 8], ["XL", 4]] },
  { name: "Hoodie Washed Grey", sku: "HOD-014", sizes: [["M", 3], ["L", 0], ["XL", 6]] },
  { name: "Sneaker Court Low", sku: "SNK-021", sizes: [["40", 4], ["41", 7], ["42", 0], ["43", 2]] }
];

const total = (sizes) => sizes.reduce((sum, [, stock]) => sum + stock, 0);

const FAQ = [
  ["Which sizes can I use?", "Clothing sizes XS, S, M, L, XL, XXL and XXXL, and numeric sizes from 36 to 47. Each product keeps its own list of sizes with a quantity for each."],
  ["Can I sell more than I have?", "No. A sale is refused when the chosen size does not have enough stock, and nothing is recorded."],
  ["Is my data private?", "Yes. Each account has its own inventory. Other accounts cannot see or change your products and sales."],
  ["Can I delete a sale?", "No. A recorded sale stays in the history with its size, quantity and price, so the history always matches your stock."]
];

function SizeTag({ size, stock }) {
  return <span className={`size-tag ${stock <= 0 ? "sold-out" : ""}`}>{size}</span>;
}

function Landing() {
  const mainRef = useRef(null);

  // The app uses hash routing, so in-page links scroll with JS instead of #anchors
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const skip = () => mainRef.current?.focus();

  return (
    <div className="lp">
      <button type="button" className="lp-skip" onClick={skip}>Skip to content</button>

      <header className="lp-nav">
        <div className="lp-wrap lp-nav-inner">
          <Link to="/" className="lp-logo"><Package size={20} /> Stocky</Link>
          <nav className="lp-nav-links" aria-label="Page">
            <button type="button" onClick={() => scrollTo("how")}>How it works</button>
            <button type="button" onClick={() => scrollTo("faq")}>Questions</button>
          </nav>
          <div className="lp-nav-actions">
            <Link to="/login" className="lp-link">Sign in</Link>
            <Link to="/register" className="lp-btn lp-btn-primary">Create an account</Link>
          </div>
        </div>
      </header>

      <main id="main" ref={mainRef} tabIndex={-1}>
        <section className="lp-hero">
          <div className="lp-wrap lp-hero-grid">
            <div className="lp-hero-copy">
              <h1>Know which sizes you have left</h1>
              <p className="lp-lead">Stocky tracks stock by size for each product, records every sale and shows what to restock. Built for clothing and shoe shops.</p>
              <div className="lp-actions">
                <Link to="/register" className="lp-btn lp-btn-primary lp-btn-lg">Create an account</Link>
                <Link to="/login" className="lp-btn lp-btn-secondary lp-btn-lg">Sign in</Link>
              </div>
            </div>

            <figure className="lp-window" aria-label="Preview of the Products page with sample data">
              <div className="lp-window-bar">Products</div>
              <ul className="lp-rows">
                {SAMPLE_PRODUCTS.map((p) => (
                  <li key={p.sku} className="lp-row">
                    <div className="lp-row-main">
                      <strong>{p.name}</strong>
                      <span className="sku">{p.sku}</span>
                    </div>
                    <div className="lp-tags">{p.sizes.map(([size, stock]) => <SizeTag key={size} size={size} stock={stock} />)}</div>
                    <span className="lp-total">{total(p.sizes)}</span>
                  </li>
                ))}
              </ul>
              <figcaption>Sample data</figcaption>
            </figure>
          </div>
        </section>

        <section id="how" className="lp-section" aria-labelledby="how-title">
          <div className="lp-wrap">
            <h2 id="how-title" className="lp-section-title">How it works</h2>

            <div className="lp-step">
              <div className="lp-step-copy">
                <h3>Enter stock for each size</h3>
                <p>Pick the sizes a product comes in and type the quantity for each one. Stocky adds them up, so the total is always the sum of its sizes.</p>
              </div>
              <div className="lp-panel" aria-hidden="true">
                <div className="lp-panel-title">T-shirt Oversize Black</div>
                <ul className="lp-size-list">
                  {SAMPLE_PRODUCTS[0].sizes.map(([size, stock]) => (
                    <li key={size}><SizeTag size={size} stock={stock} /><span className="lp-field">{stock}</span></li>
                  ))}
                </ul>
                <div className="lp-panel-total"><span>Total stock</span><strong>{total(SAMPLE_PRODUCTS[0].sizes)}</strong></div>
              </div>
            </div>

            <div className="lp-step lp-step-flip">
              <div className="lp-step-copy">
                <h3>Sell a size, only that size goes down</h3>
                <p>Choose the product and the size, and Stocky shows how many are available. Selling 2 in size M takes M from 10 to 8 and leaves every other size as it was.</p>
              </div>
              <div className="lp-panel" aria-hidden="true">
                <div className="lp-form-row"><span>Product</span><span className="lp-field">T-shirt Oversize Black</span></div>
                <div className="lp-form-row"><span>Size</span><span className="lp-field"><SizeTag size="M" stock={10} /></span></div>
                <div className="lp-form-row"><span>Available</span><span className="lp-field">10</span></div>
                <div className="lp-form-row"><span>Quantity</span><span className="lp-field">2</span></div>
                <div className="lp-result"><SizeTag size="M" stock={8} /> 10 → 8</div>
              </div>
            </div>

            <div className="lp-step">
              <div className="lp-step-copy">
                <h3>See what to restock</h3>
                <p>Products that are running low are listed with the sizes that have 5 or fewer left, so you know which size to reorder, not just which product.</p>
              </div>
              <div className="lp-panel" aria-hidden="true">
                <div className="lp-panel-title">To restock</div>
                <ul className="lp-restock">
                  {SAMPLE_PRODUCTS.slice(1).map((p) => (
                    <li key={p.sku}>
                      <div><strong>{p.name}</strong><span className="sku">{p.sku}</span></div>
                      <div className="lp-tags">
                        {p.sizes.filter(([, stock]) => stock <= 5).map(([size, stock]) => (
                          <span key={size} className={`size-tag ${stock <= 0 ? "sold-out" : ""}`}>{size} · {stock}</span>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="lp-section lp-faq" aria-labelledby="faq-title">
          <div className="lp-wrap lp-faq-grid">
            <h2 id="faq-title" className="lp-section-title">Questions</h2>
            <div>
              {FAQ.map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-section lp-cta">
          <div className="lp-wrap">
            <h2>Start tracking by size</h2>
            <div className="lp-actions">
              <Link to="/register" className="lp-btn lp-btn-primary lp-btn-lg">Create an account</Link>
              <Link to="/login" className="lp-link">Sign in</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-wrap">© {new Date().getFullYear()} Stocky</div>
      </footer>
    </div>
  );
}

export default Landing;
