import React, { useState } from 'react';
import { POSSystem } from './components/POSSystem';
import { EmployeeManagement } from './components/EmployeeManagement';
import { LoginPage } from './components/LoginPage';
import { RequestForm } from './components/RequestForm';
import { EmployeeRequests } from './components/EmployeeRequests';
import { SalesReport } from './components/SalesReport';
import { StockManagement } from './components/StockManagement';
import { InventoryManagement } from './components/InventoryManagement';
import { RecipeManagement } from './components/RecipeManagement';
import { LayoutDashboard, Users, LogOut, FileText, UserPlus, DollarSign, Package, Book } from 'lucide-react';
import { useEmployees, useMenuItems, useSales, useEmployeeRequests, useIngredients } from './hooks/index';

function App() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [activeAdminTab, setActiveAdminTab] = useState<'employees' | 'requests' | 'sales' | 'stock' | 'inventory' | 'recipes'>('employees');

  const { 
    employees, 
    addEmployee, 
    updateEmployee 
  } = useEmployees();

  const { 
    menuItems, 
    updateStock 
  } = useMenuItems();

  const { 
    sales, 
    addSale, 
    updateSale,
    deleteSale 
  } = useSales();

  const { 
    requests, 
    addRequest, 
    updateRequest 
  } = useEmployeeRequests();

  const { 
    ingredients, 
    updateIngredient, 
    addTransaction 
  } = useIngredients();

  const handleAdminLogin = () => {
    setIsAdmin(true);
    setShowLoginModal(false);
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setActiveAdminTab('employees');
  };

  const handleSaleComplete = async (sale: Omit<Sale, 'id'>) => {
    try {
      await addSale(sale);
      
      // Update menu item stock levels
      for (const item of sale.items) {
        const menuItem = menuItems.find(i => i.id === item.menuItem.id);
        if (menuItem) {
          await updateStock(menuItem.id, menuItem.stock - item.quantity);
        }
      }

      // Update employee sales count and commission
      const employee = employees.find(emp => emp.id === sale.employeeId);
      if (employee) {
        await updateEmployee(employee.id, {
          salesCount: employee.salesCount + 1,
          totalCommission: employee.totalCommission + sale.commission.employee,
        });
      }
    } catch (error) {
      console.error('Error completing sale:', error);
      alert('Failed to complete sale. Please try again.');
    }
  };

  const handleRequestSubmit = async (request: Omit<EmployeeRequest, 'id'>) => {
    try {
      await addRequest(request);
      setShowRequestForm(false);
    } catch (error) {
      console.error('Error submitting request:', error);
      alert('Failed to submit request. Please try again.');
    }
  };

  if (isAdmin) {
    return (
      <div className="min-h-screen bg-bone font-jakarta">
        <nav className="bg-rich-black shadow-lg">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <h1 className="text-xl font-bold text-bone">Admin Dashboard</h1>
                <div className="ml-10 flex gap-2">
                  <button
                    onClick={() => setActiveAdminTab('employees')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                      activeAdminTab === 'employees'
                        ? 'bg-lion text-white'
                        : 'text-khaki hover:bg-smoky-black'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                    Employees
                  </button>
                  <button
                    onClick={() => setActiveAdminTab('requests')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                      activeAdminTab === 'requests'
                        ? 'bg-lion text-white'
                        : 'text-khaki hover:bg-smoky-black'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    Requests
                  </button>
                  <button
                    onClick={() => setActiveAdminTab('sales')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                      activeAdminTab === 'sales'
                        ? 'bg-lion text-white'
                        : 'text-khaki hover:bg-smoky-black'
                    }`}
                  >
                    <DollarSign className="w-4 h-4" />
                    Sales
                  </button>
                  <button
                    onClick={() => setActiveAdminTab('stock')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                      activeAdminTab === 'stock'
                        ? 'bg-lion text-white'
                        : 'text-khaki hover:bg-smoky-black'
                    }`}
                  >
                    <Package className="w-4 h-4" />
                    Stock
                  </button>
                  <button
                    onClick={() => setActiveAdminTab('inventory')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                      activeAdminTab === 'inventory'
                        ? 'bg-lion text-white'
                        : 'text-khaki hover:bg-smoky-black'
                    }`}
                  >
                    <Package className="w-4 h-4" />
                    Inventory
                  </button>
                  <button
                    onClick={() => setActiveAdminTab('recipes')}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                      activeAdminTab === 'recipes'
                        ? 'bg-lion text-white'
                        : 'text-khaki hover:bg-smoky-black'
                    }`}
                  >
                    <Book className="w-4 h-4" />
                    Recipes
                  </button>
                </div>
              </div>
              <div className="flex items-center">
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-rich-black bg-khaki hover:bg-lion transition-colors"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Back to POS
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          {activeAdminTab === 'employees' && (
            <EmployeeManagement
              employees={employees}
              onAddEmployee={addEmployee}
              onUpdateEmployee={updateEmployee}
            />
          )}

          {activeAdminTab === 'requests' && (
            <EmployeeRequests
              requests={requests}
              onUpdateRequest={updateRequest}
              currentEmployee={employees[0]}
            />
          )}

          {activeAdminTab === 'sales' && (
            <SalesReport
              employees={employees}
              sales={sales}
              onUpdateSale={updateSale}
              onDeleteSale={deleteSale}
            />
          )}

          {activeAdminTab === 'stock' && (
            <StockManagement
              menuItems={menuItems}
              onUpdateStock={updateStock}
            />
          )}

          {activeAdminTab === 'inventory' && (
            <InventoryManagement
              ingredients={ingredients}
              onUpdateIngredient={updateIngredient}
              onAddTransaction={addTransaction}
            />
          )}

          {activeAdminTab === 'recipes' && (
            <RecipeManagement />
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="font-jakarta bg-bone">
      <div className="flex min-h-screen">
        <div className="flex-1">
          <POSSystem 
            employees={employees} 
            onSaleComplete={handleSaleComplete}
            menuItems={menuItems}
          />
        </div>
        <div className="w-16 bg-rich-black border-l border-khaki flex flex-col items-center py-4 gap-4 shadow-lg">
          <button
            onClick={() => setShowLoginModal(true)}
            className="p-3 hover:bg-smoky-black rounded-xl transition-colors"
            title="Admin Login"
          >
            <LayoutDashboard className="w-6 h-6 text-khaki" />
          </button>
          <button
            onClick={() => setShowRequestForm(true)}
            className="p-3 hover:bg-smoky-black rounded-xl transition-colors"
            title="New Request"
          >
            <UserPlus className="w-6 h-6 text-khaki" />
          </button>
        </div>
      </div>

      {showLoginModal && (
        <LoginPage onAdminLogin={handleAdminLogin} onClose={() => setShowLoginModal(false)} />
      )}

      {showRequestForm && (
        <RequestForm
          onSubmit={handleRequestSubmit}
          onClose={() => setShowRequestForm(false)}
        />
      )}
    </div>
  );
}

export default App;