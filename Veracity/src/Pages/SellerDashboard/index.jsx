import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHome, FiBox, FiTool, FiMenu, FiX, FiPlus, FiUploadCloud, FiTrendingUp, FiDollarSign, FiShoppingBag, FiActivity, FiCreditCard, FiImage, FiAlertCircle, FiFileText, FiUpload, FiBookOpen, FiVideo, FiLayers, FiCheckCircle, FiArrowLeft } from 'react-icons/fi';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { FiMessageSquare } from 'react-icons/fi';
import { useShop } from '../../context/ShopContext';
import PaymentsTab from './PaymentsTab';
import SellerPerformance from './SellerPerformance';
import DashboardHome from './DashboardHome';
import CustomerMessages from './CustomerMessages';

// SellerPerformance is now imported from ./SellerPerformance.jsx
// Quotes component has been removed and replaced with SellerPerformance

const ProductsTab = () => {
    const { fetchVendorProducts, createVendorProduct, uploadProductImages, deleteVendorProduct } = useShop();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const fileInputRef = useRef(null);
    
    // New Product Form State
    const [formData, setFormData] = useState({
        name: '', description: '', price: '', category: '', brand: '', stock: '10'
    });
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [uploadProgress, setUploadProgress] = useState('');

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        setLoading(true);
        try {
            const data = await fetchVendorProducts();
            setProducts(data);
        } catch(err) {
            console.error(err);
        }
        setLoading(false);
    }

    const handleChange = (e) => setFormData({...formData, [e.target.name]: e.target.value});

    const handleFileSelect = (e) => {
        const files = Array.from(e.target.files).slice(0, 5);
        setSelectedFiles(files);
        const previews = files.map(f => URL.createObjectURL(f));
        setImagePreviews(previews);
    };

    const removeImage = (idx) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== idx));
        setImagePreviews(prev => prev.filter((_, i) => i !== idx));
    };

    const handleDelete = async (productId) => {
        if (window.confirm("Are you sure you want to delete this product?")) {
            try {
                await deleteVendorProduct(productId);
                loadProducts();
            } catch (err) {
                alert("Failed to delete product");
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            let imageUrls = [];
            if (selectedFiles.length > 0) {
                setUploadProgress('Uploading images...');
                imageUrls = await uploadProductImages(selectedFiles);
                setUploadProgress('Images uploaded! Creating product...');
            }
            await createVendorProduct({
                ...formData,
                price: Number(formData.price),
                stock: Number(formData.stock),
                images: imageUrls.length > 0 ? imageUrls : ["/uploads/sample-product.jpg"]
            });
            alert('Product created successfully! It is pending approval.');
            setIsModalOpen(false);
            setFormData({name: '', description: '', price: '', category: '', brand: '', stock: '10'});
            setSelectedFiles([]); setImagePreviews([]); setUploadProgress('');
            loadProducts();
        } catch(err) {
            alert(err.response?.data?.message || 'Failed to create product');
        }
        setIsSubmitting(false);
    }

    return (
   <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative">
      <div className="flex items-center justify-between mb-6">
         <div>
            <h2 className="text-2xl font-black text-white">Product List</h2>
            <p className="text-sm text-gray-400 mt-1">Manage your active, draft, and pending products.</p>
         </div>
         <button onClick={() => setIsModalOpen(true)} className="bg-[var(--color-brand-orange)] hover:bg-orange-500 text-white font-bold py-2.5 px-6 rounded-xl shadow-lg transition-transform hover:scale-105 active:scale-95 flex items-center gap-2">
            <FiPlus /> Post a new product
         </button>
      </div>

      <div className="glass bg-[#151515] border border-white/10 rounded-2xl overflow-hidden w-full overflow-x-auto relative min-h-[400px]">
         {loading ? (
             <div className="absolute inset-0 flex items-center justify-center">
                 <div className="w-8 h-8 border-4 border-[var(--color-brand-orange)] border-t-transparent rounded-full animate-spin"></div>
             </div>
         ) : products.length > 0 ? (
             <table className="w-full text-left text-sm text-gray-300">
                <thead className="bg-white/5 border-b border-white/10 text-gray-400 uppercase">
                    <tr>
                        <th className="px-6 py-4">Product Name</th>
                        <th className="px-6 py-4">Price</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Stock</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {products.map(p => (
                        <tr key={p.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                            <td className="px-6 py-4 font-bold text-white flex items-center gap-3">
                                <img src={p.image} className="w-10 h-10 rounded-lg object-cover bg-black/50" alt="" />
                                {p.name}
                            </td>
                            <td className="px-6 py-4 font-bold text-[var(--color-brand-orange)]">₹{p.price}</td>
                            <td className="px-6 py-4">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${p.approvalStatus === 'approved' ? 'bg-green-500/20 text-green-400' : p.approvalStatus === 'rejected' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                                    {p.approvalStatus}
                                </span>
                            </td>
                            <td className="px-6 py-4">{p.stock}</td>
                            <td className="px-6 py-4 text-right flex gap-3 justify-end">
                                <button className="text-gray-400 hover:text-white transition-colors">Edit</button>
                                <button onClick={() => handleDelete(p.id)} className="text-red-400 hover:text-red-300 transition-colors">Remove</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
             </table>
         ) : (
            <div className="p-20 flex flex-col items-center justify-center text-center">
                <img src="https://cdni.iconscout.com/illustration/premium/thumb/folder-is-empty-4064360-3363921.png" alt="Empty" className="w-48 opacity-50 drop-shadow-2xl grayscale" />
                <p className="text-gray-400 mt-6 font-medium">No products match the selected criteria.</p>
            </div>
         )}
      </div>

      <AnimatePresence>
          {isModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                  <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                      className="glass-dark border border-white/10 rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                  >
                      <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                          <h2 className="text-2xl font-black text-white">List New Product</h2>
                          <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white"><FiX size={24} /></button>
                      </div>

                      <form onSubmit={handleSubmit} className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                              <div className="col-span-2">
                                  <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Product Name</label>
                                  <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[var(--color-brand-orange)] outline-none" />
                              </div>
                              <div className="col-span-2 md:col-span-1">
                                  <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Price (₹)</label>
                                  <input type="number" name="price" value={formData.price} onChange={handleChange} required min="0" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[var(--color-brand-orange)] outline-none" />
                              </div>
                              <div className="col-span-2 md:col-span-1">
                                  <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Category</label>
                                  <input type="text" name="category" value={formData.category} onChange={handleChange} required placeholder="e.g. Hostels, Electronics" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[var(--color-brand-orange)] outline-none" />
                              </div>
                              <div className="col-span-2 md:col-span-1">
                                  <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Brand / Make</label>
                                  <input type="text" name="brand" value={formData.brand} onChange={handleChange} required className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[var(--color-brand-orange)] outline-none" />
                              </div>
                              <div className="col-span-2 md:col-span-1">
                                  <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Initial Stock</label>
                                  <input type="number" name="stock" value={formData.stock} onChange={handleChange} required min="0" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[var(--color-brand-orange)] outline-none" />
                              </div>
                              <div className="col-span-2">
                                  <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Description</label>
                                  <textarea name="description" value={formData.description} onChange={handleChange} required rows={4} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-[var(--color-brand-orange)] outline-none"></textarea>
                              </div>
                              <div className="col-span-2">
                                 <label className="text-xs font-bold text-gray-400 uppercase mb-1 block">Product Images (up to 5)</label>
                                 <input type="file" ref={fileInputRef} onChange={handleFileSelect} multiple accept="image/jpeg,image/png,image/webp" className="hidden" />
                                 <div onClick={() => fileInputRef.current?.click()} className="w-full border-2 border-dashed border-white/20 hover:border-[var(--color-brand-orange)]/50 rounded-xl p-6 text-center bg-white/5 cursor-pointer transition-colors">
                                    {imagePreviews.length > 0 ? (
                                      <div className="flex flex-wrap gap-3 justify-center">
                                        {imagePreviews.map((src, idx) => (
                                          <div key={idx} className="relative group">
                                            <img src={src} alt="" className="w-20 h-20 object-cover rounded-lg border border-white/20" />
                                            <button type="button" onClick={(e) => { e.stopPropagation(); removeImage(idx); }} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity">×</button>
                                          </div>
                                        ))}
                                        {imagePreviews.length < 5 && <div className="w-20 h-20 border-2 border-dashed border-white/20 rounded-lg flex items-center justify-center text-gray-500 text-2xl">+</div>}
                                      </div>
                                    ) : (
                                      <>
                                        <FiUploadCloud className="mx-auto text-3xl text-gray-400 mb-2" />
                                        <p className="text-sm text-gray-300">Click to select product images</p>
                                        <p className="text-xs text-gray-500 mt-1">JPG, PNG, WEBP • Max 5 files</p>
                                      </>
                                    )}
                                 </div>
                                 {uploadProgress && <p className="text-xs text-[var(--color-brand-orange)] mt-2 font-bold">{uploadProgress}</p>}
                              </div>
                          </div>
                          <div className="pt-4 flex justify-end gap-3 border-t border-white/10 mt-6">
                              <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-3 rounded-xl font-bold text-white bg-white/5 hover:bg-white/10 transition-colors">Cancel</button>
                              <button type="submit" disabled={isSubmitting} className="px-6 py-3 rounded-xl font-bold text-white bg-[var(--color-brand-orange)] hover:bg-orange-500 disabled:opacity-50 transition-colors">
                                  {isSubmitting ? 'Publishing...' : 'Submit to Catalog'}
                              </button>
                          </div>
                      </form>
                  </motion.div>
              </div>
          )}
      </AnimatePresence>
   </motion.div>
    );
};

const ToolsTab = () => {
   const { fetchVendorProducts } = useShop();
   const [activePanel, setActivePanel] = useState(null);
   const [products, setProducts] = useState([]);
   const [toolLoading, setToolLoading] = useState(false);

   const openTool = async (tool) => {
     setActivePanel(tool);
     if (tool === 'image-bank' || tool === 'catalog' || tool === 'issues') {
       setToolLoading(true);
       try { const p = await fetchVendorProducts(); setProducts(p); } catch(e) { console.error(e); }
       setToolLoading(false);
     }
   };

   const tools = [
     { id: 'image-bank', t: 'Image Bank', d: 'View and manage all your product images in one place', b: 'Open Gallery', icon: <FiImage className="text-3xl" />, color: 'border-blue-500/30 hover:border-blue-500/60', iconBg: 'bg-blue-500/10 text-blue-400' },
     { id: 'issues', t: 'Issue Radar', d: 'Check product violations and listing issues', b: 'Scan Issues', icon: <FiAlertCircle className="text-3xl" />, color: 'border-red-500/30 hover:border-red-500/60', iconBg: 'bg-red-500/10 text-red-400' },
     { id: 'catalog', t: 'Product Catalog', d: 'View a summary catalog of all your products', b: 'View Catalog', icon: <FiBookOpen className="text-3xl" />, color: 'border-pink-500/30 hover:border-pink-500/60', iconBg: 'bg-pink-500/10 text-pink-400' },
     { id: 'bulk', t: 'Bulk Upload', d: 'Upload multiple product listings via CSV (Coming Soon)', b: 'Upload', icon: <FiUpload className="text-3xl" />, color: 'border-[var(--color-brand-orange)]/30 hover:border-[var(--color-brand-orange)]/60', iconBg: 'bg-[var(--color-brand-orange)]/10 text-[var(--color-brand-orange)]' },
     { id: 'video', t: 'Video Bank', d: 'Manage product videos and media (Coming Soon)', b: 'Open', icon: <FiVideo className="text-3xl" />, color: 'border-purple-500/30 hover:border-purple-500/60', iconBg: 'bg-purple-500/10 text-purple-400' },
     { id: 'groups', t: 'Product Groups', d: 'Organize products into groups for bulk management', b: 'Manage', icon: <FiLayers className="text-3xl" />, color: 'border-emerald-500/30 hover:border-emerald-500/60', iconBg: 'bg-emerald-500/10 text-emerald-400' },
   ];

   return (
   <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <h2 className="text-2xl font-black text-white">Seller Tools</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
         {tools.map((card) => (
            <div onClick={() => openTool(card.id)} key={card.id} className={`glass bg-white/5 border border-white/10 ${card.color} p-6 rounded-2xl flex items-center gap-5 min-h-[100px] transition-all group cursor-pointer hover:bg-white/10`}>
               <div className={`p-4 rounded-xl ${card.iconBg}`}>{card.icon}</div>
               <div className="flex-1">
                  <h3 className="text-base font-bold text-white mb-1 group-hover:text-[var(--color-brand-orange)] transition-colors">{card.t}</h3>
                  <p className="text-xs text-gray-400">{card.d}</p>
               </div>
            </div>
         ))}
      </div>

      {/* Tool Panels */}
      <AnimatePresence>
        {activePanel && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="glass bg-white/5 border border-white/10 rounded-3xl p-6">
            <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-4">
              <h3 className="text-lg font-black text-white">{tools.find(t => t.id === activePanel)?.t}</h3>
              <button onClick={() => setActivePanel(null)} className="text-gray-400 hover:text-white"><FiX size={20} /></button>
            </div>
            {toolLoading ? (
              <div className="py-10 flex justify-center"><div className="w-8 h-8 border-4 border-[var(--color-brand-orange)] border-t-transparent rounded-full animate-spin"></div></div>
            ) : activePanel === 'image-bank' ? (
              <div>
                {products.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {products.map(p => (
                      <div key={p.id} className="group relative rounded-xl overflow-hidden border border-white/10 hover:border-[var(--color-brand-orange)]/50 transition-colors">
                        <img src={p.image} alt={p.name} className="w-full h-28 object-cover" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                          <p className="text-xs text-white font-bold truncate">{p.name}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-gray-500 text-center py-6">No product images yet. Add products to see them here!</p>}
              </div>
            ) : activePanel === 'issues' ? (
              <div className="space-y-3">
                {products.filter(p => p.approvalStatus === 'rejected').length > 0 ? (
                  products.filter(p => p.approvalStatus === 'rejected').map(p => (
                    <div key={p.id} className="flex items-center gap-4 p-4 bg-red-500/5 border border-red-500/20 rounded-xl">
                      <FiAlertCircle className="text-red-400 text-xl flex-shrink-0" />
                      <div><p className="text-sm font-bold text-white">{p.name}</p><p className="text-xs text-red-300">This listing was rejected. Please review and update.</p></div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8"><FiCheckCircle className="text-4xl text-green-400 mx-auto mb-3" /><p className="text-green-400 font-bold">All Clear!</p><p className="text-gray-500 text-sm">No issues found with your listings.</p></div>
                )}
              </div>
            ) : activePanel === 'catalog' ? (
              <div className="overflow-x-auto">
                {products.length > 0 ? (
                  <table className="w-full text-sm text-gray-300">
                    <thead className="text-xs text-gray-400 uppercase bg-white/5"><tr><th className="px-4 py-3 text-left">Image</th><th className="px-4 py-3 text-left">Name</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Status</th></tr></thead>
                    <tbody>{products.map(p => (
                      <tr key={p.id} className="border-b border-white/5">
                        <td className="px-4 py-3"><img src={p.image} className="w-10 h-10 rounded-lg object-cover" alt="" /></td>
                        <td className="px-4 py-3 font-bold text-white">{p.name}</td>
                        <td className="px-4 py-3 text-center text-[var(--color-brand-orange)] font-bold">₹{p.price}</td>
                        <td className="px-4 py-3 text-center">{p.stock}</td>
                        <td className="px-4 py-3 text-center"><span className={`px-2 py-1 rounded-full text-xs font-bold ${p.approvalStatus === 'approved' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{p.approvalStatus}</span></td>
                      </tr>
                    ))}</tbody>
                  </table>
                ) : <p className="text-gray-500 text-center py-6">No products in catalog yet.</p>}
              </div>
            ) : (
              <div className="text-center py-10"><p className="text-gray-400">This tool is coming soon! Stay tuned for updates.</p></div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
   </motion.div>
   )
};


const SellerDashboard = () => {
  const [mobileNav, setMobileNav] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useShop();

  useEffect(() => {
     if (!user) {
         navigate('/seller/register');
     } else if (user.role !== 'vendor') {
         navigate('/seller/register');
     }
  }, [user, navigate]);

  const navLinks = [
    { name: 'Dashboard Home', icon: <FiHome />, path: '/seller/dashboard' },
    { name: 'Performance', icon: <FiTrendingUp />, path: '/seller/dashboard/performance' },
    { name: 'Products', icon: <FiBox />, path: '/seller/dashboard/products' },
    { name: 'Payments', icon: <FiCreditCard />, path: '/seller/dashboard/payments' },
    { name: 'Tools', icon: <FiTool />, path: '/seller/dashboard/tools' },
    { name: 'Messages', icon: <FiMessageSquare />, path: '/seller/dashboard/messages' },
  ];

  if (!user || user.role !== 'vendor') return null;

  return (
    <div className="min-h-screen bg-[var(--color-surface-darker)] flex flex-col md:flex-row mt-6 max-w-[1600px] mx-auto border-t border-white/5 shadow-2xl relative">
      
      {/* Mobile Header Toggle */}
      <div className="md:hidden p-4 border-b border-white/10 flex justify-between items-center glass sticky top-20 z-40">
        <h1 className="font-black text-xl text-white">Seller <span className="text-[var(--color-brand-orange)]">Center</span></h1>
        <button onClick={() => setMobileNav(!mobileNav)} className="text-white p-2 bg-white/10 rounded-lg">
           {mobileNav ? <FiX size={20} /> : <FiMenu size={20} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`fixed inset-0 pt-20 md:pt-0 z-30 md:relative glass-dark border-r border-white/10 w-full md:w-64 min-h-full transition-transform duration-300 ${mobileNav ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 hidden md:block">
           <h1 className="font-black text-2xl text-white tracking-tight">Seller <span className="text-[var(--color-brand-orange)]">Center</span></h1>
           <p className="text-xs font-bold text-gray-500 mt-2 uppercase tracking-wide truncate max-w-[150px]">{user.companyName || user.name}'s Store</p>
        </div>
        <nav className="flex flex-col gap-2 p-4">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path || (link.path === '/seller/dashboard' && location.pathname === '/seller/dashboard');
            return (
              <Link 
                key={link.name} 
                to={link.path}
                onClick={() => setMobileNav(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-sm ${
                  isActive 
                    ? 'bg-gradient-to-r from-[var(--color-brand-orange)] to-orange-500 text-white shadow-lg shadow-orange-500/20 translate-x-2' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5 hover:translate-x-1'
                }`}
              >
                <span className={`${isActive ? 'text-white' : 'text-gray-500'}`}>{link.icon}</span>
                {link.name}
              </Link>
            )
          })}
          <div className="mt-8 pt-4 border-t border-white/5">
            <button 
              onClick={() => navigate('/')}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-sm text-[var(--color-brand-orange)] hover:text-white hover:bg-orange-500/20 hover:-translate-x-1"
            >
              <FiArrowLeft />
              Exit to Main Store
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto">
        <AnimatePresence mode="wait">
           <Routes key={location.pathname}>
              <Route path="/" element={<DashboardHome />} />
              <Route path="performance" element={<SellerPerformance />} />
              <Route path="products" element={<ProductsTab />} />
              <Route path="payments" element={<PaymentsTab />} />
              <Route path="tools" element={<ToolsTab />} />
              <Route path="messages" element={<CustomerMessages />} />
           </Routes>
        </AnimatePresence>
      </main>

    </div>
  );
};

export default SellerDashboard;
