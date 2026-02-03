import { useState, useEffect } from 'react';
import { BarChart3, Users, MousePointer, MessageCircle, Eye, Calendar, Package, Tag, CreditCard, Sticker, MoreHorizontal, Smartphone, Monitor, Tablet } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface AnalyticsData {
  totalVisits: number;
  uniqueVisitors: number;
  totalClicks: number;
  whatsappClicks: number;
  dailyVisits: { date: string; count: number }[];
  categoryClicks: { name: string; count: number }[];
}

export function AnalyticsManager() {
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalVisits: 0,
    uniqueVisitors: 0,
    totalClicks: 0,
    whatsappClicks: 0,
    dailyVisits: [],
    categoryClicks: [],
  });
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'7' | '30' | '90'>('30');
  const [activeTab, setActiveTab] = useState<'overview' | 'sections' | 'traffic'>('overview');

  useEffect(() => {
    loadAnalytics();
  }, [period]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const daysAgo = parseInt(period);
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - daysAgo);

      const [eventsResult, categoriesResult] = await Promise.all([
        supabase
          .from('analytics_events')
          .select('*')
          .gte('created_at', startDate.toISOString()),
        supabase
          .from('categories')
          .select('id, name')
          .order('name')
      ]);

      const events = eventsResult.data || [];
      const categories = categoriesResult.data || [];

      const pageViews = events.filter(e => e.event_type === 'page_view');
      const uniqueSessions = new Set(pageViews.map(e => e.session_id));
      const clicks = events.filter(e =>
        e.event_type === 'product_click' ||
        e.event_type === 'category_view' ||
        e.event_type === 'cart_action'
      );
      const whatsapp = events.filter(e => e.event_type === 'whatsapp_click');

      const dailyMap = new Map<string, number>();
      for (let i = 0; i < daysAgo; i++) {
        const date = new Date();
        date.setDate(date.getDate() - (daysAgo - i - 1));
        const dateStr = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        dailyMap.set(dateStr, 0);
      }

      pageViews.forEach(event => {
        const date = new Date(event.created_at);
        const dateStr = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        dailyMap.set(dateStr, (dailyMap.get(dateStr) || 0) + 1);
      });

      const dailyVisits = Array.from(dailyMap.entries()).map(([date, count]) => ({
        date,
        count,
      }));

      const categoryViews = events.filter(e => e.event_type === 'category_view');
      const categoryClicksMap = new Map<string, number>();
      categoryViews.forEach(event => {
        const categoryName = event.metadata?.category_name || 'Outros';
        categoryClicksMap.set(categoryName, (categoryClicksMap.get(categoryName) || 0) + 1);
      });

      const categoryClicks = categories.map(category => ({
        name: category.name,
        count: categoryClicksMap.get(category.name) || 0
      })).sort((a, b) => b.count - a.count);

      setAnalytics({
        totalVisits: pageViews.length,
        uniqueVisitors: uniqueSessions.size,
        totalClicks: clicks.length,
        whatsappClicks: whatsapp.length,
        dailyVisits,
        categoryClicks,
      });
    } catch (error) {
      console.error('Error loading analytics:', error);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const maxVisits = Math.max(...analytics.dailyVisits.map(d => d.count), 1);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Métricas do Catálogo</h2>
        <p className="text-gray-600 dark:text-gray-400">Acompanhe o desempenho do seu catálogo</p>
      </div>

      <div className="flex items-center gap-2">
        <Calendar className="w-5 h-5 text-gray-500" />
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as '7' | '30' | '90')}
          className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 text-gray-900 dark:text-white"
        >
          <option value="7">Últimos 7 dias</option>
          <option value="30">Últimos 30 dias</option>
          <option value="90">Últimos 90 dias</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Eye className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {analytics.totalVisits}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Visitas</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-500">Total de acessos ao catálogo</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <Users className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {analytics.uniqueVisitors}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Visitantes Únicos</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-500">Pessoas diferentes</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <MousePointer className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {analytics.totalClicks}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Clicks</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-500">Interações com o catálogo</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
              <MessageCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {analytics.whatsappClicks}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">WhatsApp</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-500">Clicks no botão WhatsApp</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <div className="flex gap-4 px-6 pt-4">
            <button
              onClick={() => setActiveTab('overview')}
              className={`pb-3 px-2 font-medium transition-colors relative ${
                activeTab === 'overview'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Visão Geral
              {activeTab === 'overview' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab('sections')}
              className={`pb-3 px-2 font-medium transition-colors relative ${
                activeTab === 'sections'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Seções
              {activeTab === 'sections' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab('traffic')}
              className={`pb-3 px-2 font-medium transition-colors relative ${
                activeTab === 'traffic'
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Tráfego
              {activeTab === 'traffic' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"></div>
              )}
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-6">Visitas por Dia</h3>
              {analytics.dailyVisits.length === 0 ? (
                <div className="text-center py-12">
                  <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 dark:text-gray-400">Nenhuma visita registrada</p>
                </div>
              ) : (
                <div className="relative">
                  <svg
                    viewBox="0 0 1200 300"
                    className="w-full"
                    style={{ maxHeight: '300px' }}
                  >
                    <defs>
                      <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#fbbf24" />
                      </linearGradient>
                    </defs>

                    {(() => {
                      const maxValue = Math.max(...analytics.dailyVisits.map(d => d.count), 1);
                      const padding = { top: 20, right: 40, bottom: 40, left: 40 };
                      const chartWidth = 1200 - padding.left - padding.right;
                      const chartHeight = 300 - padding.top - padding.bottom;
                      const points = analytics.dailyVisits.map((day, index) => {
                        const x = padding.left + (index / (analytics.dailyVisits.length - 1)) * chartWidth;
                        const y = padding.top + chartHeight - (day.count / maxValue) * chartHeight;
                        return { x, y, count: day.count, date: day.date };
                      });

                      const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

                      const yAxisSteps = 4;
                      const yAxisLabels = Array.from({ length: yAxisSteps + 1 }, (_, i) => {
                        const value = Math.round((maxValue / yAxisSteps) * i);
                        const y = padding.top + chartHeight - (value / maxValue) * chartHeight;
                        return { value, y };
                      });

                      return (
                        <>
                          {yAxisLabels.map((label, i) => (
                            <g key={i}>
                              <line
                                x1={padding.left}
                                y1={label.y}
                                x2={1200 - padding.right}
                                y2={label.y}
                                stroke="currentColor"
                                strokeWidth="1"
                                className="text-gray-200 dark:text-gray-700"
                                opacity="0.5"
                              />
                              <text
                                x={padding.left - 10}
                                y={label.y + 4}
                                textAnchor="end"
                                className="text-xs fill-gray-500 dark:fill-gray-400"
                              >
                                {label.value}
                              </text>
                            </g>
                          ))}

                          <path
                            d={pathD}
                            fill="none"
                            stroke="url(#lineGradient)"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />

                          {points.map((point, index) => (
                            <g key={index}>
                              <circle
                                cx={point.x}
                                cy={point.y}
                                r="5"
                                fill="#f59e0b"
                                className="cursor-pointer hover:r-7 transition-all"
                              />
                              {point.count > 0 && (
                                <circle
                                  cx={point.x}
                                  cy={point.y}
                                  r="3"
                                  fill="white"
                                />
                              )}
                            </g>
                          ))}

                          {points.map((point, index) => {
                            if (index % Math.ceil(points.length / 15) === 0 || index === points.length - 1) {
                              return (
                                <text
                                  key={index}
                                  x={point.x}
                                  y={300 - 10}
                                  textAnchor="middle"
                                  className="text-xs fill-gray-500 dark:fill-gray-400"
                                >
                                  {point.date}
                                </text>
                              );
                            }
                            return null;
                          })}
                        </>
                      );
                    })()}
                  </svg>
                </div>
              )}
            </div>
          )}

          {activeTab === 'sections' && (
            <div className="space-y-8">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Navegação por Seções</h3>
                {analytics.categoryClicks.length === 0 ? (
                  <div className="text-center py-12">
                    <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500 dark:text-gray-400">Nenhuma categoria cadastrada</p>
                  </div>
                ) : (
                  <>
                    <div className="divide-y divide-gray-200 dark:divide-gray-700">
                      {analytics.categoryClicks.map((section) => {
                        const getSectionIcon = (name: string) => {
                          const nameLower = name.toLowerCase();
                          if (nameLower.includes('kit')) return Package;
                          if (nameLower.includes('tag')) return Tag;
                          if (nameLower.includes('cart') || nameLower.includes('cartão')) return CreditCard;
                          if (nameLower.includes('adesivo') || nameLower.includes('sticker')) return Sticker;
                          return MoreHorizontal;
                        };

                        const Icon = getSectionIcon(section.name);
                        const totalClicks = analytics.categoryClicks.reduce((sum, c) => sum + c.count, 0);
                        const percentage = totalClicks > 0
                          ? Math.round((section.count / totalClicks) * 100)
                          : 0;

                        return (
                          <div
                            key={section.name}
                            className="flex items-center justify-between py-4 first:pt-0"
                          >
                            <div className="flex items-center gap-3">
                              <Icon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                              <span className="text-gray-900 dark:text-white font-medium">
                                {section.name}
                              </span>
                            </div>
                            <span className="text-gray-500 dark:text-gray-400 text-sm">
                              {section.count} clicks ({percentage}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    {analytics.categoryClicks.every(c => c.count === 0) && (
                      <p className="text-center text-gray-500 dark:text-gray-400 text-sm mt-6">
                        Nenhum click registrado nas seções
                      </p>
                    )}
                  </>
                )}
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Distribuição por Seção</h3>
                {analytics.categoryClicks.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-500 dark:text-gray-400">Nenhuma categoria cadastrada</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {analytics.categoryClicks.map((category) => {
                      const totalCategoryClicks = analytics.categoryClicks.reduce((sum, c) => sum + c.count, 0);
                      const percentage = totalCategoryClicks > 0
                        ? Math.round((category.count / totalCategoryClicks) * 100)
                        : 0;

                      return (
                        <div
                          key={category.name}
                          className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
                        >
                          <p className="text-2xl font-bold text-gray-900 dark:text-white">{percentage}%</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{category.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                            {category.count} clicks
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'traffic' && (
            <div className="space-y-8">
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-6">Origem do Tráfego</h3>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                      <span className="text-gray-900 dark:text-white font-medium">Direct</span>
                      <span className="text-gray-500 dark:text-gray-400 text-sm ml-auto">
                        {analytics.totalVisits} (100%)
                      </span>
                    </div>
                  </div>
                  <div className="ml-12">
                    <svg width="160" height="160" viewBox="0 0 160 160" className="transform -rotate-90">
                      <circle
                        cx="80"
                        cy="80"
                        r="60"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="24"
                        className="text-gray-200 dark:text-gray-700"
                      />
                      <circle
                        cx="80"
                        cy="80"
                        r="60"
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="24"
                        strokeDasharray={`${2 * Math.PI * 60 * 1} ${2 * Math.PI * 60 * 0}`}
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-6">Dispositivos</h3>
                <div className="grid grid-cols-3 gap-4">
                  {(() => {
                    const totalVisits = analytics.totalVisits || 1;
                    const devices = [
                      { name: 'Mobile', count: 0, icon: Smartphone },
                      { name: 'Desktop', count: analytics.totalVisits, icon: Monitor },
                      { name: 'Tablet', count: 0, icon: Tablet }
                    ];

                    return devices.map((device) => {
                      const percentage = totalVisits > 0
                        ? Math.round((device.count / totalVisits) * 100)
                        : 0;
                      const Icon = device.icon;

                      return (
                        <div
                          key={device.name}
                          className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 text-center"
                        >
                          <Icon className="w-8 h-8 text-gray-400 dark:text-gray-500 mx-auto mb-3" />
                          <p className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                            {percentage}%
                          </p>
                          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                            {device.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-500">
                            {device.count} visitas
                          </p>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
