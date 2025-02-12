import React, { useState } from 'react';
import { Employee, Sale } from '../types';
import { DollarSign, TrendingUp, Package, Calendar, Check, X, Edit2, Trash2 } from 'lucide-react';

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
  const [commissionFilter, setCommissionFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState<Sale | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const filterSalesByMonth = (sales: Sale[]) => {
    return sales.filter(sale => {
      const saleDate = new Date(sale.timestamp);
      const saleMonth = `${saleDate.getFullYear()}-${String(saleDate.getMonth() + 1).padStart(2, '0')}`;
      return saleMonth === selectedMonth;
    });
  };

  const filterSalesByCommissionStatus = (sales: Sale[]) => {
    if (commissionFilter === 'all') return sales;
    return sales.filter(sale => 
      commissionFilter === 'paid' ? sale.commissionPaid : !sale.commissionPaid
    );
  };

  const getFilteredSales = () => {
    const monthFiltered = filterSalesByMonth(sales);
    return filterSalesByCommissionStatus(monthFiltered);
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

  const isMonthCommissionPaid = (employeeId: string) => {
    const employeeSales = getFilteredSales().filter(sale => sale.employeeId === employeeId);
    return employeeSales.length > 0 && employeeSales.every(sale => sale.commissionPaid);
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
      alert('Gagal menghapus data penjualan. Silakan coba lagi.');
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
      alert('Gagal mengubah data penjualan. Silakan coba lagi.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <DollarSign className="w-6 h-6" />
            Laporan Penjualan dan Komisi
          </h2>
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
              />
            </div>
            <select
              value={commissionFilter}
              onChange={(e) => setCommissionFilter(e.target.value as 'all' | 'paid' | 'unpaid')}
              className="rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
            >
              <option value="all">Semua Komisi</option>
              <option value="paid">Komisi Terbayarkan</option>
              <option value="unpaid">Komisi Belum Dibayar</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {employees.map((employee) => {
            const filteredSales = getFilteredSales().filter(sale => sale.employeeId === employee.id);
            const monthlyCommissionPaid = isMonthCommissionPaid(employee.id);
            const totalCommission = calculateTotalCommission(employee.id);
            
            if (filteredSales.length === 0) return null;

            return (
              <div key={employee.id} className="border rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">{employee.name}</h3>
                    <p className="text-sm text-gray-500">{employee.position}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      employee.status === 'active' ? 'bg-green-100 text-green-800' :
                      employee.status === 'on-leave' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {employee.status}
                    </span>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      monthlyCommissionPaid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      Komisi {monthlyCommissionPaid ? 'Terbayar' : 'Belum Dibayar'}
                    </span>
                    <button
                      onClick={() => handleMonthlyCommissionPayment(employee.id, !monthlyCommissionPaid)}
                      className={`inline-flex items-center px-3 py-1 rounded-md text-sm ${
                        monthlyCommissionPaid
                          ? 'bg-red-100 text-red-700 hover:bg-red-200'
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                      }`}
                    >
                      {monthlyCommissionPaid ? (
                        <>
                          <X className="w-4 h-4 mr-1" />
                          Tandai Belum Dibayar
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 mr-1" />
                          Tandai Sudah Dibayar
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <TrendingUp className="w-4 h-4" />
                      <p className="text-sm">Total Penjualan</p>
                    </div>
                    <p className="text-lg font-bold">
                      Rp {calculateTotalSales(employee.id).toLocaleString()}
                    </p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <DollarSign className="w-4 h-4" />
                      <p className="text-sm">Komisi Bulan Ini</p>
                    </div>
                    <p className="text-lg font-bold">
                      Rp {totalCommission.toLocaleString()}
                    </p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <Package className="w-4 h-4" />
                      <p className="text-sm">Paket Terjual</p>
                    </div>
                    <p className="text-lg font-bold">
                      {calculateTotalPackages(employee.id)}
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tanggal</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Komisi</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredSales.map(sale => (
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
                                title="Edit penjualan"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setShowDeleteConfirm(sale.id)}
                                className="p-1 hover:bg-red-100 rounded-full text-red-600 hover:text-red-900"
                                title="Hapus penjualan"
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
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-bold mb-4">Konfirmasi Hapus</h3>
            <p className="text-gray-600 mb-6">
              Apakah Anda yakin ingin menghapus data penjualan ini? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                disabled={isProcessing}
              >
                Batal
              </button>
              <button
                onClick={() => handleDeleteSale(showDeleteConfirm)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-red-400"
                disabled={isProcessing}
              >
                {isProcessing ? 'Menghapus...' : 'Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Sale Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-bold mb-4">Edit Data Penjualan</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal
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
                  Komisi Karyawan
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
                  Batal
                </button>
                <button
                  onClick={() => handleUpdateSale(showEditModal)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-green-400"
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};