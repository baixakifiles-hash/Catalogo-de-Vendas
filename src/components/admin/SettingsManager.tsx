import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Store, Link, Copy, Check, Upload, Settings as SettingsIcon, Instagram, Phone } from 'lucide-react';

interface StoreSettings {
  id: string;
  store_name: string;
  catalog_subtitle: string;
  store_slug: string;
  whatsapp: string | null;
  instagram: string | null;
  created_at: string;
  updated_at: string;
}

export function SettingsManager() {
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);

  const [formData, setFormData] = useState({
    store_name: '',
    catalog_subtitle: '',
    store_slug: '',
    whatsapp: '',
    instagram: '',
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('store_settings')
        .select('*')
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setSettings(data);
        setFormData({
          store_name: data.store_name,
          catalog_subtitle: data.catalog_subtitle || '',
          store_slug: data.store_slug,
          whatsapp: data.whatsapp || '',
          instagram: data.instagram || '',
        });
      } else {
        const defaultSlug = 'loja' + Math.random().toString(36).substring(2, 9);
        setFormData(prev => ({ ...prev, store_slug: defaultSlug }));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.store_name || !formData.store_slug) {
      alert('Preencha os campos obrigatórios');
      return;
    }

    try {
      setSaving(true);

      const settingsData = {
        store_name: formData.store_name,
        catalog_subtitle: formData.catalog_subtitle,
        store_slug: formData.store_slug,
        whatsapp: formData.whatsapp || null,
        instagram: formData.instagram,
        updated_at: new Date().toISOString(),
      };

      if (settings) {
        const { error } = await supabase
          .from('store_settings')
          .update(settingsData)
          .eq('id', settings.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('store_settings')
          .insert(settingsData);

        if (error) throw error;
      }

      await loadSettings();
      alert('Configurações salvas com sucesso!');
    } catch (error: any) {
      console.error('Error saving settings:', error);
      if (error.code === '23505') {
        alert('Este slug já está em uso. Escolha outro.');
      } else {
        alert('Erro ao salvar configurações');
      }
    } finally {
      setSaving(false);
    }
  };

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLink(type);
      setTimeout(() => setCopiedLink(null), 2000);
    } catch (error) {
      console.error('Error copying to clipboard:', error);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/json') {
      setImportFile(file);
    } else {
      alert('Por favor, selecione um arquivo JSON válido');
    }
  };

  const handleImportCatalog = async () => {
    if (!importFile) {
      alert('Selecione um arquivo JSON para importar');
      return;
    }

    try {
      setImporting(true);

      const fileContent = await importFile.text();
      const catalogData = JSON.parse(fileContent);

      if (!Array.isArray(catalogData.products)) {
        throw new Error('Formato de arquivo inválido. Esperado: { products: [...] }');
      }

      const productsToImport = catalogData.products.map((product: any) => ({
        name: product.name || product.title,
        description: product.description || '',
        price: parseFloat(product.price) || 0,
        image_url: product.image_url || product.image || '',
        category: product.category || 'Importado',
        stock: product.stock !== undefined ? parseInt(product.stock) : null,
        featured: product.featured || false,
        active: product.active !== undefined ? product.active : true,
      }));

      const { data, error } = await supabase
        .from('products')
        .insert(productsToImport)
        .select();

      if (error) throw error;

      alert(`${data?.length || 0} produtos importados com sucesso!`);
      setImportFile(null);

      const fileInput = document.getElementById('catalog-import') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    } catch (error: any) {
      console.error('Error importing catalog:', error);
      alert('Erro ao importar catálogo: ' + (error.message || 'Verifique o formato do arquivo'));
    } finally {
      setImporting(false);
    }
  };

  const catalogUrl = `cataloglab.com.br/${formData.store_slug}`;
  const shortUrl = `ctlg.com.br/${formData.store_slug}`;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Configurações</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Informações gerais da sua loja
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-gray-200 dark:border-gray-700">
            <Store className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Dados da Loja</h2>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nome da Loja
            </label>
            <input
              type="text"
              value={formData.store_name}
              onChange={(e) => setFormData({ ...formData, store_name: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Mara"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Subtítulo do Catálogo
            </label>
            <input
              type="text"
              value={formData.catalog_subtitle}
              onChange={(e) => setFormData({ ...formData, catalog_subtitle: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Kits e Cartelas Personalizadas para Semijoias"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
              Aparece abaixo do logo no catálogo
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Link do seu catálogo
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={catalogUrl}
                readOnly
                className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300"
              />
              <button
                type="button"
                onClick={() => copyToClipboard(catalogUrl, 'main')}
                className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                {copiedLink === 'main' ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copiar
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
              Compartilhe este link com seus clientes: {catalogUrl}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Link curto
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={shortUrl}
                readOnly
                className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300"
              />
              <button
                type="button"
                onClick={() => copyToClipboard(shortUrl, 'short')}
                className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors flex items-center gap-2"
              >
                {copiedLink === 'short' ? (
                  <>
                    <Check className="w-4 h-4" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copiar
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
              Versão curta para compartilhar: {shortUrl}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-gray-200 dark:border-gray-700">
            <Phone className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Contato</h2>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              WhatsApp
            </label>
            <div className="flex items-center gap-2">
              <span className="px-3 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg border border-gray-300 dark:border-gray-600 font-medium">
                +55
              </span>
              <input
                type="tel"
                value={formData.whatsapp}
                onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value.replace(/\D/g, '') })}
                className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="19984309347"
                maxLength={11}
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
              Digite apenas DDD + número (ex: 71999513994)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Instagram
            </label>
            <div className="flex items-center gap-2">
              <span className="px-3 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg border border-gray-300 dark:border-gray-600 font-medium">
                @
              </span>
              <input
                type="text"
                value={formData.instagram}
                onChange={(e) => setFormData({ ...formData, instagram: e.target.value.replace('@', '') })}
                className="flex-1 px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="sualoja"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Salvando...
            </>
          ) : (
            <>
              <SettingsIcon className="w-4 h-4" />
              Salvar Configurações
            </>
          )}
        </button>
      </form>

      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 space-y-4">
        <div className="flex items-center gap-2 pb-4 border-b border-gray-200 dark:border-gray-700">
          <Upload className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Importar Catálogo</h2>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400">
          Adicione produtos ao seu catálogo a partir de um arquivo JSON exportado.
        </p>

        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center flex-shrink-0">
              <span className="text-blue-600 dark:text-blue-400 font-bold">i</span>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-200 mb-1">
                Importação aditiva
              </h3>
              <p className="text-sm text-blue-800 dark:text-blue-300">
                Os produtos importados serão adicionados ao seu catálogo. Nenhum produto existente será alterado ou removido.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <label
            htmlFor="catalog-import"
            className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-blue-500 dark:hover:border-blue-500 transition-colors cursor-pointer"
          >
            <Upload className="w-5 h-5 text-gray-500" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {importFile ? importFile.name : 'Selecionar arquivo JSON'}
            </span>
          </label>
          <input
            id="catalog-import"
            type="file"
            accept=".json"
            onChange={handleFileChange}
            className="hidden"
          />

          {importFile && (
            <button
              onClick={handleImportCatalog}
              disabled={importing}
              className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              {importing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Importando...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Importar Produtos
                </>
              )}
            </button>
          )}
        </div>

        <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 text-xs text-gray-600 dark:text-gray-400">
          <p className="font-semibold mb-2">Formato esperado do JSON:</p>
          <pre className="overflow-x-auto">
{`{
  "products": [
    {
      "name": "Nome do Produto",
      "description": "Descrição",
      "price": 99.90,
      "image_url": "https://...",
      "category": "Categoria",
      "stock": 10,
      "featured": false,
      "active": true
    }
  ]
}`}
          </pre>
        </div>
      </div>
    </div>
  );
}
