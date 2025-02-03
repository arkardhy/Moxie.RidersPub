import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { MenuItem } from '../types';

export function useMenuItems() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .order('name');
      
      if (error) throw error;
      setMenuItems(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const updateStock = async (itemId: string, newStock: number) => {
    try {
      const { data, error } = await supabase
        .from('menu_items')
        .update({ stock: newStock })
        .eq('id', itemId)
        .select()
        .single();

      if (error) throw error;
      setMenuItems(menuItems.map(item => item.id === itemId ? { ...item, stock: newStock } : item));
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      throw err;
    }
  };

  return { menuItems, updateStock, error };
}