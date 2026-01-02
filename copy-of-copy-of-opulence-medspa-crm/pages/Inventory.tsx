import React, { useState } from 'react';
import { Package, AlertTriangle, Plus, Search, Filter, TrendingDown, X, Save } from 'lucide-react';
import { MOCK_INVENTORY, saveSystemState } from '../constants';
import { InventoryItem } from '../types';

const Inventory = () => {
  const [items, setItems] = useState<InventoryItem[]>(MOCK_INVENTORY);
  const [filter, setFilter] = useState<'All' | 'Retail' | 'Backbar'>('All');
  const [showAddModal, setShowAddModal] = useState(false);
  
  // New Item Form State
  const [newItem, setNewItem] = useState({
      name: '',
      sku: '',
      category: 'Retail',
      price: '',
      stock: ''
  });

  const filteredItems = items.filter(item => filter === 'All' || item.category === filter);
  const lowStockItems = items.filter(item => item.stockLevel <= item.minLevel);

  const handleAddItem = (e: React.FormEvent) => {
      e.preventDefault();
      const item: InventoryItem = {
          id: Math.random().toString(),
          name: newItem.name,
          sku: newItem.sku,
          category: newItem.category as any,
          price: Number(newItem.price),
          stockLevel: Number(newItem.stock),
          minLevel: 5,
          lastRestock: new Date().toISOString().split('T')[0]
      };
      setItems([...items, item]);
      
      // Update Global and Persist
      MOCK_INVENTORY.push(item);
      saveSystemState();

      setShowAddModal(false);
      setNewItem({ name: '', sku: '', category: 'Retail', price: '', stock: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
            <h2 className="text-2xl font-serif font-bold text-gray-900">Inventory Management</h2>
            <p className="text-gray-500">Track retail products and professional supplies.</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="bg-opulence-500 hover:bg-opulence-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm">
            <Plus size={18} /> Add Product
        </button>
      </div>

      {/* Alerts */}
      {lowStockItems.length > 0 && (
          <div className="bg-orange-50 border border-orange-100 rounded-xl p-4 flex items-start gap-3">
              <AlertTriangle className="text-orange-500 mt-1" />
              <div>
                  <h3 className="font-bold text-orange-800">Low Stock Alert</h3>
                  <p className="text-sm text-orange-700 mb-2">The following items are below minimum levels:</p>
                  <ul className="list-disc list-inside text-sm text-orange-800">
                      {lowStockItems.map(item => (
                          <li key={item.id}>{item.name} (Qty: {item.stockLevel})</li>
                      ))}
                  </ul>
                  <button className="mt-3 text-xs bg-white border border-orange-200 text-orange-800 px-3 py-1 rounded font-medium hover:bg-orange-100">
                      Create Restock Order
                  </button>
              </div>
          </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex justify-between items-center">
               <div className="flex gap-2">
                   {['All', 'Retail', 'Backbar', 'Consumable'].map((cat) => (
                       <button
                           key={cat}
                           onClick={() => setFilter(cat as any)}
                           className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                               filter === cat 
                               ? 'bg-gray-900 text-white' 
                               : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                           }`}
                       >
                           {cat}
                       </button>
                   ))}
               </div>
               <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-1.5 w-64">
                   <Search size={14} className="text-gray-400" />
                   <input type="text" placeholder="Search SKU or Name..." className="text-sm w-full outline-none" />
               </div>
          </div>

          <table className="w-full">
              <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase">
                  <tr>
                      <th className="px-6 py-4">Product Name</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">SKU</th>
                      <th className="px-6 py-4">Stock Level</th>
                      <th className="px-6 py-4">Price</th>
                      <th className="px-6 py-4">Last Restock</th>
                      <th className="px-6 py-4">Action</th>
                  </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                  {filteredItems.map(item => (
                      <tr key={item.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 font-medium text-gray-900">{item.name}</td>
                          <td className="px-6 py-4">
                              <span className={`px-2 py-0.5 rounded text-xs font-medium border ${
                                  item.category === 'Retail' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                                  item.category === 'Backbar' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                  'bg-gray-50 text-gray-600 border-gray-100'
                              }`}>
                                  {item.category}
                              </span>
                          </td>
                          <td className="px-6 py-4 text-xs font-mono text-gray-500">{item.sku}</td>
                          <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                  <span className={`font-bold ${item.stockLevel <= item.minLevel ? 'text-red-600' : 'text-gray-900'}`}>
                                      {item.stockLevel}
                                  </span>
                                  {item.stockLevel <= item.minLevel && <TrendingDown size={14} className="text-red-500" />}
                              </div>
                          </td>
                          <td className="px-6 py-4 text-gray-600 text-sm">${item.price}</td>
                          <td className="px-6 py-4 text-gray-400 text-xs">{item.lastRestock}</td>
                          <td className="px-6 py-4">
                              <button className="text-opulence-600 hover:text-opulence-800 text-xs font-medium">Adjust</button>
                          </td>
                      </tr>
                  ))}
              </tbody>
          </table>
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
                  <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                      <h3 className="font-bold text-gray-900">Add New Product</h3>
                      <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
                  </div>
                  <form onSubmit={handleAddItem} className="p-6 space-y-4">
                      <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
                          <input 
                            required
                            type="text" 
                            className="w-full border border-gray-300 rounded-lg p-2.5 focus:border-opulence-500 outline-none"
                            value={newItem.name}
                            onChange={e => setNewItem({...newItem, name: e.target.value})}
                          />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
                              <input 
                                required
                                type="text" 
                                className="w-full border border-gray-300 rounded-lg p-2.5"
                                value={newItem.sku}
                                onChange={e => setNewItem({...newItem, sku: e.target.value})}
                              />
                          </div>
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                              <select 
                                className="w-full border border-gray-300 rounded-lg p-2.5 bg-white"
                                value={newItem.category}
                                onChange={e => setNewItem({...newItem, category: e.target.value})}
                              >
                                  <option>Retail</option>
                                  <option>Backbar</option>
                                  <option>Consumable</option>
                              </select>
                          </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                              <input 
                                required
                                type="number" 
                                className="w-full border border-gray-300 rounded-lg p-2.5"
                                value={newItem.price}
                                onChange={e => setNewItem({...newItem, price: e.target.value})}
                              />
                          </div>
                          <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Opening Stock</label>
                              <input 
                                required
                                type="number" 
                                className="w-full border border-gray-300 rounded-lg p-2.5"
                                value={newItem.stock}
                                onChange={e => setNewItem({...newItem, stock: e.target.value})}
                              />
                          </div>
                      </div>
                      
                      <button type="submit" className="w-full bg-opulence-600 text-white font-bold py-3 rounded-lg hover:bg-opulence-700 flex items-center justify-center gap-2 mt-4">
                          <Save size={18} /> Save Item
                      </button>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default Inventory;