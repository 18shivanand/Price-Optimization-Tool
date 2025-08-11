import { useEffect, useState } from 'react'

interface Product {
  id: number
  product_id: string
  name: string
  category?: string
  description?: string
  cost_price: number
  selling_price: number
  stock_available: number
  units_sold: number
  customer_rating?: number
  demand_forecast?: number
  optimized_price?: number
}

export default function Pricing() {
  const [items, setItems] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [withDemandForecast, setWithDemandForecast] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [error, setError] = useState('')

  // Load products from backend
  const loadProducts = async () => {
    try {
      setLoading(true)
      setError('')
      
      console.log('Fetching products from API...')
      const response = await fetch('/api/products', {
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch products: ${response.status}`)
      }

      const data = await response.json()
      console.log('API Response:', data)
      console.log('Products received:', data.items || [])
      setItems(data.items || []) // Changed from data.products to data.items to match backend
    } catch (err) {
      console.error('Error loading products:', err)
      setError(err instanceof Error ? err.message : 'Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  // Calculate optimized price based on demand forecasting
  const calculateOptimizedPrice = (product: Product) => {
    // Simple optimization algorithm based on cost, demand, and current performance
    const baseCost = product.cost_price
    const currentDemand = product.demand_forecast || product.units_sold
    const currentPrice = product.selling_price
    
    // Calculate price elasticity factor
    const elasticityFactor = 0.8 // Conservative pricing strategy
    
    // Optimize based on cost + demand factor
    let optimizedPrice = baseCost * (1 + elasticityFactor)
    
    // Ensure optimized price is not higher than current selling price
    if (optimizedPrice > currentPrice) {
      optimizedPrice = currentPrice * 0.9 // 10% reduction
    }
    
    // Ensure optimized price is not below cost
    if (optimizedPrice < baseCost) {
      optimizedPrice = baseCost * 1.05 // 5% above cost
    }
    
    return Math.round(optimizedPrice * 100) / 100 // Round to 2 decimal places
  }

  // Add optimized prices to products
  const productsWithOptimizedPrices = items.map(product => ({
    ...product,
    optimized_price: calculateOptimizedPrice(product)
  }))

  // Filter products based on search and category
  const filteredItems = productsWithOptimizedPrices.filter(item => {
    // If no search term and category is 'All', show all products
    if (!searchTerm && selectedCategory === 'All') {
      return true
    }
    
    const nameMatch = !searchTerm || item.name.toLowerCase().includes(searchTerm.toLowerCase())
    const categoryMatch = selectedCategory === 'All' || item.category === selectedCategory
    
    console.log(`Filtering item: ${item.name}`, {
      nameMatch,
      categoryMatch,
      searchTerm,
      selectedCategory,
      itemCategory: item.category
    })
    
    return nameMatch && categoryMatch
  })

  console.log('Filtering debug:', {
    totalItems: items.length,
    searchTerm,
    selectedCategory,
    filteredCount: filteredItems.length,
    items: items.map(item => ({ name: item.name, category: item.category }))
  })

  // Load products on component mount
  useEffect(() => {
    console.log('Pricing component mounted, loading products...')
    loadProducts()
  }, [])

  // Debug effect to see when items change
  useEffect(() => {
    console.log('Items state changed:', {
      itemsCount: items.length,
      items: items.map(item => ({ id: item.id, name: item.name, category: item.category }))
    })
  }, [items])

  // Debug effect to see when filtered items change
  useEffect(() => {
    console.log('Filtered items changed:', {
      filteredCount: filteredItems.length,
      filteredItems: filteredItems.map(item => ({ id: item.id, name: item.name, category: item.category }))
    })
  }, [filteredItems])

  // Get unique categories for filter dropdown
  const categories = ['All', ...Array.from(new Set(items.map(item => item.category).filter(Boolean)))]

  if (loading) {
    return (
      <div className="pricing-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading products...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="pricing-page">
        <div className="error-container">
          <p className="error-message">Error: {error}</p>
          <button className="btn btn-retry" onClick={loadProducts}>Retry</button>
        </div>
      </div>
    )
  }

  return (
    <div className="pricing-page">
      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="filter-left">
          <button className="btn btn-back" onClick={() => window.location.href = '/'}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M15 10H5" stroke="#58e0e0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M10 15L5 10L10 5" stroke="#58e0e0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span style={{ marginLeft: 6 }}>Back</span>
          </button>
          <h2 className="page-title">Pricing Optimization</h2>
        </div>
        <div className="filter-center">
          <div className="toggle-switch">
            <label className="switch">
              <input 
                type="checkbox" 
                checked={withDemandForecast}
                onChange={(e) => setWithDemandForecast(e.target.checked)}
              />
              <span className="slider"></span>
            </label>
            <span className="toggle-label">With Demand Forecast</span>
          </div>
        </div>
        <div className="filter-right">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <svg className="search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="9" cy="9" r="7" stroke="#58e0e0" strokeWidth="2"/>
              <line x1="15" y1="15" x2="19" y2="19" stroke="#58e0e0" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="category-filter">
            <label>Category:</label>
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="category-select"
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <button className="btn btn-filter">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2 4H16" stroke="#58e0e0" strokeWidth="2" strokeLinecap="round"/>
              <path d="M5 9H13" stroke="#58e0e0" strokeWidth="2" strokeLinecap="round"/>
              <path d="M8 14H10" stroke="#58e0e0" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <span style={{ marginLeft: 4 }}>Filter</span>
          </button>
        </div>
      </div>

      {/* Main Table */}
      <div className="table-wrapper">
        {filteredItems.length === 0 ? (
          <div className="no-data">
            <p>No products found matching your criteria.</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>Product Category</th>
                <th>Description</th>
                <th>Cost Price</th>
                <th>Selling Price</th>
                <th>Optimized Price</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.category}</td>
                  <td className="description-cell">{item.description}</td>
                  <td className="price-cell">$ {item.cost_price.toFixed(1)}</td>
                  <td className="price-cell">$ {item.selling_price.toFixed(1)}</td>
                  <td className="optimized-price-cell">
                    <span className="old-price">$ {item.cost_price.toFixed(1)}</span>
                    <span className="new-price">$ {item.optimized_price?.toFixed(2)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="action-bar">
        <button className="btn btn-cancel">Cancel</button>
        <button className="btn btn-save">Save</button>
      </div>
    </div>
  )
}
