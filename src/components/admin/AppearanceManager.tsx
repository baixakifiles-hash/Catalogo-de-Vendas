import { useState, useEffect } from 'react';
import { Upload, X, RotateCcw, Save, Image as ImageIcon, Palette, ChevronDown, FileText, Layout, Type, Link } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface AppearanceSettings {
  id: string;
  banner_images: string[];
  banner_1: string;
  banner_2: string;
  banner_3: string;
  banner_4: string;
  banner_5: string;
  banner_6: string;
  banner_1_url: string;
  banner_2_url: string;
  banner_3_url: string;
  banner_4_url: string;
  banner_5_url: string;
  banner_6_url: string;
  logo_url: string;
  pdf_logo_url: string;
  pdf_company_name: string;
  pdf_phone: string;
  pdf_address: string;
  pdf_cnpj: string;
  pdf_email: string;
  pdf_pix_key: string;
  catalog_theme: 'list' | 'cards';
  footer_delivery_text: string;
  footer_whatsapp_text: string;
  category_banner_title: string;
  category_banner_text: string;
  dark_primary_color: string;
  dark_accent_color: string;
  light_primary_color: string;
  light_accent_color: string;
}

type Section = 'banner' | 'logo' | 'pdf' | 'theme' | 'footer' | 'category_banner' | 'colors' | null;

const DEFAULT_SETTINGS = {
  footer_delivery_text: 'Entregamos para todo o Brasil',
  footer_whatsapp_text: 'Entre em contato pelo WhatsApp para fazer seu pedido!',
  category_banner_title: '✨ A ARTE É PERSONALIZADA DO JEITINHO QUE DESEJAR!',
  category_banner_text: 'Você escolhe: cores, logo, estilo, informações e o que mais desejar!\n⚠️ Os cortes são exatamente como na imagem e NÃO PODE MUDAR.\nDeseja outras tags? Monte seu kit. Nosso time irá lhe ajudar em cada detalhe.',
  dark_primary_color: '#d4a843',
  dark_accent_color: '#d4a843',
  light_primary_color: '#6b4c9a',
  light_accent_color: '#6b4c9a',
};

