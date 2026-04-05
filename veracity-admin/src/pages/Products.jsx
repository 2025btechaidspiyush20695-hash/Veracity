import React, { useEffect, useState } from 'react';
import api from '../utils/api.js';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // Create Form State
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    tags: '', // NEW: To allow arbitrary student essential tagging
    stock: '',
    category: '', 
    brand: '',
    images: []
  });

  const fetchProducts = async () => {
    try {
      const { data } = await api.get('/products');
      // Graceful fallback depending on backend pagination wrapper
      setProducts(data.products || data || []); 
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  // Securely intercept File inputs and stream to Cloudinary Backend Middleware
  const handleImageUpload = async (e) => {
    const files = e.target.files;
    if(files.length === 0) return;

    const data = new FormData();
    for(let i=0; i<files.length; i++){
      data.append('images', files[i]);
    }

    setUploading(true);
    try {
      // Direct integration to our Cloudinary Storage route
      const response = await api.post('/upload', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData(prev => ({ 
        ...prev, 
        images: [...prev.images, ...response.data.imageUrls] 
      }));
      alert('Images successfully uploaded to media storage!');
    } catch(err) {
      alert('Image upload failed. Ensure server permissions allow writing to the uploads directory.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      if (payload.tags) {
        payload.description = `${payload.description}\n\nTags: ${payload.tags}`;
      }
      await api.post('/products', payload);
      alert('Product published to live catalog successfully!');
      setIsModalOpen(false);
      // Clean form
      setFormData({ name:'', price:'', description:'', tags:'', stock:'', category:'', brand:'', images:[] });
      fetchProducts(); // Refresh Table
    } catch(err) {
      alert('Failed to publish product: ' + (err.response?.data?.message || err.message));
    }
  };

  const deleteProduct = async (id) => {
    if(!window.confirm('Delete this product permanently from the database?')) return;
    try {
      await api.delete(`/products/${id}`);
      fetchProducts();
    } catch(e) { alert('Error deleting product'); }
  };

  const updateProductStatus = async (id, newStatus) => {
    try {
      await api.put(`/products/${id}`, { approvalStatus: newStatus });
      fetchProducts();
    } catch(e) { alert('Error updating status'); }
  };

  if(loading) return <div className="animate-pulse p-6 font-medium text-gray-500">Loading Vendor Catalog...</div>;

  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-900">Product Catalog Management</h2>
        <button onClick={() => setIsModalOpen(true)} className="px-5 py-2.5 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 shadow-md transition-all active:scale-95">
          + Add New Product
        </button>
      </div>
      
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr className="text-xs uppercase tracking-wider text-gray-500 font-semibold">
              <th className="py-4 px-6">Image</th>
              <th className="py-4 px-6">Name</th>
              <th className="py-4 px-6">Price</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6">Stock</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map(p => (
              <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                <td className="py-4 px-6">
                  {p.images && p.images.length > 0 ? (
                    <img src={p.images[0].startsWith('/uploads') ? `http://localhost:5000${p.images[0]}` : p.images[0]} alt="product" className="w-14 h-14 object-cover rounded-md border border-gray-200 shadow-sm" />
                  ) : (
                    <div className="w-14 h-14 bg-gray-100 rounded-md border border-gray-200 flex items-center justify-center text-xs text-gray-400">No Img</div>
                  )}
                </td>
                <td className="py-4 px-6 text-sm font-medium text-gray-900">{p.name || 'Untitled'}</td>
                <td className="py-4 px-6 text-sm font-bold text-gray-700">₹{p.price}</td>
                <td className="py-4 px-6 text-sm">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                    p.approvalStatus === 'approved' ? 'bg-green-100 text-green-700' :
                    p.approvalStatus === 'rejected' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {p.approvalStatus || 'pending'}
                  </span>
                </td>
                <td className="py-4 px-6 text-sm">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${p.stock > 0 ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                    {p.stock > 0 ? `${p.stock} units` : 'Out of Stock'}
                  </span>
                </td>
                <td className="py-4 px-6 text-right space-x-2">
                  <div className="flex justify-end gap-2 items-center">
                    {(p.approvalStatus === 'pending' || p.approvalStatus === 'rejected') && (
                      <button onClick={() => updateProductStatus(p._id, 'approved')} className="px-3 py-1.5 bg-green-50 text-green-600 hover:bg-green-100 rounded-lg text-xs font-bold transition-all border border-transparent hover:border-green-200">Approve</button>
                    )}
                    {(p.approvalStatus === 'pending' || p.approvalStatus === 'approved') && (
                      <button onClick={() => updateProductStatus(p._id, 'rejected')} className="px-3 py-1.5 bg-yellow-50 text-yellow-600 hover:bg-yellow-100 rounded-lg text-xs font-bold transition-all border border-transparent hover:border-yellow-200">Reject</button>
                    )}
                    <button onClick={() => deleteProduct(p._id)} className="px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-xs font-bold transition-all border border-transparent hover:border-red-200">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (<tr><td colSpan="6" className="text-center py-10 text-gray-500 font-medium">No products heavily sourced yet.</td></tr>)}
          </tbody>
        </table>
      </div>

      {/* Upload Modal GUI */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom-4 duration-300">
            <h3 className="text-2xl font-extrabold mb-6 text-gray-800">Publish to Live Catalog</h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Product Name</label>
                  <input required type="text" className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Scientific Calculator FX-991EX"/>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Brand</label>
                  <input required type="text" className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all" value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} placeholder="e.g. Casio"/>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Price (₹ INR)</label>
                  <input required type="number" className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} placeholder="1250"/>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Stock Warehouse Quantity</label>
                  <input required type="number" className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} placeholder="45"/>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Campus Category</label>
                  <select required className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                    <option value="" disabled>Select Student Category</option>
                    <optgroup label="Books">
                      <option value="Course Materials">Course Materials</option>
                      <option value="Fiction & Novels">Fiction & Novels</option>
                      <option value="Test Prep & Solved Papers">Test Prep & Solved Papers</option>
                      <option value="Non-Fiction">Non-Fiction</option>
                    </optgroup>
                    <optgroup label="Notes">
                      <option value="Engineering Notes">Engineering Notes</option>
                      <option value="Medical & Biology">Medical & Biology</option>
                      <option value="Commerce & Finance">Commerce & Finance</option>
                      <option value="Arts & Humanities">Arts & Humanities</option>
                    </optgroup>
                    <optgroup label="Electronics">
                      <option value="Laptops & Tablets">Laptops & Tablets</option>
                      <option value="Headphones & Audio">Headphones & Audio</option>
                      <option value="Scientific Calculators">Scientific Calculators</option>
                      <option value="Storage & Pendrives">Storage & Pendrives</option>
                    </optgroup>
                    <optgroup label="Stationery">
                      <option value="Registers & Notebooks">Registers & Notebooks</option>
                      <option value="Pens, Pencils & Markers">Pens, Pencils & Markers</option>
                      <option value="Art & Architecture Supplies">Art & Architecture Supplies</option>
                      <option value="Files & Folders">Files & Folders</option>
                    </optgroup>
                    <optgroup label="Hostel Essentials">
                      <option value="Mattresses & Bedding">Mattresses & Bedding</option>
                      <option value="Kettles & Room Heaters">Kettles & Room Heaters</option>
                      <option value="Storage & Laundry">Storage & Laundry</option>
                      <option value="Cleaning Supplies">Cleaning Supplies</option>
                    </optgroup>
                    <optgroup label="Cycles">
                      <option value="Geared & Non-Geared Cycles">Geared & Non-Geared Cycles</option>
                      <option value="Helmets & Locks">Helmets & Locks</option>
                      <option value="Tires & Maintenance">Tires & Maintenance</option>
                    </optgroup>
                    <optgroup label="Accessories">
                      <option value="Backpacks & Bags">Backpacks & Bags</option>
                      <option value="Mobile Cases">Mobile Cases</option>
                      <option value="Bottles & Mugs">Bottles & Mugs</option>
                    </optgroup>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Custom Tags / Keywords (Optional)</label>
                  <input type="text" className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all" value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})} placeholder="e.g. Student Essential, Urgent, Engineering 1st Year"/>
                  <p className="text-xs text-gray-500 mt-1">These words help students find your product via the Mega Menu search instantly.</p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Full Description</label>
                <textarea required className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all" rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="A detailed analysis of the product attributes..."></textarea>
              </div>

              {/* Advanced Local Drag and Drop Upload Element */}
              <div className="border-2 border-dashed border-blue-200 rounded-xl p-8 text-center bg-blue-50 hover:bg-blue-100 transition-colors">
                <label className="block text-sm font-bold text-blue-800 mb-3 tracking-wide uppercase">⚡ Media Upload</label>
                <p className="text-xs text-blue-600 mb-4">Select multiple images (PNG/JPG/WEBP). They will instantly stream to the server.</p>
                <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="w-full text-sm text-gray-600 file:mr-4 file:py-2.5 file:px-5 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-white file:text-blue-700 file:shadow-sm hover:file:bg-gray-50 file:transition-colors cursor-pointer"/>
                
                {uploading && <p className="text-blue-600 font-bold text-sm mt-4 animate-pulse">Streaming bytes to server...</p>}
                
                {/* Instant Real-Time Preview Panel */}
                {formData.images.length > 0 && (
                  <div className="flex gap-3 mt-5 overflow-x-auto pb-2">
                    {formData.images.map((url, i) => (
                      <div key={i} className="relative group">
                         <img src={`http://localhost:5000${url}`} alt="Uploaded Segment" className="h-20 w-20 object-cover rounded-lg shadow-md border-2 border-white" />
                         <span className="absolute bottom-1 right-1 bg-green-500 text-white text-[10px] px-1.5 rounded-full font-bold shadow-sm">CDN</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-6 mt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-bold transition-all">Cancel Draft</button>
                <button type="submit" className="px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 font-bold tracking-wide shadow-md active:scale-95 transition-all">Publish Live</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default Products;
