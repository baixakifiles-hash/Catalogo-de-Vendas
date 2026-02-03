import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, X, Edit2, Trash2, Plug, Check, Copy } from 'lucide-react';

interface Integration {
  id: string;
  type: 'meta_pixel' | 'google_analytics' | 'google_tag_manager';
  name: string;
  settings: {
    pixel_id?: string;
    measurement_id?: string;
    container_id?: string;
  };
  active: boolean;
  created_at: string;
  updated_at: string;
}

const integrationTypes = [
  {
    value: 'meta_pixel',
    label: 'Meta Pixel (Facebook)',
    description: 'Rastreie conversões e otimize anúncios no Facebook e Instagram',
    icon: '📱',
    fieldLabel: 'Pixel ID',
    fieldPlaceholder: 'Ex: 123456789012345',
    helpText: 'Encontre seu Pixel ID no Gerenciador de Eventos do Facebook',
  },
  {
    value: 'google_analytics',
    label: 'Google Analytics',
    description: 'Analise o comportamento dos visitantes do seu site',
    icon: '📊',
    fieldLabel: 'Measurement ID',
    fieldPlaceholder: 'Ex: G-XXXXXXXXXX',
    helpText: 'Encontre seu Measurement ID na conta do Google Analytics 4',
  },
  {
    value: 'google_tag_manager',
    label: 'Google Tag Manager',
    description: 'Gerencie tags de marketing e análise sem modificar código',
    icon: '🏷️',
    fieldLabel: 'Container ID',
    fieldPlaceholder: 'Ex: GTM-XXXXXXX',
    helpText: 'Encontre seu Container ID na conta do Google Tag Manager',
  },
];

