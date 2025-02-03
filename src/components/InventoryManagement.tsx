import React, { useState } from 'react';
import { Ingredient, IngredientTransaction } from '../types';
import { Package, TrendingDown, TrendingUp, Search, AlertCircle } from 'lucide-react';

interface InventoryManagementProps {
  ingredients: Ingredient[];
  onUpdateIngredient: (ingredient: Ingredient) => void;
  onAddTransaction: (transaction: Omit<IngredientTransaction, 'id'>) => Promise<void>;
}

export const InventoryManagement: React.FC<InventoryManagementProps> = ({
  ingredients,
  onUpdateIngredient,
  onAddTransaction,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showTransactionModal, setShowTransactionModal] = useState<{
    ingredientId: string;
    type: 'in' | 'out';
  } | null>(null);
  const [transactionForm, setTransactionForm] = useState({
    quantity: '',
    source: '',
    usage: '',
    price: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredIngredients = ingredients.filter(ing =>
    ing.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleTransaction = async (ingredient: Ingredient) => {
    if (!showTransactionModal) return;

    const quantity = parseFloat(transactionForm.quantity);
    if (isNaN(quantity) || quantity <= 0) {
      alert('Please enter a valid quantity');
      return;
    }

    if (showTransactionModal.type === 'out' && quantity > ingredient.stock) {
      alert('Not enough stock available');
      return;
    }

    try {
      setIsSubmitting(true);

      const transaction = {
        ingredientId: ingredient.id,
        quantity,
        type: showTransactionModal.type,
        source: showTransactionModal.type === 'in' ? transactionForm.source : undefined,
        usage: showTransactionModal.type === 'out' ? transactionForm.usage : undefined,
        price: showTransactionModal.type === 'in' ? parseFloat(transactionForm.price) || undefined : undefined,
        timestamp: new Date().toISOString(),
      };

      // Update the ingredient stock first
      const newStock = showTransactionModal.type === 'in' 
        ? ingredient.stock + quantity 
        : ingredient.stock - quantity;

      // Update the ingredient locally first
      const updatedIngredient = {
        ...ingredient,
        stock: newStock
      };
      
      // Call the update functions
      await onUpdateIngredient(updatedIngredient);
      await onAddTransaction(transaction);

      // Reset form and close modal
      setShowTransactionModal(null);
      setTransactionForm({ quantity: '', source: '', usage: '', price: '' });
    } catch (error) {
      console.error('Error processing transaction:', error);
      alert('Failed to process transaction. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Package className="w-6 h-6" />
            Inventory Management
          </h2>
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search ingredients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:border-green-500 focus:ring-green-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIngredients.map((ingredient) => (
            <div key={ingredient.id} className="bg-white border rounded-lg p-4 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-lg">{ingredient.name}</h3>
                  <p className="text-sm text-gray-500 capitalize">{ingredient.category}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  ingredient.stock > ingredient.minimumStock
                    ? 'bg-green-100 text-green-800'
                    : ingredient.stock > 0
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  {ingredient.stock} {ingredient.unit}
                </span>
              </div>

              {ingredient.stock <= ingredient.minimumStock && (
                <div className="flex items-center gap-2 text-yellow-600 text-sm mb-4">
                  <AlertCircle className="w-4 h-4" />
                  Low stock alert
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setShowTransactionModal({ ingredientId: ingredient.id, type: 'in' })}
                  className="flex items-center justify-center gap-1 bg-green-100 text-green-700 px-3 py-2 rounded-lg hover:bg-green-200 transition-colors"
                >
                  <TrendingUp className="w-4 h-4" />
                  Stock In
                </button>
                <button
                  onClick={() => setShowTransactionModal({ ingredientId: ingredient.id, type: 'out' })}
                  className="flex items-center justify-center gap-1 bg-red-100 text-red-700 px-3 py-2 rounded-lg hover:bg-red-200 transition-colors"
                >
                  <TrendingDown className="w-4 h-4" />
                  Stock Out
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Transaction Modal */}
        {showTransactionModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-medium mb-4">
                {showTransactionModal.type === 'in' ? 'Stock In' : 'Stock Out'} Transaction
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Quantity</label>
                  <div className="mt-1 flex rounded-md shadow-sm">
                    <input
                      type="number"
                      value={transactionForm.quantity}
                      onChange={(e) => setTransactionForm({ ...transactionForm, quantity: e.target.value })}
                      className="flex-1 rounded-md border-gray-300 focus:border-green-500 focus:ring-green-500"
                      min="0"
                      step="0.1"
                      required
                    />
                    <span className="inline-flex items-center px-3 rounded-r-md border border-l-0 border-gray-300 bg-gray-50 text-gray-500 sm:text-sm">
                      {ingredients.find(i => i.id === showTransactionModal.ingredientId)?.unit}
                    </span>
                  </div>
                </div>

                {showTransactionModal.type === 'in' ? (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Source</label>
                      <input
                        type="text"
                        value={transactionForm.source}
                        onChange={(e) => setTransactionForm({ ...transactionForm, source: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 focus:border-green-500 focus:ring-green-500"
                        placeholder="Supplier name"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Price (Rp)</label>
                      <input
                        type="number"
                        value={transactionForm.price}
                        onChange={(e) => setTransactionForm({ ...transactionForm, price: e.target.value })}
                        className="mt-1 block w-full rounded-md border-gray-300 focus:border-green-500 focus:ring-green-500"
                        min="0"
                        required
                      />
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Usage</label>
                    <input
                      type="text"
                      value={transactionForm.usage}
                      onChange={(e) => setTransactionForm({ ...transactionForm, usage: e.target.value })}
                      className="mt-1 block w-full rounded-md border-gray-300 focus:border-green-500 focus:ring-green-500"
                      placeholder="Usage purpose"
                      required
                    />
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => {
                      setShowTransactionModal(null);
                      setTransactionForm({ quantity: '', source: '', usage: '', price: '' });
                    }}
                    className="px-4 py-2 border rounded-md text-gray-700 hover:bg-gray-50"
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => handleTransaction(
                      ingredients.find(i => i.id === showTransactionModal.ingredientId)!
                    )}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-green-400"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Processing...' : 'Confirm'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};