import React, { useState } from 'react';
import { Employee, Position } from '../types';
import { UserPlus, Users, Search, Edit2 } from 'lucide-react';

interface EmployeeManagementProps {
  employees: Employee[];
  onAddEmployee: (employee: Omit<Employee, 'id' | 'salesCount' | 'totalCommission'>) => void;
  onUpdateEmployee: (id: string, updates: Partial<Employee>) => void;
}

export const EmployeeManagement: React.FC<EmployeeManagementProps> = ({
  employees,
  onAddEmployee,
  onUpdateEmployee,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    position: 'Training' as Position,
    hireDate: new Date().toISOString().split('T')[0],
  });
  const [editEmployee, setEditEmployee] = useState<Partial<Employee>>({});

  const positions: Position[] = ['Training', 'Crew', 'Supervisor', 'Manager', 'Owner'];

  const calculateWorkDuration = (hireDate: string) => {
    const hire = new Date(hireDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - hire.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const years = Math.floor(diffDays / 365);
    const months = Math.floor((diffDays % 365) / 30);
    const days = diffDays % 30;

    return {
      years,
      months,
      days,
      text: `${years > 0 ? `${years}y ` : ''}${months > 0 ? `${months}m ` : ''}${days}d`,
    };
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmployee.name || !newEmployee.position || !newEmployee.hireDate) {
      alert('Please fill in all required fields');
      return;
    }

    onAddEmployee({
      name: newEmployee.name,
      position: newEmployee.position,
      hireDate: new Date(newEmployee.hireDate).toISOString(),
      status: 'active',
    });
    setShowAddForm(false);
    setNewEmployee({ name: '', position: 'Training', hireDate: new Date().toISOString().split('T')[0] });
  };

  const handleEditEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showEditForm || !editEmployee.name || !editEmployee.position) {
      alert('Please fill in all required fields');
      return;
    }

    onUpdateEmployee(showEditForm, {
      name: editEmployee.name,
      position: editEmployee.position,
      hireDate: editEmployee.hireDate,
      status: editEmployee.status,
    });
    setShowEditForm(null);
    setEditEmployee({});
  };

  const startEdit = (employee: Employee) => {
    setEditEmployee({
      name: employee.name,
      position: employee.position,
      hireDate: new Date(employee.hireDate).toISOString().split('T')[0],
      status: employee.status,
    });
    setShowEditForm(employee.id);
  };

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4">
      <div className="bg-white rounded-lg shadow p-4">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Users className="w-6 h-6" />
            Employee Management
          </h2>
          <div className="flex flex-col sm:flex-row w-full md:w-auto gap-4">
            <div className="relative flex-grow sm:max-w-xs">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search employees..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:border-green-500 focus:ring-green-500"
              />
            </div>
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <UserPlus className="w-4 h-4" />
              Tambah Karyawan
            </button>
          </div>
        </div>

        {/* Add Employee Form */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-bold mb-4">Tambah Karyawan Baru</h3>
              <form onSubmit={handleAddEmployee} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Nama</label>
                  <input
                    type="text"
                    value={newEmployee.name}
                    onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Posisi</label>
                  <select
                    value={newEmployee.position}
                    onChange={(e) => setNewEmployee({ ...newEmployee, position: e.target.value as Position })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                  >
                    {positions.map((pos) => (
                      <option key={pos} value={pos}>{pos}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Tanggal Bergabung</label>
                  <input
                    type="date"
                    value={newEmployee.hireDate}
                    onChange={(e) => setNewEmployee({ ...newEmployee, hireDate: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                    required
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                  >
                    Batalkan
                  </button>
                  <button
                    type="submit"
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                  >
                    Tambahkan Karyawan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Employee Form */}
        {showEditForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-bold mb-4">Ubah Detail</h3>
              <form onSubmit={handleEditEmployee} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Nama</label>
                  <input
                    type="text"
                    value={editEmployee.name || ''}
                    onChange={(e) => setEditEmployee({ ...editEmployee, name: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Posisi</label>
                  <select
                    value={editEmployee.position || ''}
                    onChange={(e) => setEditEmployee({ ...editEmployee, position: e.target.value as Position })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                  >
                    {positions.map((pos) => (
                      <option key={pos} value={pos}>{pos}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Bergabung Sejak</label>
                  <input
                    type="date"
                    value={editEmployee.hireDate || ''}
                    onChange={(e) => setEditEmployee({ ...editEmployee, hireDate: e.target.value })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select
                    value={editEmployee.status || 'active'}
                    onChange={(e) => setEditEmployee({ ...editEmployee, status: e.target.value as Employee['status'] })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500"
                  >
                    <option value="active">Aktif</option>
                    <option value="on-leave">Sedang Cuti</option>
                    <option value="terminated">Dipecat</option>
                    <option value="resigned">Mengundurkan Diri</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowEditForm(null)}
                    className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                  >
                    Batalkan
                  </button>
                  <button
                    type="submit"
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Employee List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEmployees.map((employee) => (
            <div key={employee.id} className="bg-white border rounded-lg p-4 shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{employee.name}</h3>
                  <p className="text-sm text-gray-500">{employee.id}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    employee.status === 'active' ? 'bg-green-100 text-green-800' :
                    employee.status === 'on-leave' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {employee.status}
                  </span>
                  <button
                    onClick={() => startEdit(employee)}
                    className="p-1 hover:bg-gray-100 rounded-full"
                    title="Edit employee"
                  >
                    <Edit2 className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Posisi:</span>
                  <span className="font-medium">{employee.position}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Lama Kerja:</span>
                  <span className="font-medium">{calculateWorkDuration(employee.hireDate).text}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Penjualan:</span>
                  <span className="font-medium">{employee.salesCount}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Komisi:</span>
                  <span className="font-medium">Rp {employee.totalCommission.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}

          {filteredEmployees.length === 0 && (
            <div className="text-center py-8 text-gray-500 col-span-full">
              No employees found matching your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};