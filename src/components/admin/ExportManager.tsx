import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Download, Copy, Check, FileImage, FileText, Link as LinkIcon } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  icon?: string;
  slug: string;
}

interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  image_url?: string;
  category_id: string;
}

export function ExportManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [categoriesResult, settingsResult] = await Promise.all([
        supabase.from('categories').select('*').order('name'),
        supabase.from('store_settings').select('*').maybeSingle()
      ]);

      if (categoriesResult.data) {
        setCategories(categoriesResult.data);
      }

      if (settingsResult.data) {
        setSettings(settingsResult.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryUrl = (categorySlug: string) => {
    if (!settings?.store_slug) return '';
    return `cataloglab.com.br/${settings.store_slug}?category=${categorySlug}`;
  };

  const copyToClipboard = async (text: string, categoryId: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLink(categoryId);
      setTimeout(() => setCopiedLink(null), 2000);
    } catch (error) {
      console.error('Error copying to clipboard:', error);
    }
  };

  const handleExportJPG = async (categorySlug: string) => {
    const category = categories.find(c => c.slug === categorySlug);
    if (!category) return;

    try {
      const { data: products } = await supabase
        .from('products')
        .select('*')
        .eq('category_id', category.id)
        .order('name');

      if (!products || products.length === 0) {
        alert('Nenhum produto encontrado nesta categoria');
        return;
      }

      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      const itemHeight = 150;
      const headerHeight = 120;
      canvas.height = headerHeight + (products.length * itemHeight) + 80;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#1f2937';
      ctx.font = 'bold 48px Arial';
      ctx.fillText(category.name, 40, 70);

      ctx.fillStyle = '#6b7280';
      ctx.font = '24px Arial';
      ctx.fillText(`${products.length} produtos`, 40, 105);

      let yPos = headerHeight + 40;

      products.forEach((product: any) => {
        ctx.fillStyle = '#f3f4f6';
        ctx.fillRect(40, yPos - 30, canvas.width - 80, itemHeight - 20);

        ctx.fillStyle = '#111827';
        ctx.font = 'bold 28px Arial';
        ctx.fillText(product.name, 60, yPos);

        if (product.description) {
          ctx.fillStyle = '#6b7280';
          ctx.font = '20px Arial';
          const maxWidth = 700;
          const desc = product.description.length > 60
            ? product.description.substring(0, 60) + '...'
            : product.description;
          ctx.fillText(desc, 60, yPos + 35);
        }

        ctx.fillStyle = '#059669';
        ctx.font = 'bold 32px Arial';
        const price = `R$ ${product.price.toFixed(2).replace('.', ',')}`;
        ctx.fillText(price, canvas.width - 260, yPos + 10);

        yPos += itemHeight;
      });

      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `${categorySlug}-catalogo.jpg`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
      }, 'image/jpeg', 0.95);
    } catch (error) {
      console.error('Error exporting JPG:', error);
      alert('Erro ao exportar JPG. Tente novamente.');
    }
  };

  const handleExportPDF = async (categorySlug: string) => {
    const category = categories.find(c => c.slug === categorySlug);
    if (!category) return;

    try {
      const { data: products } = await supabase
        .from('products')
        .select('*')
        .eq('category_id', category.id)
        .order('name');

      if (!products || products.length === 0) {
        alert('Nenhum produto encontrado nesta categoria');
        return;
      }

      const storeName = settings?.store_name || 'Catálogo';

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>${category.name} - ${storeName}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: Arial, sans-serif;
              padding: 40px;
              background: white;
            }
            .header {
              margin-bottom: 40px;
              padding-bottom: 20px;
              border-bottom: 3px solid #2563eb;
            }
            .header h1 {
              font-size: 36px;
              color: #1f2937;
              margin-bottom: 10px;
            }
            .header p {
              font-size: 18px;
              color: #6b7280;
            }
            .product {
              margin-bottom: 30px;
              padding: 20px;
              background: #f9fafb;
              border-radius: 8px;
              border-left: 4px solid #2563eb;
              page-break-inside: avoid;
            }
            .product h2 {
              font-size: 24px;
              color: #111827;
              margin-bottom: 8px;
            }
            .product .description {
              font-size: 16px;
              color: #6b7280;
              margin-bottom: 12px;
              line-height: 1.5;
            }
            .product .price {
              font-size: 28px;
              color: #059669;
              font-weight: bold;
            }
            .footer {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 2px solid #e5e7eb;
              text-align: center;
              color: #9ca3af;
              font-size: 14px;
            }
            @media print {
              body { padding: 20px; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${category.name}</h1>
            <p>${storeName} • ${products.length} produtos</p>
          </div>
          ${products.map((product: any) => `
            <div class="product">
              <h2>${product.name}</h2>
              ${product.description ? `<div class="description">${product.description}</div>` : ''}
              <div class="price">R$ ${product.price.toFixed(2).replace('.', ',')}</div>
            </div>
          `).join('')}
          <div class="footer">
            ${storeName} - Gerado em ${new Date().toLocaleDateString('pt-BR')}
          </div>
        </body>
        </html>
      `;

      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);

      const printWindow = window.open(url, '_blank');
      if (!printWindow) {
        alert('Por favor, permita pop-ups para exportar PDF');
        URL.revokeObjectURL(url);
        return;
      }

      printWindow.onload = () => {
        setTimeout(() => {
          printWindow.print();
          setTimeout(() => {
            URL.revokeObjectURL(url);
          }, 1000);
        }, 500);
      };
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Erro ao exportar PDF. Tente novamente.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Exportar Catálogo
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Exporte seções do seu catálogo em JPG ou PDF, ou copie links individuais para compartilhar.
          </p>
        </div>

        <div className="space-y-4">
          {categories.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              Nenhuma categoria cadastrada
            </div>
          ) : (
            categories.map((category) => {
              const categoryUrl = getCategoryUrl(category.slug);
              const isCopied = copiedLink === category.id;

              return (
                <div
                  key={category.id}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {category.icon && (
                        <span className="text-2xl flex-shrink-0">{category.icon}</span>
                      )}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {category.name}
                        </h3>
                        {categoryUrl && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                            {categoryUrl}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleExportJPG(category.slug)}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        title="Exportar como JPG"
                      >
                        <FileImage className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      </button>

                      <button
                        onClick={() => handleExportPDF(category.slug)}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        title="Exportar como PDF"
                      >
                        <FileText className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                      </button>

                      {categoryUrl && (
                        <button
                          onClick={() => copyToClipboard(categoryUrl, category.id)}
                          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                          title="Copiar link"
                        >
                          {isCopied ? (
                            <Check className="w-5 h-5 text-green-600" />
                          ) : (
                            <LinkIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {categories.length > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Download className="w-4 h-4" />
              <span>
                Clique nos ícones para exportar ou compartilhar cada categoria
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
