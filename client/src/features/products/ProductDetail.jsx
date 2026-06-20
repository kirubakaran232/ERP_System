import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import { FiArrowLeft, FiEdit2, FiPackage, FiActivity, FiShoppingCart, FiTool } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
    } catch (error) {
      toast.error('Failed to load product');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!product) return null;

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fadeIn">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/products')} className="p-2 text-[var(--text-muted)] hover:text-white bg-[var(--bg-card)] rounded-lg transition-colors">
            <FiArrowLeft />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-white tracking-tight">{product.name}</h2>
              <StatusBadge status={product.isActive ? 'Active' : 'Inactive'} />
            </div>
            <p className="text-[var(--text-muted)] text-sm">{product.sku}</p>
          </div>
        </div>
        <Button onClick={() => navigate(`/products/${id}/edit`)} icon={<FiEdit2 />}>
          Edit Product
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Info */}
        <div className="md:col-span-2 space-y-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4 border-b border-[var(--border-color)] pb-2 flex items-center gap-2">
              <FiPackage className="text-[var(--accent-primary)]" /> Overview
            </h3>
            <div className="grid grid-cols-2 gap-y-4 gap-x-6">
              <div>
                <p className="text-sm text-[var(--text-muted)]">Category</p>
                <p className="font-medium text-white">{product.category}</p>
              </div>
              <div>
                <p className="text-sm text-[var(--text-muted)]">Description</p>
                <p className="font-medium text-white text-sm">{product.description || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-[var(--text-muted)]">Sales Price</p>
                <p className="font-medium text-emerald-400">${product.salesPrice?.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-sm text-[var(--text-muted)]">Cost Price</p>
                <p className="font-medium text-[var(--text-secondary)]">${product.costPrice?.toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4 border-b border-[var(--border-color)] pb-2 flex items-center gap-2">
              <FiActivity className="text-[var(--accent-secondary)]" /> Procurement Settings
            </h3>
            <div className="grid grid-cols-2 gap-y-4 gap-x-6">
              <div>
                <p className="text-sm text-[var(--text-muted)]">Strategy</p>
                <p className="font-medium text-white">{product.procurementStrategy === 'MTS' ? 'Make To Stock (MTS)' : 'Make To Order (MTO)'}</p>
              </div>
              <div>
                <p className="text-sm text-[var(--text-muted)]">Type</p>
                <p className="font-medium text-white capitalize flex items-center gap-2">
                  {product.procurementType === 'manufacturing' ? <FiTool className="text-[var(--text-muted)]"/> : <FiShoppingCart className="text-[var(--text-muted)]"/>}
                  {product.procurementType}
                </p>
              </div>
              <div>
                <p className="text-sm text-[var(--text-muted)]">Auto-Procurement</p>
                <StatusBadge status={product.procureOnDemand ? 'Enabled' : 'Disabled'} />
              </div>
              {product.procurementType === 'purchase' && (
                <div>
                  <p className="text-sm text-[var(--text-muted)]">Default Vendor</p>
                  <p className="font-medium text-[var(--accent-primary-light)]">{product.defaultVendor?.name || 'None Set'}</p>
                </div>
              )}
              {product.procurementType === 'manufacturing' && (
                <div>
                  <p className="text-sm text-[var(--text-muted)]">Default BoM</p>
                  <p className="font-medium text-[var(--accent-primary-light)]">{product.defaultBom?.name || 'None Set'}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Cards */}
        <div className="space-y-6">
          <div className="glass-card p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--accent-primary)] opacity-10 rounded-full -mr-16 -mt-16 blur-xl"></div>
            
            <h3 className="text-lg font-semibold text-white mb-6">Current Stock</h3>
            
            <div className="space-y-6 relative z-10">
              <div className="text-center">
                <div className={`text-5xl font-bold mb-2 ${product.onHandQty <= product.reorderLevel ? 'text-[var(--status-danger)] drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'text-white'}`}>
                  {product.onHandQty}
                </div>
                <p className="text-sm text-[var(--text-muted)] uppercase tracking-wider font-medium">On Hand</p>
              </div>
              
              <div className="border-t border-[var(--border-color)] pt-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text-secondary)]">Reserved (Orders)</span>
                  <span className="font-semibold text-amber-400">{product.reservedQty}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text-secondary)]">Free to Use</span>
                  <span className="font-semibold text-emerald-400">{product.onHandQty - product.reservedQty}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-6">
            <h3 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-4">Stock Rules</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[var(--text-muted)] text-sm">Reorder Level</span>
                <span className="text-white font-medium">{product.reorderLevel}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[var(--text-muted)] text-sm">Reorder Quantity</span>
                <span className="text-white font-medium">{product.reorderQty}</span>
              </div>
            </div>
            {product.onHandQty <= product.reorderLevel && (
              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <p className="text-xs text-red-400 font-medium">⚠️ Stock is below reorder level. Restocking recommended.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
