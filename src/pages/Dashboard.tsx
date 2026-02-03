import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { supabase } from '../lib/supabase';
import {
  LayoutDashboard,
  Package,
  FolderOpen,
  ShoppingCart,
  TrendingUp,
  Eye,
  LogOut,
  Menu,
  X,
  Palette,
  BarChart3,
  Briefcase,
  CreditCard,
  Plug,
  Users,
  Settings,
  Download,
  Sun,
  Moon,
  Store
} from 'lucide-react';
import { ProductsManager } from '../components/admin/ProductsManager';
import { CategoriesManager } from '../components/admin/CategoriesManager';
import { OrdersManager } from '../components/admin/OrdersManager';
import { DashboardHome } from '../components/admin/DashboardHome';
import { AppearanceManager } from '../components/admin/AppearanceManager';
import { AnalyticsManager } from '../components/admin/AnalyticsManager';
import { ManagementHub } from '../components/admin/ManagementHub';
import { PaymentMethodsManager } from '../components/admin/PaymentMethodsManager';
import { IntegrationsManager } from '../components/admin/IntegrationsManager';
import { EmployeesManager } from '../components/admin/EmployeesManager';
import { SettingsManager } from '../components/admin/SettingsManager';
import { ExportManager } from '../components/admin/ExportManager';

type Page = 'home' | 'products' | 'categories' | 'orders' | 'appearance' | 'payments' | 'integrations' | 'employees' | 'settings' | 'analytics' | 'management' | 'export';

export function Dashboard() {
  const { signOut, user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCategories: 0,
    totalOrders: 0,
    totalViews: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const [products, categories, orders, views] = await Promise.all([
      supabase.from('products').select('*', { count: 'exact', head: true }),
      supabase.from('categories').select('*', { count: 'exact', head: true }),
      supabase.from('orders').select('*', { count: 'exact', head: true }),
      supabase.from('product_views').select('*', { count: 'exact', head: true }),
    ]);

    setStats({
      totalProducts: products.count || 0,
      totalCategories: categories.count || 0,
      totalOrders: orders.count || 0,
      totalViews: views.count || 0,
    });
  };

  const menuItems = [
    { id: 'home' as Page, label: 'Visão Geral', icon: LayoutDashboard },
    { id: 'management' as Page, label: 'Gestão', icon: Briefcase },
    { id: 'products' as Page, label: 'Produtos', icon: Package },
    { id: 'categories' as Page, label: 'Categorias', icon: FolderOpen },
    { id: 'orders' as Page, label: 'Pedidos', icon: ShoppingCart },
    { id: 'analytics' as Page, label: 'Métricas', icon: BarChart3 },
    { id: 'export' as Page, label: 'Exportar', icon: Download },
    { id: 'appearance' as Page, label: 'Aparência', icon: Palette },
    { id: 'payments' as Page, label: 'Pagamentos', icon: CreditCard },
    { id: 'integrations' as Page, label: 'Integrações', icon: Plug },
    { id: 'employees' as Page, label: 'Funcionários', icon: Users },
    { id: 'settings' as Page, label: 'Configurações', icon: Settings },
  ];

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <DashboardHome stats={stats} onRefresh={loadStats} />;
      case 'analytics':
        return <AnalyticsManager />;
      case 'export':
        return <ExportManager />;
      case 'management':
        return <ManagementHub />;
      case 'products':
        return <ProductsManager onUpdate={loadStats} />;
      case 'categories':
        return <CategoriesManager onUpdate={loadStats} />;
      case 'orders':
        return <OrdersManager onUpdate={loadStats} />;
      case 'appearance':
        return <AppearanceManager />;
      case 'payments':
        return <PaymentMethodsManager />;
      case 'integrations':
        return <IntegrationsManager />;
      case 'employees':
        return <EmployeesManager />;
      case 'settings':
        return <SettingsManager />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transform transition-transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">CP</span>
                </div>
                <div>
                  <h2 className="font-bold text-gray-900 dark:text-white">Admin</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Dashboard</p>
                </div>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentPage(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t border-gray-200 dark:border-gray-800">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-3">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Logado como</p>
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                {user?.email}
              </p>
            </div>
            <button
              onClick={signOut}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Sair
            </button>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col min-h-screen">
        <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-30">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              >
                <Menu className="w-6 h-6" />
              </button>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                {menuItems.find((item) => item.id === currentPage)?.label}
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Package className="w-4 h-4" />
                  <span>{stats.totalProducts}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <ShoppingCart className="w-4 h-4" />
                  <span>{stats.totalOrders}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Eye className="w-4 h-4" />
                  <span>{stats.totalViews}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.location.hash = ''}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                  title="Ver Catálogo"
                >
                  <Store className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                </button>

                <button
                  onClick={toggleTheme}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                  title={theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
                >
                  {theme === 'dark' ? (
                    <Sun className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                  ) : (
                    <Moon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
