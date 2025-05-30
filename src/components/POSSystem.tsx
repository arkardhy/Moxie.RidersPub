import React, { useState, useEffect } from 'react';
import { MenuItem, Employee, Sale, Ingredient, IngredientTransaction } from '../types';
import { Users, ShoppingCart, DollarSign, AlertCircle, CheckCircle2, Package, Book, Loader2 } from 'lucide-react';
import { InventoryManagement } from './InventoryManagement';
import { RecipeManagement } from './RecipeManagement';

interface POSSystemProps {
  employees: Employee[];
  menuItems: MenuItem[];
  ingredients: Ingredient[];
  onSaleComplete: (sale: Sale) => void;
  onUpdateIngredient: (ingredient: Ingredient) => void;
  onAddTransaction: (transaction: Omit<IngredientTransaction, 'id'>) => Promise<void>;
}

export const POSSystem: React.FC<POSSystemProps> = ({
  employees,
  menuItems,
  ingredients,
  onSaleComplete,
  onUpdateIngredient,
  onAddTransaction,
}) => {
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [cart, setCart] = useState<{ menuItem: MenuItem; quantity: number }[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showNotification, setShowNotification] = useState(false);
  const [activeTab, setActiveTab] = useState<'pos' | 'inventory' | 'recipes'>('pos');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Only show active employees in the dropdown
  const activeEmployees = employees.filter(emp => emp.status === 'active');

  const addToCart = (menuItem: MenuItem) => {
    if (!selectedEmployee) {
      alert('Please select a server first');
      return;
    }
    
    // Add stock validation
    if (menuItem.stock <= 0) {
      alert('This item is out of stock');
      return;
    }

    const existingItem = cart.find(item => item.menuItem.id === menuItem.id);
    const currentQuantity = existingItem ? existingItem.quantity : 0;
    
    // Check if adding one more would exceed available stock
    if (currentQuantity + 1 > menuItem.stock) {
      alert('Not enough stock available');
      return;
    }

    if (existingItem) {
      setCart(cart.map(item =>
        item.menuItem.id === menuItem.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { menuItem, quantity: 1 }]);
    }
  };

  const removeFromCart = (menuItemId: string) => {
    setCart(cart.filter(item => item.menuItem.id !== menuItemId));
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.menuItem.price * item.quantity), 0);
  };

  const calculateCommission = () => {
    const totalPackages = cart.reduce((total, item) => total + item.quantity, 0);
    const commissionPerPackage = 500;
    const totalCommission = commissionPerPackage * totalPackages;
    
    return { 
      employee: totalCommission,
      restaurant: 0
    };
  };

  const completeSale = async () => {
    if (!selectedEmployee) {
      alert('Please select a server first');
      return;
    }
    if (cart.length === 0 || isSubmitting) return;

    const total = calculateTotal();
    const commission = calculateCommission();

    const sale: Sale = {
      id: Date.now().toString(),
      items: [...cart],
      total,
      employeeId: selectedEmployee.id,
      timestamp: new Date().toISOString(),
      commission,
    };

    try {
      setIsSubmitting(true);
      await onSaleComplete(sale);
      setCart([]);
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
    } catch (error) {
      alert('Failed to complete sale. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmployeeSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    // Find exact match from active employees
    const matchedEmployee = activeEmployees.find(emp => 
      emp.name.toLowerCase() === value.toLowerCase() ||
      `${emp.name} - ${emp.position}`.toLowerCase() === value.toLowerCase()
    );

    setSelectedEmployee(matchedEmployee || null);
  };

  const filteredEmployees = activeEmployees.filter(emp =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.position.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-bone font-jakarta">
      {/* Success Notification */}
      {showNotification && (
        <div className="fixed top-4 right-4 z-50 bg-green-100 border border-green-200 text-green-800 px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-5 h-5" />
          <span>Penjualan Berhasil Tercatat!</span>
        </div>
      )}

      <nav className="bg-rich-black shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row justify-between py-3 sm:py-0 sm:h-16">
            {/* Logo and Title */}
            <div className="flex-shrink-0 flex items-center justify-center sm:justify-start mb-3 sm:mb-0">
              <img 
                src="https://r2.fivemanage.com/Y4LsnxAbXSojJD4XgIYVb/images/riderspub.png" 
                alt="Riders Pub" 
                className="h-8 w-auto"
              />
              <h1 className="text-xl font-bold text-bone ml-3">POS System by Arka Ardhyansah</h1>
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-center sm:justify-end gap-2 sm:gap-4 overflow-x-auto pb-2 sm:pb-0">
              <button
                onClick={() => setActiveTab('pos')}
                className={`px-3 sm:px-4 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap text-sm sm:text-base ${
                  activeTab === 'pos'
                    ? 'bg-lion text-white'
                    : 'text-khaki hover:bg-smoky-black'
                }`}
              >
                <DollarSign className="w-4 h-4" />
                <span>POS</span>
              </button>
              <button
                onClick={() => setActiveTab('inventory')}
                className={`px-3 sm:px-4 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap text-sm sm:text-base ${
                  activeTab === 'inventory'
                    ? 'bg-lion text-white'
                    : 'text-khaki hover:bg-smoky-black'
                }`}
              >
                <Package className="w-4 h-4" />
                <span>Inventory</span>
              </button>
              <button
                onClick={() => setActiveTab('recipes')}
                className={`px-3 sm:px-4 py-2 rounded-lg flex items-center gap-2 whitespace-nowrap text-sm sm:text-base ${
                  activeTab === 'recipes'
                    ? 'bg-lion text-white'
                    : 'text-khaki hover:bg-smoky-black'
                }`}
              >
                <Book className="w-4 h-4" />
                <span>Recipes</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {activeTab === 'pos' && (
          <div className="grid grid-cols-12 gap-4 lg:gap-6">
            {/* Server Selection */}
            <div className="col-span-12 bg-white rounded-xl shadow-sm p-4 lg:p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex items-center gap-2 text-lion">
                  <Users className="w-6 h-6" />
                  <span className="font-medium">Pilih Pelayan:</span>
                </div>
                <div className="relative flex-grow max-w-md w-full">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={handleEmployeeSearch}
                    placeholder="Cari Nama Pelayan Disini..."
                    className="w-full px-4 py-2 rounded-lg border-2 border-khaki focus:border-lion focus:ring-0 transition-colors placeholder-lion/60"
                  />
                  {searchTerm && filteredEmployees.length > 0 && !selectedEmployee && (
                    <div className="absolute z-10 w-full mt-1 bg-white border-2 border-khaki rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {filteredEmployees.map(emp => (
                        <button
                          key={emp.id}
                          onClick={() => {
                            setSelectedEmployee(emp);
                            setSearchTerm(`${emp.name} - ${emp.position}`);
                          }}
                          className="w-full px-4 py-2 text-left hover:bg-lion/10 focus:bg-lion/10 transition-colors"
                        >
                          <div className="font-medium text-rich-black">{emp.name}</div>
                          <div className="text-sm text-lion">{emp.position}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {selectedEmployee && (
                  <div className="flex items-center gap-2 bg-lion/10 px-3 py-1.5 rounded-lg">
                    <span className="text-sm font-medium text-lion">
                      Selected: {selectedEmployee.name}
                    </span>
                    <button
                      onClick={() => {
                        setSelectedEmployee(null);
                        setSearchTerm('');
                      }}
                      className="text-lion hover:text-rich-black ml-2"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Menu Section */}
            <div className="col-span-12 lg:col-span-8">
              <div className="bg-white rounded-xl shadow-sm p-4 lg:p-6">
                <h2 className="text-xl font-bold mb-6 text-rich-black">Menu</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-6">
                  {menuItems.map((item) => (
                    <div
                      key={item.id}
                      className={`p-4 lg:p-6 border-2 border-khaki rounded-xl transition-all cursor-pointer bg-white relative ${
                        item.stock > 0 
                          ? 'hover:shadow-md hover:scale-[1.02] hover:border-lion' 
                          : 'opacity-50 cursor-not-allowed'
                      }`}
                      onClick={() => item.stock > 0 && addToCart(item)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-lg text-rich-black">{item.name}</h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          item.stock > 10 ? 'bg-green-100 text-green-800' :
                          item.stock > 5 ? 'bg-yellow-100 text-yellow-800' :
                          item.stock > 0 ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          Tersisa: {item.stock}
                        </span>
                      </div>
                      <p className="text-gray-600 mt-2 text-sm lg:text-base">{item.description}</p>
                      <p className="text-xs lg:text-sm text-lion mt-1">Isi Paket: {item.contents.join(', ')}</p>
                      <p className="font-bold text-lion mt-4">Rp {item.price.toLocaleString()}</p>
                      
                      {item.stock === 0 && (
                        <div className="absolute inset-0 bg-rich-black bg-opacity-10 rounded-xl flex items-center justify-center">
                          <span className="bg-rich-black text-bone px-4 py-2 rounded-lg flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            Stok Habis
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Cart Section */}
            <div className="col-span-12 lg:col-span-4">
              <div className="bg-white rounded-xl shadow-sm p-4 lg:p-6 lg:sticky lg:top-6">
                <div className="flex items-center gap-2 mb-6">
                  <ShoppingCart className="w-6 h-6 text-lion" />
                  <h2 className="text-xl font-bold text-rich-black">Pesanan Terkini</h2>
                </div>
                
                <div className="mb-6">
                  <div className="flex items-center gap-2 text-lion">
                    <Users className="w-4 h-4" />
                    <p>Pelayan: {selectedEmployee?.name || 'Not selected'}</p>
                  </div>
                </div>

                <div className="space-y-3 mb-6 max-h-[calc(100vh-24rem)] overflow-y-auto">
                  {cart.map((item) => (
                    <div key={item.menuItem.id} className="flex justify-between items-center p-3 bg-bone rounded-lg">
                      <div>
                        <p className="font-medium text-rich-black">{item.menuItem.name}</p>
                        <p className="text-sm text-lion">x{item.quantity}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="font-bold text-rich-black">Rp {(item.menuItem.price * item.quantity).toLocaleString()}</p>
                        <button
                          onClick={() => removeFromCart(item.menuItem.id)}
                          className="text-red-500 hover:text-red-700 transition-colors p-1"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}

                  {cart.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <ShoppingCart className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>Tidak Ada Item</p>
                    </div>
                  )}
                </div>

                <div className="border-t border-khaki pt-6">
                  <div className="flex justify-between items-center mb-6">
                    <p className="font-bold text-lg text-rich-black">Total:</p>
                    <p className="font-bold text-2xl text-lion">Rp {calculateTotal().toLocaleString()}</p>
                  </div>

                  <button
                    onClick={completeSale}
                    disabled={cart.length === 0 || !selectedEmployee || isSubmitting}
                    className="w-full bg-lion text-white py-3 rounded-lg hover:bg-lion/90 disabled:bg-khaki disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Memproses...
                      </>
                    ) : (
                      <>
                        <DollarSign className="w-5 h-5" />
                        Catat Penjualan
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'inventory' && (
          <InventoryManagement
            ingredients={ingredients}
            onUpdateIngredient={onUpdateIngredient}
            onAddTransaction={onAddTransaction}
          />
        )}

        {activeTab === 'recipes' && (
          <RecipeManagement />
        )}
      </div>
    </div>
  );
};