export function IntegrationsManager() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [showIntegrationForm, setShowIntegrationForm] = useState(false);
  const [editingIntegration, setEditingIntegration] = useState<Integration | null>(null);
  const [integrationForm, setIntegrationForm] = useState({
    type: 'meta_pixel' as Integration['type'],
    name: '',
    pixelId: '',
    measurementId: '',
    containerId: '',
    active: true,
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    loadIntegrations();
  }, []);

  const loadIntegrations = async () => {
    try {
      const { data, error } = await supabase
        .from('integrations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setIntegrations(data || []);
    } catch (error) {
      console.error('Error loading integrations:', error);
    }
  };

  const getIntegrationTypeInfo = (type: Integration['type']) => {
    return integrationTypes.find((t) => t.value === type);
  };

  const handleSaveIntegration = async (e: React.FormEvent) => {
    e.preventDefault();

    const typeInfo = getIntegrationTypeInfo(integrationForm.type);
    if (!typeInfo) return;

    let settingsValue = '';
    if (integrationForm.type === 'meta_pixel') {
      settingsValue = integrationForm.pixelId;
    } else if (integrationForm.type === 'google_analytics') {
      settingsValue = integrationForm.measurementId;
    } else if (integrationForm.type === 'google_tag_manager') {
      settingsValue = integrationForm.containerId;
    }

    if (!settingsValue) {
      alert(`Preencha o ${typeInfo.fieldLabel}`);
      return;
    }

    const settings: any = {};
    if (integrationForm.type === 'meta_pixel') {
      settings.pixel_id = integrationForm.pixelId;
    } else if (integrationForm.type === 'google_analytics') {
      settings.measurement_id = integrationForm.measurementId;
    } else if (integrationForm.type === 'google_tag_manager') {
      settings.container_id = integrationForm.containerId;
    }

    try {
      if (editingIntegration) {
        const { error } = await supabase
          .from('integrations')
          .update({
            name: integrationForm.name || typeInfo.label,
            type: integrationForm.type,
            settings,
            active: integrationForm.active,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingIntegration.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('integrations')
          .insert({
            name: integrationForm.name || typeInfo.label,
            type: integrationForm.type,
            settings,
            active: integrationForm.active,
          });

        if (error) throw error;
      }

      await loadIntegrations();
      setShowIntegrationForm(false);
      setEditingIntegration(null);
      setIntegrationForm({
        type: 'meta_pixel',
        name: '',
        pixelId: '',
        measurementId: '',
        containerId: '',
        active: true,
      });
    } catch (error) {
      console.error('Error saving integration:', error);
      alert('Erro ao salvar integração');
    }
  };

  const handleEditIntegration = (integration: Integration) => {
    setEditingIntegration(integration);
    setIntegrationForm({
      type: integration.type,
      name: integration.name,
      pixelId: integration.settings.pixel_id || '',
      measurementId: integration.settings.measurement_id || '',
      containerId: integration.settings.container_id || '',
      active: integration.active,
    });
    setShowIntegrationForm(true);
  };

  const handleDeleteIntegration = async (id: string) => {
    if (!confirm('Deseja realmente excluir esta integração?')) return;

    try {
      const { error } = await supabase
        .from('integrations')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadIntegrations();
    } catch (error) {
      console.error('Error deleting integration:', error);
      alert('Erro ao excluir integração');
    }
  };

  const handleToggleActive = async (integration: Integration) => {
    try {
      const { error } = await supabase
        .from('integrations')
        .update({
          active: !integration.active,
          updated_at: new Date().toISOString(),
        })
        .eq('id', integration.id);

      if (error) throw error;
      await loadIntegrations();
    } catch (error) {
      console.error('Error toggling integration:', error);
      alert('Erro ao alterar status da integração');
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getIntegrationId = (integration: Integration) => {
    if (integration.type === 'meta_pixel') return integration.settings.pixel_id;
    if (integration.type === 'google_analytics') return integration.settings.measurement_id;
    if (integration.type === 'google_tag_manager') return integration.settings.container_id;
    return '';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Integrações</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Configure integrações de analytics e marketing
          </p>
        </div>
        <button
          onClick={() => setShowIntegrationForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nova Integração
        </button>
      </div>

      {showIntegrationForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {editingIntegration ? 'Editar' : 'Nova'} Integração
              </h2>
              <button
                onClick={() => {
                  setShowIntegrationForm(false);
                  setEditingIntegration(null);
                  setIntegrationForm({
                    type: 'meta_pixel',
                    name: '',
                    pixelId: '',
                    measurementId: '',
                    containerId: '',
                    active: true,
                  });
                }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSaveIntegration} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Tipo de Integração *
                </label>
                <div className="space-y-2">
                  {integrationTypes.map((type) => (
                    <div
                      key={type.value}
                      className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                        integrationForm.type === type.value
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      }`}
                      onClick={() => setIntegrationForm({ ...integrationForm, type: type.value as Integration['type'] })}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-2xl">{type.icon}</span>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white">{type.label}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{type.description}</p>
                        </div>
                        {integrationForm.type === type.value && (
                          <Check className="w-5 h-5 text-blue-600" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {integrationForm.type && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Nome da Integração
                    </label>
                    <input
                      type="text"
                      value={integrationForm.name}
                      onChange={(e) => setIntegrationForm({ ...integrationForm, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                      placeholder={getIntegrationTypeInfo(integrationForm.type)?.label}
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Deixe em branco para usar o nome padrão
                    </p>
                  </div>

                  {integrationForm.type === 'meta_pixel' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Pixel ID *
                      </label>
                      <input
                        type="text"
                        value={integrationForm.pixelId}
                        onChange={(e) => setIntegrationForm({ ...integrationForm, pixelId: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-mono"
                        placeholder="123456789012345"
                        required
                      />
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Encontre seu Pixel ID no Gerenciador de Eventos do Facebook
                      </p>
                    </div>
                  )}

                  {integrationForm.type === 'google_analytics' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Measurement ID *
                      </label>
                      <input
                        type="text"
                        value={integrationForm.measurementId}
                        onChange={(e) => setIntegrationForm({ ...integrationForm, measurementId: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-mono"
                        placeholder="G-XXXXXXXXXX"
                        required
                      />
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Encontre seu Measurement ID na conta do Google Analytics 4
                      </p>
                    </div>
                  )}

                  {integrationForm.type === 'google_tag_manager' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Container ID *
                      </label>
                      <input
                        type="text"
                        value={integrationForm.containerId}
                        onChange={(e) => setIntegrationForm({ ...integrationForm, containerId: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white font-mono"
                        placeholder="GTM-XXXXXXX"
                        required
                      />
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Encontre seu Container ID na conta do Google Tag Manager
                      </p>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="integration-active"
                      checked={integrationForm.active}
                      onChange={(e) => setIntegrationForm({ ...integrationForm, active: e.target.checked })}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="integration-active" className="text-sm text-gray-700 dark:text-gray-300">
                      Ativar integração imediatamente
                    </label>
                  </div>
                </>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowIntegrationForm(false);
                    setEditingIntegration(null);
                    setIntegrationForm({
                      type: 'meta_pixel',
                      name: '',
                      pixelId: '',
                      measurementId: '',
                      containerId: '',
                      active: true,
                    });
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {integrations.map((integration) => {
          const typeInfo = getIntegrationTypeInfo(integration.type);
          const integrationId = getIntegrationId(integration);

          return (
            <div
              key={integration.id}
              className={`bg-white dark:bg-gray-800 rounded-lg border-2 p-6 transition-all ${
                integration.active
                  ? 'border-green-500 dark:border-green-600'
                  : 'border-gray-200 dark:border-gray-700'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <span className="text-3xl">{typeInfo?.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {integration.name}
                      </h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        integration.active
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-400'
                      }`}>
                        {integration.active ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {typeInfo?.description}
                    </p>
                    <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                      <code className="text-sm font-mono text-gray-900 dark:text-white flex-1">
                        {integrationId}
                      </code>
                      <button
                        onClick={() => copyToClipboard(integrationId || '', integration.id)}
                        className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                        title="Copiar ID"
                      >
                        {copiedId === integration.id ? (
                          <Check className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleActive(integration)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      integration.active
                        ? 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                        : 'bg-green-600 text-white hover:bg-green-700'
                    }`}
                  >
                    {integration.active ? 'Desativar' : 'Ativar'}
                  </button>
                  <button
                    onClick={() => handleEditIntegration(integration)}
                    className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteIntegration(integration.id)}
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {integrations.length === 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-12">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4">
              <Plug className="w-8 h-8 text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Nenhuma integração configurada
            </h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-md">
              Configure integrações de analytics e marketing para rastrear o comportamento dos visitantes e otimizar suas campanhas.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
