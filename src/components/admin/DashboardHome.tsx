import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Package, ShoppingCart, FolderOpen, Eye, TrendingUp, DollarSign } from 'lucide-react';

interface DashboardHomeProps {
  stats: {
    totalProducts: number;
    totalCategories: number;
    totalOrders: number;
    totalViews: number;
  };
  onRefresh: () => void;
}

export function DashboardHome({ stats, onRefresh }: DashboardHomeProps) {
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    const { data: products } = await supabase
      .from('products')
      .select('*')
      .order('view_count', { ascending: false })
      .limit(5);

    const { data: orders } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);

    const { data: allOrders } = await supabase
      .from('orders')
      .select('total');

    const revenue = allOrders?.reduce((sum, order) => sum + Number(order.total), 0) || 0;

    setTopProducts(products || []);
    setRecentOrders(orders || []);
    setTotalRevenue(revenue);
  };

  const statCards = [
    { label: 'Total Produtos', value: stats.totalProducts, icon: Package, color: 'blue' },
    { label: 'Total Categorias', value: stats.totalCategories, icon: FolderOpen, color: 'purple' },
    { label: 'Total Pedidos', value: stats.totalOrders, icon: ShoppingCart, color: 'green' },
    { label: 'Total Visualizações', value: stats.totalViews, icon: Eye, color: 'orange' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 bg-${stat.color}-100 dark:bg-${stat.color}-900/20 rounded-lg`}>
                  <Icon className={`w-6 h-6 text-${stat.color}-600 dark:text-${stat.color}-400`} />
                </div>
                <TrendingUp className="w-5 h-5 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                {stat.value.toLocaleString()}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
            <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <h3 className="text-sm text-gray-600 dark:text-gray-400">Receita Total</h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              R$ {totalRevenue.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            Produtos Mais Visualizados
          </h3>
          <div className="space-y-3">
            {topProducts.map((product, index) => (
              <div
                key={product.id}
                className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                  {index + 1}
                </div>
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-12 h-12 object-cover rounded-lg"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white truncate">
                    {product.name}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {product.view_count} visualizações
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            Pedidos Recentes
          </h3>
          <div className="space-y-3">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {order.customer_name}
                  </p>
                  <span className="px-2 py-1 text-xs font-semibold bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded">
                    {order.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <p className="text-gray-600 dark:text-gray-400">{order.customer_phone}</p>
                  <p className="font-bold text-green-600 dark:text-green-400">
                    R$ {Number(order.total).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
