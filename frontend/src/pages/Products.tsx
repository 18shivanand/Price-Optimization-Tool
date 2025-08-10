import { useEffect, useMemo, useState } from 'react'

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

export default function Products() {
  const [items, setItems] = useState<Product[]>([])
  const [filters, setFilters] = useState({ name: '', category: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [showDemandForecast, setShowDemandForecast] = useState(false)
  const [selectedProducts, setSelectedProducts] = useState<Set<number>>(new Set())
  const [editProd, setEditProd] = useState<Partial<Product> & { id?: number }>({})
  const [newProd, setNewProd] = useState<Partial<Product>>({
    product_id: '', name: '', category: '', description: '', cost_price: 0, selling_price: 0, stock_available: 0, units_sold: 0
  })
  const [withForecast, setWithForecast] = useState(false)

  // Roles
  const roles = useMemo(() => JSON.parse(localStorage.getItem('roles') || '[]') as string[], [])
  const isAdmin = roles.includes('admin')
  const isSupplier = roles.includes('supplier')
  const isBuyerOnly = roles.includes('buyer') && !isAdmin && !isSupplier

  // Selected products data
  const selectedProductsData = useMemo(
    () => items.filter(item => selectedProducts.has(item.id)),
    [items, selectedProducts]
  )

  // Categories
  const categories = useMemo(
    () => Array.from(new Set(items.map(i => i.category).filter(Boolean))) as string[],
    [items]
  )

  // Filtered items
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      const nameMatch = !filters.name || item.name.toLowerCase().includes(filters.name.toLowerCase())
      const categoryMatch = !filters.category || item.category === filters.category
      return nameMatch && categoryMatch
    })
  }, [items, filters])

  // All selected
  const allSelected = filteredItems.length > 0 && selectedProducts.size === filteredItems.length

  // Demand forecast calculation
  const calculateDemandForecast = (basePrice: number, baseDemand: number, currentPrice: number) => {
    const priceElasticity = -1.2
    const priceChange = (currentPrice - basePrice) / basePrice
    const demandChange = priceElasticity * priceChange
    const newDemand = baseDemand * (1 + demandChange)
    return Math.max(0, Math.round(newDemand))
  }

  // Chart data
  const chartData = useMemo(() => {
    if (selectedProductsData.length === 0) return { demand: [], prices: [], labels: [] }
    const demand: number[] = []
    const prices: number[] = []
    const labels: string[] = []
    selectedProductsData.forEach(product => {
      const basePrice = product.cost_price
      const baseDemand = product.units_sold
      for (let i = 0; i < 4; i++) {
        const priceVariation = (i - 1.5) * 0.3
        const price = basePrice * (1 + priceVariation)
        demand.push(calculateDemandForecast(basePrice, baseDemand, price))
        prices.push(price)
        labels.push(`${product.name} ${i + 1}`)
      }
    })
    return { demand, prices, labels }
  }, [selectedProductsData])

  // Load products
  const load = async () => {
    setLoading(true)
    setError('')
    const qs = new URLSearchParams()
    if (filters.name) qs.set('name', filters.name)
    if (filters.category) qs.set('category', filters.category)
    try {
      const res = await fetch(`/api/products?${qs.toString()}`)
      const data = await res.json()
      setItems(data.items || [])
    } catch {
      setError('Failed to load products')
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  // Handlers
  const handleProductSelection = (productId: number, checked: boolean) => {
    setSelectedProducts(prev => {
      const newSet = new Set(prev)
      checked ? newSet.add(productId) : newSet.delete(productId)
      return newSet
    })
  }

  const handleSelectAll = (checked: boolean) => {
    setSelectedProducts(checked ? new Set(filteredItems.map(item => item.id)) : new Set())
  }

  const onCreate = async () => {
    setError('')
    const body = {
      name: newProd.name || `New Product ${items.length + 1}`,
      category: newProd.category || 'General',
      description: newProd.description || '',
      cost_price: Number(newProd.cost_price) || 0,
      selling_price: Number(newProd.selling_price) || 0,
      stock_available: Number(newProd.stock_available) || 0,
      units_sold: Number(newProd.units_sold) || 0
    }
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
      body: JSON.stringify(body)
    })
    if (res.ok) {
      setShowAdd(false)
      setNewProd({})
      await load()
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.message || 'Create failed (requires auth)')
    }
  }

  const onDelete = async (id: number) => {
    setError('')
    const res = await fetch(`/api/products/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` } })
    if (res.ok) {
      setItems(prev => prev.filter(p => p.id !== id))
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.message || 'Delete failed (requires auth)')
    }
  }

  const onEditClick = (p: Product) => {
    setEditProd({ ...p })
    setShowEdit(true)
  }

  const onUpdate = async () => {
    if (!editProd.id) return
    setError('')
    const body: Partial<Product> = {
      product_id: editProd.product_id,
      name: editProd.name,
      category: editProd.category,
      description: editProd.description,
      cost_price: Number(editProd.cost_price) || 0,
      selling_price: Number(editProd.selling_price) || 0,
      stock_available: Number(editProd.stock_available) || 0,
      units_sold: Number(editProd.units_sold) || 0,
      customer_rating: editProd.customer_rating,
      demand_forecast: editProd.demand_forecast,
      optimized_price: editProd.optimized_price,
    }
    const res = await fetch(`/api/products/${editProd.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
      body: JSON.stringify(body)
    })
    if (res.ok) {
      setShowEdit(false)
      await load()
    } else {
      const data = await res.json().catch(() => ({}))
      setError(data.message || 'Update failed (requires auth)')
    }
  }

  // Loading/Error states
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
          <button className="btn btn-retry" onClick={load}>Retry</button>
        </div>
      </div>
    )
  }

  return (
    <div className="pricing-page">
      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="filter-left">
          <button className="btn btn-back" onClick={() => window.location.href = '/'}>← Back</button>
          <h2 className="page-title">Create and Manage Product</h2>
        </div>
        <div className="filter-center">
          <div className="toggle-switch">
            <label className="switch">
              <input type="checkbox" checked={withForecast} onChange={e => setWithForecast(e.target.checked)} />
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
              value={filters.name}
              onChange={e => setFilters(f => ({ ...f, name: e.target.value }))}
              className="search-input"
            />
            <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <div className="category-filter">
            <label>Category:</label>
            <select 
              value={filters.category} 
              onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
              className="category-select"
            >
              <option value="">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <button className="btn btn-filter" onClick={load}>Filter</button>
          {(isAdmin || isSupplier) && (
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>
              Add New Products
            </button>
          )}
          <button className="btn btn-primary" disabled={selectedProducts.size === 0} onClick={() => setShowDemandForecast(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3h18v4H3zM7 7v14m10-14v14"/></svg>
            Demand Forecast
          </button>
        </div>
      </div>
      
      <div className="table-wrapper">
        {filteredItems.length === 0 ? (
          <div className="no-data">
            <p>No products found matching your criteria.</p>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>
                  <input 
                    type="checkbox" 
                    checked={allSelected}
                    onChange={e => handleSelectAll(e.target.checked)}
                  />
                </th>
                <th>Product Name</th>
                <th>Product Category</th>
                <th>Description</th>
                <th>Cost Price</th>
                <th>Selling Price</th>
                <th>Available Stock</th>
                <th>Units Sold</th>
                {!isBuyerOnly && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {filteredItems.map(p => (
                <tr key={p.id}>
                  <td>
                    <input 
                      type="checkbox" 
                      checked={selectedProducts.has(p.id)}
                      onChange={e => handleProductSelection(p.id, e.target.checked)}
                    />
                  </td>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td className="description-cell">{p.description || 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt labore.'}</td>
                  <td className="price-cell">$ {p.cost_price.toFixed(1)}</td>
                  <td className="price-cell">$ {p.selling_price.toFixed(1)}</td>
                  <td className="price-cell">{p.stock_available.toLocaleString()}</td>
                  <td className="price-cell">{p.units_sold.toLocaleString()}</td>
                  {!isBuyerOnly && (
                    <td>
                      <div className="row-actions">
                        <button className="icon-btn" title="View">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/>
                          </svg>
                        </button>
                        <button className="icon-btn" title="Edit" onClick={() => onEditClick(p)}>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>
                          </svg>
                        </button>
                        {isAdmin ? (
                          <button className="icon-btn" title="Delete" onClick={() => onDelete(p.id)}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                              <path d="M10 11v6M14 11v6"/><path d="M9 6V4a2 2 0 0 1 2-2v2"/>
                            </svg>
                          </button>
                        ) : (
                          <button className="icon-btn" title="Delete (admin only)" disabled style={{ opacity: 0.4, cursor: 'not-allowed' }}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                              <path d="M10 11v6M14 11v6"/><path d="M9 6V4a2 2 0 0 1 2-2v2"/>
                            </svg>
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="action-bar">
        <button className="btn btn-cancel">Cancel</button>
        <button className="btn btn-save">Save</button>
      </div>

      {/* Add Modal */}
      {!isBuyerOnly && showAdd && (
        <div className="modal-backdrop" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <header>
              <h3>Add New Products</h3>
              <button className="icon-btn" onClick={() => setShowAdd(false)}>✕</button>
            </header>
            <div className="grid cols-2">
              {[
                { label: 'Product Name', key: 'name', type: 'text' },
                { label: 'Product Category', key: 'category', type: 'text' },
                { label: 'Cost Price', key: 'cost_price', type: 'number' },
                { label: 'Selling Price', key: 'selling_price', type: 'number' },
                { label: 'Available Stock', key: 'stock_available', type: 'number' },
                { label: 'Units Sold', key: 'units_sold', type: 'number' }
              ].map(field => (
                <div className="field" key={field.key}>
                  <label className="label">{field.label}</label>
                  <input
                    className="input"
                    type={field.type}
                    placeholder={field.label}
                    value={newProd[field.key as keyof Product] as string | number || ''}
                    onChange={e => setNewProd(v => ({ ...v, [field.key]: field.type === 'number' ? Number(e.target.value) || 0 : e.target.value }))}
                  />
                </div>
              ))}
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label className="label">Description</label>
                <textarea className="input" placeholder="Enter Description" value={newProd.description || ''} onChange={e => setNewProd(v => ({ ...v, description: e.target.value }))} />
              </div>
            </div>
            <div className="footer-bar">
              <button className="btn btn-outline" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={onCreate}>Add</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEdit && (
        <div className="modal-backdrop" onClick={() => setShowEdit(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <header>
              <h3>Edit Product</h3>
              <button className="icon-btn" onClick={() => setShowEdit(false)}>✕</button>
            </header>
            <div className="grid cols-2">
              {[
                { label: 'Name', key: 'name', type: 'text' },
                { label: 'Category', key: 'category', type: 'text' },
                { label: 'Cost Price', key: 'cost_price', type: 'number' },
                { label: 'Selling Price', key: 'selling_price', type: 'number' },
                { label: 'Available Stock', key: 'stock_available', type: 'number' },
                { label: 'Units Sold', key: 'units_sold', type: 'number' }
              ].map(field => (
                <div className="field" key={field.key}>
                  <label className="label">{field.label}</label>
                  <input
                    className="input"
                    type={field.type}
                    value={editProd[field.key as keyof Product] as string | number || ''}
                    onChange={e => setEditProd(v => ({ ...v, [field.key]: field.type === 'number' ? Number(e.target.value) : e.target.value }))}
                  />
                </div>
              ))}
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label className="label">Description</label>
                <textarea className="input" style={{ height: 90 }} value={editProd.description || ''} onChange={e => setEditProd(v => ({ ...v, description: e.target.value }))} />
              </div>
            </div>
            <div className="footer-bar">
              <button className="btn btn-ghost" onClick={() => setShowEdit(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={onUpdate}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* Demand Forecast Modal */}
      {showDemandForecast && (
        <div className="modal-backdrop" onClick={() => setShowDemandForecast(false)}>
          <div className="modal demand-forecast-modal" onClick={e => e.stopPropagation()}>
            <header>
              <h3>Demand Forecast</h3>
              <button className="icon-btn" onClick={() => setShowDemandForecast(false)}>✕</button>
            </header>
            <div className="chart-section">
              <div className="chart-container">
                <div className="chart-legend">
                  <div className="legend-item">
                    <div className="legend-dot product-demand"></div>
                    <span>Product Demand</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-dot selling-price"></div>
                    <span>Selling Price</span>
                  </div>
                </div>
                <div className="chart-placeholder">
                  <div className="chart-title">Demand vs Price Chart</div>
                  <div className="chart-content">
                    <div className="y-axis">
                      {[2024, 2023, 2022, 2021, 2020].map(year => (
                        <div className="y-label" key={year}>{year}</div>
                      ))}
                    </div>
                    <div className="chart-area">
                      <div className="grid-lines">
                        {[...Array(5)].map((_, i) => <div className="grid-line" key={i}></div>)}
                      </div>
                      <div className="chart-lines">
                        {chartData.demand.length > 0 && (
                          <>
                            <div 
                              className="line product-demand-line" 
                              style={{
                                clipPath: `polygon(0 20%, 25% 60%, 50% 40%, 75% 80%, 100% 30%)`
                              }}
                            ></div>
                            <div 
                              className="line selling-price-line" 
                              style={{
                                clipPath: `polygon(0 60%, 25% 40%, 50% 70%, 75% 30%, 100% 50%)`
                              }}
                            ></div>
                          </>
                        )}
                      </div>
                      <div className="x-axis">
                        {[1,2,3,4].map(i => (
                          <div className="x-label" key={i}>Product {i}</div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="table-section">
              <table className="forecast-table">
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th>Product Category</th>
                    <th>Cost Price</th>
                    <th>Selling Price</th>
                    <th>Available Stock</th>
                    <th>Units Sold</th>
                    <th>Calculated Demand Forecast</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedProductsData.map(product => (
                    <tr key={product.id}>
                      <td>{product.name}</td>
                      <td>{product.category}</td>
                      <td>${product.cost_price}</td>
                      <td>${product.selling_price}</td>
                      <td>{product.stock_available.toLocaleString()}</td>
                      <td>{product.units_sold.toLocaleString()}</td>
                      <td className="demand-forecast-cell">{product.demand_forecast?.toLocaleString() || 'N/A'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
