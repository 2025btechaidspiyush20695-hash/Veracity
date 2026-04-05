import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './layouts/AdminLayout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Users from './pages/Users.jsx';
import Products from './pages/Products.jsx';
import Orders from './pages/Orders.jsx';

// Component protecting all routing bounds via JSON Web Token existence validation
const ProtectedRoute = ({ children }) => {
  const adminInfo = localStorage.getItem('adminInfo');
  
  if (!adminInfo) return <Navigate to="/login" replace />;
  
  try {
    const { role } = JSON.parse(adminInfo);
    // Explicit security check. Only pure Admins bypass the guard.
    if (role !== 'admin') {
       return <Navigate to="/login" replace />;
    }
  } catch(e) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Unprotected Login */}
        <Route path="/login" element={<Login />} />
        
        {/* Secure Admin Wrapper Scope */}
        <Route path="/" element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />
          <Route path="users" element={<Users />} />
          <Route path="products" element={<Products />} />
          <Route path="orders" element={<Orders />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
