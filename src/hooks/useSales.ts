import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { notifySale } from '../lib/discord';
import type { Sale, MenuItem } from '../types';

export function useSales() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      setLoading(true);
      const { data: salesData, error: salesError } = await supabase
        .from('sales')
        .select(`
          *,
          employee:employees(*),
          items:sale_items(
            *,
            menuItem:menu_items(*)
          )
        `)
        .order('created_at', { ascending: false });
      
      if (salesError) throw salesError;

      const transformedSales: Sale[] = salesData.map(sale => ({
        id: sale.id,
        employeeId: sale.employee_id,
        total: sale.total,
        timestamp: sale.created_at,
        commission: {
          employee: sale.commission_employee,
          restaurant: sale.commission_restaurant
        },
        commissionPaid: sale.commission_paid,
        items: sale.items.map((item: any) => ({
          menuItem: item.menuItem,
          quantity: item.quantity
        }))
      }));

      setSales(transformedSales);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching sales:', err);
    } finally {
      setLoading(false);
    }
  };

  const addSale = async (sale: Omit<Sale, 'id'>) => {
    try {
      // Get employee name for notification
      const { data: employeeData } = await supabase
        .from('employees')
        .select('name')
        .eq('id', sale.employeeId)
        .single();

      // Insert the main sale record
      const { data: saleData, error: saleError } = await supabase
        .from('sales')
        .insert([{
          employee_id: sale.employeeId,
          total: sale.total,
          commission_employee: sale.commission.employee,
          commission_restaurant: sale.commission.restaurant,
          commission_paid: false
        }])
        .select()
        .single();

      if (saleError) throw saleError;

      // Insert sale items
      const saleItems = sale.items.map(item => ({
        sale_id: saleData.id,
        menu_item_id: item.menuItem.id,
        quantity: item.quantity,
        price_at_time: item.menuItem.price
      }));

      const { error: itemsError } = await supabase
        .from('sale_items')
        .insert(saleItems);

      if (itemsError) throw itemsError;

      // Send Discord notification
      if (employeeData) {
        await notifySale(
          { ...sale, id: saleData.id },
          employeeData.name
        );
      }

      // Fetch the complete sale data with relations
      await fetchSales();
      
      return saleData;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error adding sale:', err);
      throw err;
    }
  };

  const updateSale = async (sale: Sale) => {
    try {
      const { data, error } = await supabase
        .from('sales')
        .update({
          total: sale.total,
          commission_employee: sale.commission.employee,
          commission_restaurant: sale.commission.restaurant,
          commission_paid: sale.commissionPaid,
          created_at: sale.timestamp
        })
        .eq('id', sale.id)
        .select()
        .single();

      if (error) throw error;
      
      // Refresh the sales data
      await fetchSales();
      
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error updating sale:', err);
      throw err;
    }
  };

  const deleteSale = async (saleId: string) => {
    try {
      // Delete sale items first (cascade will handle this automatically)
      const { error } = await supabase
        .from('sales')
        .delete()
        .eq('id', saleId);

      if (error) throw error;

      // Refresh the sales data
      await fetchSales();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error deleting sale:', err);
      throw err;
    }
  };

  return { sales, addSale, updateSale, deleteSale, error, loading };
}