import React, { useState } from 'react';
import { MenuItem } from '../types';
import { Package, Plus, Search, Edit2 } from 'lucide-react';
import { notifyMenuStockUpdate } from '../lib/discord';

interface StockManagementProps {
  menuItems: MenuItem[];
  onUpdateStock: (itemId: string, newStock: number) => void;
}

export const StockManagement: React.FC<StockManagementProps> = ({
  menuItems,
  onUpdateStock,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddStock, setShowAddStock] = useState<string | null>(null);
  const [stockAmount, setStockAmount] = useState('');
  const [stockNote, setStockNote] = useState('');

  const filteredItems = menuItems.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddStock = async (item: MenuItem) => {
    const amount = parseInt(stockAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    const oldStock = item.stock;
    const newStock = oldStock + amount;

    try {
      // Update stock in database
      await onUpdateStock(item.id, newStock);

      // Send Discord notification
      await notifyMenuStockUpdate(item, oldStock, newStock, stockNote);

      // Reset form
      setShowAddStock(null);
      setStockAmount('');
      setStockNote('');
    } catch (error) {
      console.error('Error updating stock:', error);
      alert('Failed to update stock. Please try again.');
    }
  };

  return (
    <div className="bg-bone rounded-xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-rich-black flex items-center gap-2">
          <Package className="w-6 h-6" />
          Stock Management
        </h2>
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-lion" />
          <input
            type="text"
            placeholder="Search items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 rounded-lg border-2 border-khaki bg-white focus:border-lion focus:ring-0 text-smoky-black placeholder-lion/60"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => (
          <div key={item.id} className="bg-white rounded-lg shadow-md p-6 border-2 border-khaki">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-bold text-lg text-rich-black">{item.name}</h3>
                <p className="text-sm text-lion">{item.category}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                item.stock > 10 ? 'bg-green-100 text-green-800' :
                item.stock > 5 ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                Stock: {item.stock}
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-sm text-smoky-black">{item.description}</p>
              <p className="text-sm text-lion">Contents: {item.contents.join(', ')}</p>
            </div>

            {showAddStock === item.id ? (
              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-smoky-black mb-1">
                    Add Stock Amount
                  </label>
                  <input
                    type="number"
                    value={stockAmount}
                    onChange={(e) => setStockAmount(e.target.value)}
                    className="w-full rounded-lg border-2 border-khaki focus:border-lion focus:ring-0"
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-smoky-black mb-1">
                    Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={stockNote}
                    onChange={(e) => setStockNote(e.target.value)}
                    className="w-full rounded-lg border-2 border-khaki focus:border-lion focus:ring-0"
                    placeholder="e.g., Restocking from supplier"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAddStock(item)}
                    className="flex-1 bg-lion hover:bg-lion/90 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    Add Stock
                  </button>
                  <button
                    onClick={() => {
                      setShowAddStock(null);
                      setStockAmount('');
                      setStockNote('');
                    }}
                    className="flex-1 border-2 border-khaki hover:border-lion text-smoky-black px-4 py-2 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAddStock(item.id)}
                className="mt-4 w-full flex items-center justify-center gap-2 bg-khaki hover:bg-lion text-rich-black hover:text-white px-4 py-2 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Stock
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};