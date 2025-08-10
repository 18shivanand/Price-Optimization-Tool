import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import App from './App'
import Home from './pages/Home'
import Products from './pages/Products'
import Pricing from './pages/Pricing'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Admin from './pages/admin/Admin'
import { RequireAuth, RequireRole } from './components/AuthGuards'
import './styles.css'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <RequireAuth><Home /></RequireAuth> },
      { path: 'products', element: <RequireAuth><Products /></RequireAuth> },
      { path: 'pricing', element: <RequireAuth><Pricing /></RequireAuth> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      { path: 'admin', element: <RequireRole roles={["admin"]}><Admin /></RequireRole> },
    ]
  }
])

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
)
