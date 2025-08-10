import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <div className="container">
      <div className="hero">
        <div className="brand">
          <span>BCG</span>
          <span className="x"> X</span>
        </div>
        <h1 className="title">Price Optimization Tool</h1>
        <p className="subtitle">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
      </div>

      <div className="grid-cards">
        <Link to="/products" className="card">
          <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M21 16v-5l-9-5-9 5v5l9 5 9-5z"/>
            <path d="M3.3 11.7L12 17l8.7-5.3"/>
            <path d="M12 22v-5"/>
          </svg>
          <h2>Create and Manage Product</h2>
          <p>CRUD the catalog, and use advanced search and category filters to find products quickly.</p>
          <span className="arrow">→</span>
        </Link>

        <Link to="/pricing" className="card">
          <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="11" cy="11" r="7"/>
            <path d="M21 21l-4.3-4.3"/>
            <path d="M8 13c1.2-2.4 3.5-4 6-4"/>
          </svg>
          <h2>Pricing Optimization</h2>
          <p>Review optimized prices and visualize demand forecasts along a price trajectory.</p>
          <span className="arrow">→</span>
        </Link>
      </div>
    </div>
  )
}
