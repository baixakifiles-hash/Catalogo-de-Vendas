import { X } from 'lucide-react';
import { Category } from '../lib/database.types';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { trackCategoryView } from '../lib/analytics';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCategory: string;
  onCategorySelect: (categoryId: string) => void;
}

export function Sidebar({ isOpen, onClose, selectedCategory, onCategorySelect }: SidebarProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [productCounts, setProductCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    const { data: cats } = await supabase
      .from('categories')
      .select('*')
      .order('name');

    if (cats) {
      setCategories(cats);

      const counts: Record<string, number> = {};
      for (const cat of cats) {
        const { count } = await supabase
          .from('products')
          .select('*', { count: 'exact', head: true })
          .eq('category_id', cat.id);
        counts[cat.id] = count || 0;
      }
      setProductCounts(counts);
    }
  };

  const handleCategoryClick = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    if (category) {
      trackCategoryView(category.name);
    }
    onCategorySelect(categoryId);
    if (window.innerWidth < 1024) {
      onClose();
    }
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed lg:sticky top-0 left-0 h-screen w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 z-50
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-800 lg:hidden">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Categorias</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto h-[calc(100vh-4rem)] lg:h-screen">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 hidden lg:block">
            Categorias
          </h2>

          <div className="space-y-1">
            <button
              onClick={() => handleCategoryClick('')}
              className={`
                w-full text-left px-4 py-3 rounded-lg transition-colors flex items-center justify-between
                ${selectedCategory === ''
                  ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                }
              `}
            >
              <span>Todos os Produtos</span>
            </button>

            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryClick(category.id)}
                className={`
                  w-full text-left px-4 py-3 rounded-lg transition-colors flex items-center justify-between
                  ${selectedCategory === category.id
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }
                `}
              >
                <span>{category.name}</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {productCounts[category.id] || 0}
                </span>
              </button>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}
