import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, X, Edit2, Trash2, CreditCard } from 'lucide-react';

interface PaymentMethod {
  id: string;
  name: string;
  type: 'mercado_pago' | 'debit_card' | 'credit_card' | 'mercado_pago_balance' | 'stripe' | 'pix_direct' | 'pix_qr_code' | 'pague_seguro';
  icon?: string;
  active: boolean;
  settings: any;
  created_at: string;
  updated_at: string;
}

export function PaymentMethodsManager() {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [showPaymentMethodForm, setShowPaymentMethodForm] = useState(false);
  const [editingPaymentMethod, setEditingPaymentMethod] = useState<PaymentMethod | null>(null);
  const [paymentMethodForm, setPaymentMethodForm] = useState({
    name: '',
    type: 'mercado_pago' as PaymentMethod['type'],
    icon: '💳',
    active: true,
  });

  useEffect(() => {
    loadPaymentMethods();
  }, []);

  const loadPaymentMethods = async () => {
    try {
      const { data, error } = await supabase
        .from('payment_methods')
        .select('*')
        .order('name');

      if (error) throw error;
      setPaymentMethods(data || []);
    } catch (error) {
      console.error('Error loading payment methods:', error);
    }
  };

  const handleSavePaymentMethod = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!paymentMethodForm.name) {
      alert('Preencha o nome do método de pagamento');
      return;
    }

    try {
      if (editingPaymentMethod) {
        const { error } = await supabase
          .from('payment_methods')
          .update({
            name: paymentMethodForm.name,
            type: paymentMethodForm.type,
            icon: paymentMethodForm.icon,
            active: paymentMethodForm.active,
          })
          .eq('id', editingPaymentMethod.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('payment_methods')
          .insert({
            name: paymentMethodForm.name,
            type: paymentMethodForm.type,
            icon: paymentMethodForm.icon,
            active: paymentMethodForm.active,
          });

        if (error) throw error;
      }

      await loadPaymentMethods();
      setShowPaymentMethodForm(false);
      setEditingPaymentMethod(null);
      setPaymentMethodForm({
        name: '',
        type: 'mercado_pago',
        icon: '💳',
        active: true,
      });
    } catch (error) {
      console.error('Error saving payment method:', error);
      alert('Erro ao salvar método de pagamento');
    }
  };

  const handleEditPaymentMethod = (method: PaymentMethod) => {
    setEditingPaymentMethod(method);
    setPaymentMethodForm({
      name: method.name,
      type: method.type,
      icon: method.icon || '💳',
      active: method.active,
    });
    setShowPaymentMethodForm(true);
  };

  const handleDeletePaymentMethod = async (id: string) => {
    if (!confirm('Deseja realmente excluir este método de pagamento?')) return;

    try {
      const { error } = await supabase
        .from('payment_methods')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadPaymentMethods();
    } catch (error) {
      console.error('Error deleting payment method:', error);
      alert('Erro ao excluir método de pagamento');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Métodos de Pagamento</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Gerencie os métodos de pagamento disponíveis
          </p>
        </div>
        <button
          onClick={() => setShowPaymentMethodForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Novo Método
        </button>
      </div>

      {showPaymentMethodForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {editingPaymentMethod ? 'Editar' : 'Novo'} Método de Pagamento
              </h2>
              <button
                onClick={() => {
                  setShowPaymentMethodForm(false);
                  setEditingPaymentMethod(null);
                  setPaymentMethodForm({
                    name: '',
                    type: 'mercado_pago',
                    icon: '💳',
                    active: true,
                  });
                }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSavePaymentMethod} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nome *
                </label>
                <input
                  type="text"
                  value={paymentMethodForm.name}
                  onChange={(e) => setPaymentMethodForm({ ...paymentMethodForm, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Tipo *
                </label>
                <select
                  value={paymentMethodForm.type}
                  onChange={(e) => setPaymentMethodForm({ ...paymentMethodForm, type: e.target.value as PaymentMethod['type'] })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                  required
                >
                  <option value="mercado_pago">Mercado Pago</option>
                  <option value="debit_card">Cartão de Débito</option>
                  <option value="credit_card">Cartão de Crédito</option>
                  <option value="mercado_pago_balance">Saldo Mercado Pago</option>
                  <option value="stripe">Stripe</option>
                  <option value="pix_direct">PIX Direto</option>
                  <option value="pix_qr_code">PIX QR Code</option>
                  <option value="pague_seguro">Pague Seguro</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Ícone
                </label>
                <input
                  type="text"
                  value={paymentMethodForm.icon}
                  onChange={(e) => setPaymentMethodForm({ ...paymentMethodForm, icon: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                  placeholder="💳"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="payment-active"
                  checked={paymentMethodForm.active}
                  onChange={(e) => setPaymentMethodForm({ ...paymentMethodForm, active: e.target.checked })}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="payment-active" className="text-sm text-gray-700 dark:text-gray-300">
                  Ativo
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowPaymentMethodForm(false);
                    setEditingPaymentMethod(null);
                    setPaymentMethodForm({
                      name: '',
                      type: 'mercado_pago',
                      icon: '💳',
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

      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Nome
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Tipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {paymentMethods.map((method) => (
                <tr key={method.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{method.icon}</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {method.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {method.type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      method.active
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-400'
                    }`}>
                      {method.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleEditPaymentMethod(method)}
                        className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeletePaymentMethod(method.id)}
                        className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {paymentMethods.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4">
              <CreditCard className="w-8 h-8 text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-gray-500 dark:text-gray-400">
              Nenhum método de pagamento cadastrado
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
