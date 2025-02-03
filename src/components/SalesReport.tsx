import React, { useState } from 'react';
import { Employee, Sale } from '../types';
import { DollarSign, TrendingUp, Package, Calendar, Check, X } from 'lucide-react';

interface SalesReportProps {
  employees: Employee[];
  sales: Sale[];
  onUpdateSale: (sale: Sale) => void;
}

export const SalesReport: React.FC<SalesReportProps> = ({ employees, sales, onUpdateSale }) => {
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [commissionFilter, setCommissionFilter] = useState<'all' | 'paid' | 'unpaid'>('all');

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

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <DollarSign className="w-6 h-6" />
            Sales and Commission Report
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
              <option value="all">All Commissions</option>
              <option value="paid">Paid Commissions</option>
              <option value="unpaid">Unpaid Commissions</option>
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
                      Commission {monthlyCommissionPaid ? 'Paid' : 'Unpaid'}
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
                          Mark Month Unpaid
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 mr-1" />
                          Mark Month Paid
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <TrendingUp className="w-4 h-4" />
                      <p className="text-sm">Total Sales</p>
                    </div>
                    <p className="text-lg font-bold">
                      Rp {calculateTotalSales(employee.id).toLocaleString()}
                    </p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <DollarSign className="w-4 h-4" />
                      <p className="text-sm">Monthly Commission</p>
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
                      {calculateTotalPackages(employee.id)}
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Commission</th>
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
    </div>
  );
};