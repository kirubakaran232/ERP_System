import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import Login from './features/auth/Login';
import Register from './features/auth/Register';
import ProtectedRoute from './features/auth/ProtectedRoute';
import MainLayout from './components/Layout/MainLayout';

import Dashboard from './features/dashboard/Dashboard';
import ProductList from './features/products/ProductList';
import ProductForm from './features/products/ProductForm';
import ProductDetail from './features/products/ProductDetail';
import SalesOrderList from './features/sales/SalesOrderList';
import SalesOrderForm from './features/sales/SalesOrderForm';
import SalesOrderDetail from './features/sales/SalesOrderDetail';
import PurchaseOrderList from './features/purchase/PurchaseOrderList';
import PurchaseOrderForm from './features/purchase/PurchaseOrderForm';
import PurchaseOrderDetail from './features/purchase/PurchaseOrderDetail';
import BomList from './features/bom/BomList';
import BomForm from './features/bom/BomForm';
import BomDetail from './features/bom/BomDetail';
import ManufacturingOrderList from './features/manufacturing/ManufacturingOrderList';
import ManufacturingOrderForm from './features/manufacturing/ManufacturingOrderForm';
import ManufacturingOrderDetail from './features/manufacturing/ManufacturingOrderDetail';
import StockOverview from './features/inventory/StockOverview';
import StockLedger from './features/inventory/StockLedger';
import AuditLogList from './features/audit/AuditLogList';

const App = () => {
  return (
    <>
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
            backdropFilter: 'blur(12px)',
          },
          success: { iconTheme: { primary: 'var(--status-success)', secondary: 'white' } },
          error: { iconTheme: { primary: 'var(--status-danger)', secondary: 'white' } },
        }} 
      />
      
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            
            <Route path="/products" element={<ProtectedRoute allowedRoles={['admin', 'inventory', 'owner']} />}>
              <Route index element={<ProductList />} />
              <Route path="new" element={<ProductForm />} />
              <Route path=":id" element={<ProductDetail />} />
              <Route path=":id/edit" element={<ProductForm />} />
            </Route>

            <Route path="/sales" element={<ProtectedRoute allowedRoles={['admin', 'sales', 'owner']} />}>
              <Route index element={<SalesOrderList />} />
              <Route path="new" element={<SalesOrderForm />} />
              <Route path=":id" element={<SalesOrderDetail />} />
            </Route>

            <Route path="/purchase" element={<ProtectedRoute allowedRoles={['admin', 'purchase', 'owner']} />}>
              <Route index element={<PurchaseOrderList />} />
              <Route path="new" element={<PurchaseOrderForm />} />
              <Route path=":id" element={<PurchaseOrderDetail />} />
            </Route>

            <Route path="/bom" element={<ProtectedRoute allowedRoles={['admin', 'manufacturing', 'owner']} />}>
              <Route index element={<BomList />} />
              <Route path="new" element={<BomForm />} />
              <Route path=":id" element={<BomDetail />} />
              <Route path=":id/edit" element={<BomForm />} />
            </Route>

            <Route path="/manufacturing" element={<ProtectedRoute allowedRoles={['admin', 'manufacturing', 'owner']} />}>
              <Route index element={<ManufacturingOrderList />} />
              <Route path="new" element={<ManufacturingOrderForm />} />
              <Route path=":id" element={<ManufacturingOrderDetail />} />
            </Route>

            <Route path="/inventory" element={<ProtectedRoute allowedRoles={['admin', 'inventory', 'owner']} />}>
              <Route index element={<StockOverview />} />
              <Route path="ledger" element={<StockLedger />} />
            </Route>

            <Route path="/audit" element={<ProtectedRoute allowedRoles={['admin', 'owner']} />}>
              <Route index element={<AuditLogList />} />
            </Route>
            
          </Route>
        </Route>
        
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
};

export default App;
