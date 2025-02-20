import React, { useState } from 'react';
import { Employee, Sale } from '../types';
import { DollarSign, TrendingUp, Package, Calendar, Check, X, Edit2, Trash2, Search, ChevronLeft, ChevronRight } from 'lucide-react';

interface SalesReportProps {
  employees: Employee[];
  sales: Sale[];
  onUpdateSale: (sale: Sale) => void;
  onDeleteSale?: (saleId: string) => Promise<void>;
}

export const SalesReport: React.FC<SalesReportProps> = ({ 
  employees, 
  sales, 
  onUpdateSale,
  onDeleteSale 
}) => {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [activeTab, setActiveTab] = useState<'paid' | 'unpaid'>('unpaid');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState<Sale | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const filterSalesByMonth = (sales: Sale[]) => {
    return sales.filter(sale => {
      const saleDate = new Date(sale.timestamp);
      const saleMonth = `${saleDate.getFullYear()}-${String(saleDate.getMonth() + 1).padStart(2, '0')}`;
      return saleMonth === selectedMonth;
    });
  };

  const filterSalesByCommissionStatus = (sales: Sale[]) => {
    return sales.filter(sale => 
      activeTab === 'paid' ? sale.commissionPaid : !sale.commissionPaid
    );
  };

  const filterSalesBySearch = (sales: Sale[]) => {
    if (!searchTerm) return sales;
    return sales.filter(sale => {
      const employee = employees.find(emp => emp.id === sale.employeeId);
      return employee?.name.toLowerCase().includes(searchTerm.toLowerCase());
    });
  };

  const getFilteredSales = () => {
    const monthFiltered = filterSalesByMonth(sales);
    const commissionFiltered = filterSalesByCommissionStatus(monthFiltered);
    return filterSalesBySearch(commissionFiltered);
  };

  const calculateTotalSales = (employeeId: string) => {
    return getFilteredSales()
      .filter(sale => sale.employeeId === employeeId)
      .reduce((total, sale) => total + sale.total, 0);
  };

  const calculateTotalCommission = (employeeId: string) => {
    return getFilteredSales()
      .filter(sale => sale.employeeId === employeeId)
      .reduce((total, sale) => total + sale.commission.employee, 0);
  };

  const calculateTotalPackages = (employeeId: string) => {
    return getFilteredSales()
      .filter(sale => sale.employeeId === employeeId)
      .reduce((total, sale) => 
        total + sale.items.reduce((itemTotal, item) => itemTotal + item.quantity, 0), 
      0);
  };

  const handleMonthlyCommissionPayment = (employeeId: string, paid: boolean) => {
    const employeeSales = getFilteredSales().filter(sale => sale.employeeId === employeeId);
    employeeSales.forEach(sale => {
      onUpdateSale({ ...sale, commissionPaid: paid });
    });
  };

  const handleDeleteSale = async (saleId: string) => {
    if (!onDeleteSale) return;
    
    try {
      setIsProcessing(true);
      await onDeleteSale(saleId);
      setShowDeleteConfirm(null);
    } catch (error) {
      console.error('Error deleting sale:', error);
      alert('Failed to delete sale. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateSale = async (updatedSale: Sale) => {
    try {
      setIsProcessing(true);
      await onUpdateSale(updatedSale);
      setShowEditModal(null);
    } catch (error) {
      console.error('Error updating sale:', error);
      alert('Failed to update sale. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredSales = getFilteredSales();
  const totalPages = Math.ceil(filteredSales.length / itemsPerPage);
  const paginatedSales = filteredSales.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const uniqueEmployeeIds = [...new Set(filteredSales.map(sale => sale.employeeId))];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        {/* Header with Filters */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <DollarSign className="w-6 h-6" />
            Sales and Commission Report
          </h2>
          <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
            <div className="relative flex-grow sm:max-w-xs">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search employee name..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:border-green-500 focus:ring-green-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
              />
            </div>
          </div>
        </div>

        {/* Commission Status Tabs */}
        <div className="flex gap-4 mb-6 border-b">
          <button
            onClick={() => {
              setActiveTab('unpaid');
              setCurrentPage(1);
            }}
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'unpaid'
                ? 'text-green-600 border-b-2 border-green-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Unpaid Commission
          </button>
          <button
            onClick={() => {
              setActiveTab('paid');
              setCurrentPage(1);
            }}
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'paid'
                ? 'text-green-600 border-b-2 border-green-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Paid Commission
          </button>
        </div>

        {/* Employee Sales Cards */}
        <div className="space-y-6">
          {uniqueEmployeeIds.map((employeeId) => {
            const employee = employees.find(emp => emp.id === employeeId);
            if (!employee) return null;

            const employeeSales = paginatedSales.filter(sale => sale.employeeId === employeeId);
            if (employeeSales.length === 0) return null;

            const totalCommission = calculateTotalCommission(employeeId);
            
            return (
              <div key={employeeId} className="border rounded-lg p-6">
                {/* Employee Header */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">{employee.name}</h3>
                    <p className="text-sm text-gray-500">{employee.position}</p>
                  </div>
                  <button
                    onClick={() => handleMonthlyCommissionPayment(employeeId, activeTab === 'unpaid')}
                    className={`inline-flex items-center px-3 py-1 rounded-md text-sm ${
                      activeTab === 'paid'
                        ? 'bg-red-100 text-red-700 hover:bg-red-200'
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    {activeTab === 'paid' ? (
                      <>
                        <X className="w-4 h-4 mr-1" />
                        Mark as Unpaid
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 mr-1" />
                        Mark as Paid
                      </>
                    )}
                  </button>
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <TrendingUp className="w-4 h-4" />
                      <p className="text-sm">Total Sales</p>
                    </div>
                    <p className="text-lg font-bold">
                      Rp {calculateTotalSales(employeeId).toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <DollarSign className="w-4 h-4" />
                      <p className="text-sm">Commission</p>
                    </div>
                    <p className="text-lg font-bold">
                      Rp {totalCommission.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <Package className="w-4 h-4" />
                      <p className="text-sm">Packages Sold</p>
                    </div>
                    <p className="text-lg font-bold">
                      {calculateTotalPackages(employeeId)}
                    </p>
                  </div>
                </div>

                {/* Sales Table */}
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Commission</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {employeeSales.map(sale => (
                        <tr key={sale.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {new Date(sale.timestamp).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {sale.items.map(item => 
                              `${item.quantity}x ${item.menuItem.name}`
                            ).join(', ')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            Rp {sale.total.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            Rp {sale.commission.employee.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setShowEditModal(sale)}
                                className="p-1 hover:bg-gray-100 rounded-full text-gray-600 hover:text-gray-900"
                                title="Edit sale"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setShowDeleteConfirm(sale.id)}
                                className="p-1 hover:bg-red-100 rounded-full text-red-600 hover:text-red-900"
                                title="Delete sale"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-6">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg border hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg border hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {filteredSales.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No sales found for the selected criteria.
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-bold mb-4">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this sale? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                disabled={isProcessing}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteSale(showDeleteConfirm)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-red-400"
                disabled={isProcessing}
              >
                {isProcessing ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Sale Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-bold mb-4">Edit Sale</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date
                </label>
                <input
                  type="datetime-local"
                  value={new Date(showEditModal.timestamp).toISOString().slice(0, 16)}
                  onChange={(e) => setShowEditModal({
                    ...showEditModal,
                    timestamp: new Date(e.target.value).toISOString()
                  })}
                  className="w-full rounded-lg border-gray-300 focus:border-green-500 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total
                </label>
                <input
                  type="number"
                  value={showEditModal.total}
                  onChange={(e) => setShowEditModal({
                    ...showEditModal,
                    total: parseFloat(e.target.value)
                  })}
                  className="w-full rounded-lg border-gray-300 focus:border-green-500 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Employee Commission
                </label>
                <input
                  type="number"
                  value={showEditModal.commission.employee}
                  onChange={(e) => setShowEditModal({
                    ...showEditModal,
                    commission: {
                      ...showEditModal.commission,
                      employee: parseFloat(e.target.value)
                    }
                  })}
                  className="w-full rounded-lg border-gray-300 focus:border-green-500 focus:ring-green-500"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setShowEditModal(null)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                  disabled={isProcessing}
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleUpdateSale(showEditModal)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-green-400"
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};