export function AppearanceManager() {
  const [settings, setSettings] = useState<AppearanceSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [expandedSection, setExpandedSection] = useState<Section>(null);
  const [uploadingBanner, setUploadingBanner] = useState<number | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const { data, error } = await supabase
      .from('appearance_settings')
      .select('*')
      .single();

    if (error) {
      console.error('Erro ao carregar settings:', error);
    } else if (data) {
      console.log('Settings carregados:', {
        id: data.id,
        banner_1: data.banner_1?.substring(0, 50) + '...',
        banner_2: data.banner_2?.substring(0, 50) + '...',
        banner_3: data.banner_3?.substring(0, 50) + '...',
        banner_4: data.banner_4?.substring(0, 50) + '...',
        banner_5: data.banner_5?.substring(0, 50) + '...',
        banner_6: data.banner_6?.substring(0, 50) + '...',
      });
      setSettings(data);
    }
    setLoading(false);
  };

  const handleSave = async (field: keyof AppearanceSettings, value: any) => {
    if (!settings) return;

    setSaving(true);

    const { error, data } = await supabase
      .from('appearance_settings')
      .update({ [field]: value })
      .eq('id', settings.id)
      .select()
      .single();

    if (error) {
      console.error('Erro ao salvar:', error);
      setMessage('Erro ao salvar: ' + error.message);
      setTimeout(() => setMessage(''), 5000);
    } else if (data) {
      setSettings(data);
      setMessage('Salvo com sucesso!');
      setTimeout(() => setMessage(''), 2000);
    }

    setSaving(false);
  };

  const handleImageUpload = (type: 'banner' | 'logo' | 'pdf_logo') => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      if (file.size > 2 * 1024 * 1024) {
        setMessage('Imagem muito grande. Máximo 2MB.');
        setTimeout(() => setMessage(''), 3000);
        return;
      }

      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        setSaving(true);

        if (type === 'banner' && settings) {
          if (settings.banner_images.length >= 3) {
            setMessage('Máximo de 3 imagens de capa');
            setTimeout(() => setMessage(''), 3000);
            setSaving(false);
            return;
          }
          await handleSave('banner_images', [...settings.banner_images, base64]);
          setMessage('✅ Imagem de capa adicionada com sucesso!');
        } else if (type === 'logo') {
          await handleSave('logo_url', base64);
          setMessage('✅ Logo salvo com sucesso!');
        } else if (type === 'pdf_logo') {
          await handleSave('pdf_logo_url', base64);
          setMessage('✅ Logo do PDF salvo com sucesso!');
        }

        setSaving(false);
        setTimeout(() => setMessage(''), 3000);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const removeBannerImage = (index: number) => {
    if (!settings) return;
    const newImages = settings.banner_images.filter((_, i) => i !== index);
    handleSave('banner_images', newImages);
  };

  const handleHorizontalBannerUpload = (bannerNumber: number) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      if (file.size > 2 * 1024 * 1024) {
        setMessage('⚠️ Imagem muito grande. Máximo 2MB.');
        setTimeout(() => setMessage(''), 3000);
        return;
      }

      setUploadingBanner(bannerNumber);
      setMessage(`📤 Carregando Foto ${bannerNumber}...`);

      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        console.log(`Uploading banner ${bannerNumber}, size: ${base64.length} chars`);

        await handleSave(`banner_${bannerNumber}` as keyof AppearanceSettings, base64);

        await loadSettings();

        setUploadingBanner(null);
        setMessage(`✅ Foto ${bannerNumber} salva!`);
        setTimeout(() => setMessage(''), 2000);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const removeHorizontalBanner = async (bannerNumber: number) => {
    if (!settings) return;
    setUploadingBanner(bannerNumber);
    await handleSave(`banner_${bannerNumber}` as keyof AppearanceSettings, '');
    await loadSettings();
    setUploadingBanner(null);
    setMessage(`🗑️ Foto ${bannerNumber} removida`);
    setTimeout(() => setMessage(''), 2000);
  };

  const updateBannerUrl = (bannerNumber: number, url: string) => {
    if (!settings) return;
    setSettings({ ...settings, [`banner_${bannerNumber}_url`]: url });
  };

  const saveBannerUrl = async (bannerNumber: number, url: string) => {
    await handleSave(`banner_${bannerNumber}_url` as keyof AppearanceSettings, url);
    if (url) {
      setMessage(`✅ URL do Banner ${bannerNumber} salvo!`);
    } else {
      setMessage(`✅ URL do Banner ${bannerNumber} removido!`);
    }
    setTimeout(() => setMessage(''), 2000);
  };


  const restoreDefaults = (type: 'footer' | 'category_banner') => {
    if (!settings) return;

    if (type === 'footer') {
      setSettings({
        ...settings,
        footer_delivery_text: DEFAULT_SETTINGS.footer_delivery_text,
        footer_whatsapp_text: DEFAULT_SETTINGS.footer_whatsapp_text,
      });
    } else {
      setSettings({
        ...settings,
        category_banner_title: DEFAULT_SETTINGS.category_banner_title,
        category_banner_text: DEFAULT_SETTINGS.category_banner_text,
      });
    }
  };

  const saveTextSettings = async (type: 'footer' | 'category_banner') => {
    if (!settings) return;

    setSaving(true);
    const updates = type === 'footer'
      ? {
          footer_delivery_text: settings.footer_delivery_text,
          footer_whatsapp_text: settings.footer_whatsapp_text,
        }
      : {
          category_banner_title: settings.category_banner_title,
          category_banner_text: settings.category_banner_text,
        };

    const { error } = await supabase
      .from('appearance_settings')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', settings.id);

    if (error) {
      setMessage('Erro ao salvar');
    } else {
      setMessage('Salvo com sucesso!');
    }

    setSaving(false);
    setTimeout(() => setMessage(''), 3000);
  };

  const saveColors = async () => {
    if (!settings) return;

    setSaving(true);
    const { error } = await supabase
      .from('appearance_settings')
      .update({
        dark_primary_color: settings.dark_primary_color,
        dark_accent_color: settings.dark_accent_color,
        light_primary_color: settings.light_primary_color,
        light_accent_color: settings.light_accent_color,
        updated_at: new Date().toISOString(),
      })
      .eq('id', settings.id);

    if (error) {
      setMessage('Erro ao salvar cores');
    } else {
      setMessage('Cores salvas com sucesso!');
    }

    setSaving(false);
    setTimeout(() => setMessage(''), 3000);
  };

  const toggleSection = (section: Section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Carregando...</div>
      </div>
    );
  }

  if (!settings) return null;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Aparência</h2>
        <p className="text-gray-600 dark:text-gray-400">Personalize a aparência do seu catálogo</p>
      </div>

      {message && (
        <div className="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 p-4 rounded-lg">
          {message}
        </div>
      )}

      {/* Imagem de Capa */}
      <section className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <button
          onClick={() => toggleSection('banner')}
          className="w-full flex items-center justify-between p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <ImageIcon className="w-5 h-5 text-blue-600" />
            <div className="text-left">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Imagem de Capa</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Banner principal do seu catálogo</p>
            </div>
          </div>
          <ChevronDown
            className={`w-5 h-5 text-gray-500 transition-transform ${
              expandedSection === 'banner' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {expandedSection === 'banner' && (
          <div className="p-6 pt-0 border-t border-gray-200 dark:border-gray-700">

        {settings.banner_images.length === 0 ? (
          <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-8 text-center border-2 border-dashed border-gray-300 dark:border-gray-700">
            <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500 dark:text-gray-400 mb-4">Nenhuma imagem de capa</p>
            <button
              onClick={() => handleImageUpload('banner')}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Adicionar imagem
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {settings.banner_images.map((img, index) => (
                <div key={index} className="relative group">
                  <img
                    src={img}
                    alt={`Banner ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                  <button
                    onClick={() => removeBannerImage(index)}
                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            {settings.banner_images.length < 3 && (
              <button
                onClick={() => handleImageUpload('banner')}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Adicionar mais imagens ({settings.banner_images.length}/3)
              </button>
            )}
          </div>
        )}

        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm text-gray-700 dark:text-gray-300">
          <p className="font-semibold mb-2">Slide de Imagens de Capa</p>
          <ul className="space-y-1">
            <li>✅ Quantidade: Até 3 imagens (mínimo 1)</li>
            <li>✅ Tamanho ideal: 1500 x 500 px (proporção 3:1)</li>
            <li>✅ Peso máximo: 2MB por imagem</li>
            <li>✅ Formatos: JPG, PNG ou WebP</li>
            <li>💡 Com 2 ou mais imagens, elas alternam automaticamente a cada 3 segundos</li>
          </ul>
        </div>

        <div className="mt-6 border-t border-gray-200 dark:border-gray-700 pt-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white">Banners Horizontais (6 slots)</h4>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {[1,2,3,4,5,6].filter(n => {
                const key = `banner_${n}` as keyof AppearanceSettings;
                const img = settings[key] as string;
                return img && img.length > 0;
              }).length} / 6 carregados
            </span>
          </div>

          <div className="grid grid-cols-6 gap-3">
            {[1, 2, 3, 4, 5, 6].map((num) => {
              const bannerKey = `banner_${num}` as keyof AppearanceSettings;
              const urlKey = `banner_${num}_url` as keyof AppearanceSettings;
              const bannerImage = settings[bannerKey] as string;
              const bannerUrl = settings[urlKey] as string;

              const hasImage = bannerImage && bannerImage.length > 0 && bannerImage !== '';

              const isUploading = uploadingBanner === num;

              return (
                <div key={num} className="space-y-2">
                  <div className="relative group">
                    {isUploading ? (
                      <div className="w-full h-24 bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-400 dark:border-blue-500 rounded-lg flex flex-col items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mb-1"></div>
                        <span className="text-xs text-blue-600 dark:text-blue-400">Carregando...</span>
                      </div>
                    ) : hasImage ? (
                      <>
                        <img
                          src={bannerImage}
                          alt={`Foto ${num}`}
                          className="w-full h-24 object-cover rounded-lg border-2 border-green-400 dark:border-green-500 cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={() => handleHorizontalBannerUpload(num)}
                        />
                        <button
                          onClick={() => removeHorizontalBanner(num)}
                          className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        <div className="absolute bottom-1 left-1 bg-green-600 text-white text-xs px-2 py-0.5 rounded font-medium">
                          Foto {num}
                        </div>
                      </>
                    ) : (
                      <button
                        onClick={() => handleHorizontalBannerUpload(num)}
                        className="w-full h-24 bg-gray-100 dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500 transition-all flex flex-col items-center justify-center"
                      >
                        <Upload className="w-6 h-6 text-gray-400 mb-1" />
                        <span className="text-xs text-gray-500 font-medium">Foto {num}</span>
                      </button>
                    )}
                  </div>

                  <input
                    type="url"
                    placeholder="URL (opcional)"
                    value={bannerUrl || ''}
                    onChange={(e) => updateBannerUrl(num, e.target.value)}
                    onBlur={(e) => saveBannerUrl(num, e.target.value)}
                    disabled={isUploading}
                    className="w-full px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-xs disabled:opacity-50"
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-sm text-gray-700 dark:text-gray-300">
            <p className="font-semibold mb-2">Como funciona:</p>
            <ul className="space-y-1">
              <li>📤 Clique no retângulo tracejado "Foto X" para carregar uma imagem</li>
              <li>🟢 Borda verde = imagem carregada com sucesso</li>
              <li>🔄 Clique na imagem para substituir por outra</li>
              <li>🗑️ Passe o mouse na imagem e clique no X vermelho para remover</li>
              <li>🔗 Digite a URL abaixo de cada foto para torná-la clicável</li>
              <li>💾 Salvamento automático • Tamanho ideal: 1200x300px • Máx: 2MB • JPG/PNG/WebP</li>
            </ul>
          </div>
        </div>
          </div>
        )}
      </section>

      {/* Logo da Loja */}
      <section className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <button
          onClick={() => toggleSection('logo')}
          className="w-full flex items-center justify-between p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <ImageIcon className="w-5 h-5 text-purple-600" />
            <div className="text-left">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Logo da Loja</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Logo exibido no catálogo</p>
            </div>
          </div>
          <ChevronDown
            className={`w-5 h-5 text-gray-500 transition-transform ${
              expandedSection === 'logo' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {expandedSection === 'logo' && (
          <div className="p-6 pt-0 border-t border-gray-200 dark:border-gray-700">
        {settings.logo_url ? (
          <div className="flex items-center gap-4">
            <img src={settings.logo_url} alt="Logo" className="w-24 h-24 object-contain" />
            <button
              onClick={() => handleSave('logo_url', '')}
              className="text-red-600 hover:text-red-700"
            >
              Remover
            </button>
          </div>
        ) : (
          <button
            onClick={() => handleImageUpload('logo')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Adicionar logo
          </button>
        )}

        <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
          ✅ Recomendado: 500 x 500 px • PNG com fundo transparente • Máximo 2MB
        </p>
          </div>
        )}
      </section>

      {/* Informações do PDF */}
      <section className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <button
          onClick={() => toggleSection('pdf')}
          className="w-full flex items-center justify-between p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-green-600" />
            <div className="text-left">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Informações do PDF</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Dados da empresa para orçamentos e pedidos</p>
            </div>
          </div>
          <ChevronDown
            className={`w-5 h-5 text-gray-500 transition-transform ${
              expandedSection === 'pdf' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {expandedSection === 'pdf' && (
          <div className="p-6 pt-0 border-t border-gray-200 dark:border-gray-700">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Logo da empresa
            </label>
            {settings.pdf_logo_url ? (
              <div className="flex items-center gap-4">
                <img src={settings.pdf_logo_url} alt="Logo PDF" className="w-32 h-16 object-contain" />
                <button
                  onClick={() => handleSave('pdf_logo_url', '')}
                  className="text-red-600 hover:text-red-700"
                >
                  Remover
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleImageUpload('pdf_logo')}
                className="bg-gray-200 dark:bg-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
              >
                Adicionar logo
              </button>
            )}
            <p className="text-xs text-gray-500 mt-1">Recomendado: 400x200px, PNG/WebP, fundo transparente</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Nome da empresa
            </label>
            <input
              type="text"
              value={settings.pdf_company_name}
              onChange={(e) => setSettings({ ...settings, pdf_company_name: e.target.value })}
              onBlur={(e) => handleSave('pdf_company_name', e.target.value)}
              placeholder="Ex: Gráfica Express Ltda"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Telefone
            </label>
            <input
              type="text"
              value={settings.pdf_phone}
              onChange={(e) => setSettings({ ...settings, pdf_phone: e.target.value })}
              onBlur={(e) => handleSave('pdf_phone', e.target.value)}
              placeholder="Ex: (11) 98765-4321"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Endereço completo
            </label>
            <input
              type="text"
              value={settings.pdf_address}
              onChange={(e) => setSettings({ ...settings, pdf_address: e.target.value })}
              onBlur={(e) => handleSave('pdf_address', e.target.value)}
              placeholder="Ex: Rua das Flores, 123, Sala 45, Centro"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              CNPJ
            </label>
            <input
              type="text"
              value={settings.pdf_cnpj}
              onChange={(e) => setSettings({ ...settings, pdf_cnpj: e.target.value })}
              onBlur={(e) => handleSave('pdf_cnpj', e.target.value)}
              placeholder="Ex: 12.345.678/0001-99"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              E-mail
            </label>
            <input
              type="email"
              value={settings.pdf_email}
              onChange={(e) => setSettings({ ...settings, pdf_email: e.target.value })}
              onBlur={(e) => handleSave('pdf_email', e.target.value)}
              placeholder="Ex: contato@suaempresa.com.br"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Chave PIX (opcional)
            </label>
            <input
              type="text"
              value={settings.pdf_pix_key}
              onChange={(e) => setSettings({ ...settings, pdf_pix_key: e.target.value })}
              onBlur={(e) => handleSave('pdf_pix_key', e.target.value)}
              placeholder="Ex: email@exemplo.com.br ou CPF/CNPJ"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
            <p className="text-xs text-gray-500 mt-1">
              Será exibido apenas no PDF de Pedidos (não aparece em Orçamentos)
            </p>
          </div>
        </div>

        <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
          Todos os campos são opcionais. Apenas os campos preenchidos serão exibidos nos PDFs.
        </p>
          </div>
        )}
      </section>

      {/* Tema do Catálogo */}
      <section className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <button
          onClick={() => toggleSection('theme')}
          className="w-full flex items-center justify-between p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Layout className="w-5 h-5 text-orange-600" />
            <div className="text-left">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Tema do Catálogo</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Como seus produtos são exibidos</p>
            </div>
          </div>
          <ChevronDown
            className={`w-5 h-5 text-gray-500 transition-transform ${
              expandedSection === 'theme' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {expandedSection === 'theme' && (
          <div className="p-6 pt-0 border-t border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => handleSave('catalog_theme', 'list')}
            className={`p-4 rounded-lg border-2 transition-all ${
              settings.catalog_theme === 'list'
                ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
            }`}
          >
            <div className="text-center">
              <div className="text-2xl mb-2">📋</div>
              <p className="font-semibold text-gray-900 dark:text-white">Lista</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Exibe produtos em lista vertical</p>
            </div>
          </button>

          <button
            onClick={() => handleSave('catalog_theme', 'cards')}
            className={`p-4 rounded-lg border-2 transition-all ${
              settings.catalog_theme === 'cards'
                ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
            }`}
          >
            <div className="text-center">
              <div className="text-2xl mb-2">🎴</div>
              <p className="font-semibold text-gray-900 dark:text-white">Cards</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">Exibe produtos em grade</p>
              <span className="inline-block mt-1 text-xs bg-blue-600 text-white px-2 py-0.5 rounded">BETA</span>
            </div>
          </button>
        </div>
          </div>
        )}
      </section>

      {/* Texto do Rodapé */}
      <section className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <button
          onClick={() => toggleSection('footer')}
          className="w-full flex items-center justify-between p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Type className="w-5 h-5 text-indigo-600" />
            <div className="text-left">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Texto do Rodapé</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Personalize os textos exibidos no catálogo</p>
            </div>
          </div>
          <ChevronDown
            className={`w-5 h-5 text-gray-500 transition-transform ${
              expandedSection === 'footer' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {expandedSection === 'footer' && (
          <div className="p-6 pt-0 border-t border-gray-200 dark:border-gray-700">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Texto de entrega <span className="text-gray-500">({settings.footer_delivery_text.length}/100)</span>
            </label>
            <input
              type="text"
              value={settings.footer_delivery_text}
              onChange={(e) => setSettings({ ...settings, footer_delivery_text: e.target.value.slice(0, 100) })}
              maxLength={100}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Texto do WhatsApp <span className="text-gray-500">({settings.footer_whatsapp_text.length}/150)</span>
            </label>
            <input
              type="text"
              value={settings.footer_whatsapp_text}
              onChange={(e) => setSettings({ ...settings, footer_whatsapp_text: e.target.value.slice(0, 150) })}
              maxLength={150}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
          </div>

          <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Preview:</p>
            <p className="text-gray-900 dark:text-white font-medium">{settings.footer_delivery_text}</p>
            <p className="text-gray-700 dark:text-gray-300">{settings.footer_whatsapp_text}</p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => restoreDefaults('footer')}
              className="flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
            >
              <RotateCcw className="w-4 h-4" />
              Restaurar
            </button>
            <button
              onClick={() => saveTextSettings('footer')}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              Salvar
            </button>
          </div>
        </div>
          </div>
        )}
      </section>

      {/* Banner das Categorias */}
      <section className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <button
          onClick={() => toggleSection('category_banner')}
          className="w-full flex items-center justify-between p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Type className="w-5 h-5 text-pink-600" />
            <div className="text-left">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Banner das Categorias</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Aparece no final de cada categoria</p>
            </div>
          </div>
          <ChevronDown
            className={`w-5 h-5 text-gray-500 transition-transform ${
              expandedSection === 'category_banner' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {expandedSection === 'category_banner' && (
          <div className="p-6 pt-0 border-t border-gray-200 dark:border-gray-700">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Título (texto em destaque) <span className="text-gray-500">({settings.category_banner_title.length}/100)</span>
            </label>
            <input
              type="text"
              value={settings.category_banner_title}
              onChange={(e) => setSettings({ ...settings, category_banner_title: e.target.value.slice(0, 100) })}
              maxLength={100}
              placeholder="✨ A ARTE É PERSONALIZADA DO JEITINHO QUE DESEJAR!"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
            <p className="text-xs text-gray-500 mt-1">Emojis são permitidos! ✨</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Texto personalizado <span className="text-gray-500">({settings.category_banner_text.length}/500)</span>
            </label>
            <textarea
              value={settings.category_banner_text}
              onChange={(e) => setSettings({ ...settings, category_banner_text: e.target.value.slice(0, 500) })}
              maxLength={500}
              rows={4}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
            />
            <p className="text-xs text-gray-500 mt-1">Use quebras de linha para separar parágrafos.</p>
          </div>

          <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Preview:</p>
            <p className="text-lg font-bold text-gray-900 dark:text-white mb-2">{settings.category_banner_title}</p>
            {settings.category_banner_text.split('\n').map((line, i) => (
              <p key={i} className="text-gray-700 dark:text-gray-300 mb-1">{line}</p>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => restoreDefaults('category_banner')}
              className="flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
            >
              <RotateCcw className="w-4 h-4" />
              Restaurar
            </button>
            <button
              onClick={() => saveTextSettings('category_banner')}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              Salvar
            </button>
          </div>
        </div>
          </div>
        )}
      </section>

      {/* Cores do Catálogo */}
      <section className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <button
          onClick={() => toggleSection('colors')}
          className="w-full flex items-center justify-between p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Palette className="w-5 h-5 text-red-600" />
            <div className="text-left">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Cores do Catálogo</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">Cores para modo escuro e claro</p>
            </div>
          </div>
          <ChevronDown
            className={`w-5 h-5 text-gray-500 transition-transform ${
              expandedSection === 'colors' ? 'rotate-180' : ''
            }`}
          />
        </button>

        {expandedSection === 'colors' && (
          <div className="p-6 pt-0 border-t border-gray-200 dark:border-gray-700">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Modo Escuro */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900 dark:text-white">Modo Escuro</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">Cores exibidas no tema escuro</p>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Cor Principal
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={settings.dark_primary_color}
                  onChange={(e) => setSettings({ ...settings, dark_primary_color: e.target.value })}
                  className="w-16 h-10 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={settings.dark_primary_color}
                  onChange={(e) => setSettings({ ...settings, dark_primary_color: e.target.value })}
                  className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Cor de Destaque
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={settings.dark_accent_color}
                  onChange={(e) => setSettings({ ...settings, dark_accent_color: e.target.value })}
                  className="w-16 h-10 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={settings.dark_accent_color}
                  onChange={(e) => setSettings({ ...settings, dark_accent_color: e.target.value })}
                  className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div className="bg-gray-900 p-4 rounded-lg space-y-2">
              <p className="text-sm text-gray-400">Preview (Modo Escuro):</p>
              <div className="flex gap-2">
                <div className="px-4 py-2 rounded" style={{ backgroundColor: settings.dark_primary_color, color: 'white' }}>
                  Principal
                </div>
                <div className="px-4 py-2 rounded" style={{ backgroundColor: settings.dark_accent_color, color: 'white' }}>
                  Destaque
                </div>
              </div>
            </div>
          </div>

          {/* Modo Claro */}
          <div className="space-y-4">
            <h4 className="font-semibold text-gray-900 dark:text-white">Modo Claro</h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">Cores exibidas no tema claro</p>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Cor Principal
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={settings.light_primary_color}
                  onChange={(e) => setSettings({ ...settings, light_primary_color: e.target.value })}
                  className="w-16 h-10 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={settings.light_primary_color}
                  onChange={(e) => setSettings({ ...settings, light_primary_color: e.target.value })}
                  className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Cor de Destaque
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={settings.light_accent_color}
                  onChange={(e) => setSettings({ ...settings, light_accent_color: e.target.value })}
                  className="w-16 h-10 rounded cursor-pointer"
                />
                <input
                  type="text"
                  value={settings.light_accent_color}
                  onChange={(e) => setSettings({ ...settings, light_accent_color: e.target.value })}
                  className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div className="bg-gray-100 p-4 rounded-lg space-y-2">
              <p className="text-sm text-gray-600">Preview (Modo Claro):</p>
              <div className="flex gap-2">
                <div className="px-4 py-2 rounded" style={{ backgroundColor: settings.light_primary_color, color: 'white' }}>
                  Principal
                </div>
                <div className="px-4 py-2 rounded" style={{ backgroundColor: settings.light_accent_color, color: 'white' }}>
                  Destaque
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={saveColors}
          disabled={saving}
          className="mt-6 w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-semibold"
        >
          <Save className="w-5 h-5" />
          Salvar Cores
        </button>
          </div>
        )}
      </section>
    </div>
  );
}
