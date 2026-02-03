import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, X, Edit2, Trash2, Users, Mail, Phone, Calendar, Shield, Check } from 'lucide-react';

interface Employee {
  id: string;
  user_id: string | null;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  permissions: string[];
  active: boolean;
  hired_at: string | null;
  created_at: string;
  updated_at: string;
}

const availablePermissions = [
  {
    id: 'full_access',
    label: 'Acesso Completo',
    description: 'Acesso administrativo total ao sistema',
    icon: '👑',
    color: 'purple',
  },
  {
    id: 'manage_products',
    label: 'Gerenciar Produtos',
    description: 'Criar, editar e excluir produtos',
    icon: '📦',
    color: 'blue',
  },
  {
    id: 'manage_categories',
    label: 'Gerenciar Categorias',
    description: 'Criar, editar e excluir categorias',
    icon: '📁',
    color: 'green',
  },
  {
    id: 'manage_orders',
    label: 'Gerenciar Pedidos',
    description: 'Visualizar e atualizar pedidos',
    icon: '🛒',
    color: 'orange',
  },
  {
    id: 'manage_clients',
    label: 'Gerenciar Clientes',
    description: 'Visualizar e gerenciar clientes',
    icon: '👥',
    color: 'cyan',
  },
  {
    id: 'manage_budgets',
    label: 'Gerenciar Orçamentos',
    description: 'Criar e gerenciar orçamentos',
    icon: '💰',
    color: 'yellow',
  },
  {
    id: 'view_analytics',
    label: 'Ver Métricas',
    description: 'Acessar analytics e relatórios',
    icon: '📊',
    color: 'indigo',
  },
  {
    id: 'manage_appearance',
    label: 'Gerenciar Aparência',
    description: 'Personalizar visual da loja',
    icon: '🎨',
    color: 'pink',
  },
  {
    id: 'manage_payments',
    label: 'Gerenciar Pagamentos',
    description: 'Configurar métodos de pagamento',
    icon: '💳',
    color: 'emerald',
  },
  {
    id: 'manage_coupons',
    label: 'Gerenciar Cupons',
    description: 'Criar e gerenciar cupons de desconto',
    icon: '🏷️',
    color: 'red',
  },
  {
    id: 'manage_integrations',
    label: 'Gerenciar Integrações',
    description: 'Configurar integrações externas',
    icon: '🔌',
    color: 'violet',
  },
  {
    id: 'manage_employees',
    label: 'Gerenciar Funcionários',
    description: 'Adicionar e gerenciar equipe',
    icon: '👔',
    color: 'slate',
  },
];

export function EmployeesManager() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [employeeForm, setEmployeeForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    permissions: [] as string[],
    active: true,
    hired_at: '',
  });

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setEmployees(data || []);
    } catch (error) {
      console.error('Error loading employees:', error);
    }
  };

  const handleSaveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!employeeForm.name || !employeeForm.email || !employeeForm.role) {
      alert('Preencha todos os campos obrigatórios');
      return;
    }

    try {
      const employeeData = {
        name: employeeForm.name,
        email: employeeForm.email,
        phone: employeeForm.phone || null,
        role: employeeForm.role,
        permissions: employeeForm.permissions,
        active: employeeForm.active,
        hired_at: employeeForm.hired_at || null,
        updated_at: new Date().toISOString(),
      };

      if (editingEmployee) {
        const { error } = await supabase
          .from('employees')
          .update(employeeData)
          .eq('id', editingEmployee.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('employees')
          .insert(employeeData);

        if (error) throw error;
      }

      await loadEmployees();
      setShowEmployeeForm(false);
      setEditingEmployee(null);
      setEmployeeForm({
        name: '',
        email: '',
        phone: '',
        role: '',
        permissions: [],
        active: true,
        hired_at: '',
      });
    } catch (error: any) {
      console.error('Error saving employee:', error);
      if (error.code === '23505') {
        alert('Já existe um funcionário ativo com este email');
      } else {
        alert('Erro ao salvar funcionário');
      }
    }
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setEmployeeForm({
      name: employee.name,
      email: employee.email,
      phone: employee.phone || '',
      role: employee.role,
      permissions: employee.permissions || [],
      active: employee.active,
      hired_at: employee.hired_at || '',
    });
    setShowEmployeeForm(true);
  };

  const handleDeleteEmployee = async (id: string) => {
    if (!confirm('Deseja realmente excluir este funcionário?')) return;

    try {
      const { error } = await supabase
        .from('employees')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadEmployees();
    } catch (error) {
      console.error('Error deleting employee:', error);
      alert('Erro ao excluir funcionário');
    }
  };

  const handleToggleActive = async (employee: Employee) => {
    try {
      const { error } = await supabase
        .from('employees')
        .update({
          active: !employee.active,
          updated_at: new Date().toISOString(),
        })
        .eq('id', employee.id);

      if (error) throw error;
      await loadEmployees();
    } catch (error) {
      console.error('Error toggling employee:', error);
      alert('Erro ao alterar status do funcionário');
    }
  };

  const togglePermission = (permissionId: string) => {
    if (permissionId === 'full_access') {
      if (employeeForm.permissions.includes('full_access')) {
        setEmployeeForm({ ...employeeForm, permissions: [] });
      } else {
        setEmployeeForm({ ...employeeForm, permissions: ['full_access'] });
      }
    } else {
      const hasFullAccess = employeeForm.permissions.includes('full_access');
      if (hasFullAccess) return;

      const newPermissions = employeeForm.permissions.includes(permissionId)
        ? employeeForm.permissions.filter((p) => p !== permissionId)
        : [...employeeForm.permissions, permissionId];

      setEmployeeForm({ ...employeeForm, permissions: newPermissions });
    }
  };

  const getPermissionInfo = (permissionId: string) => {
    return availablePermissions.find((p) => p.id === permissionId);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Não informado';
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Funcionários</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            Gerencie sua equipe e defina permissões de acesso personalizadas
          </p>
        </div>
        <button
          onClick={() => setShowEmployeeForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Novo Funcionário
        </button>
      </div>

      {showEmployeeForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto my-8">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between z-10">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {editingEmployee ? 'Editar' : 'Novo'} Funcionário
              </h2>
              <button
                onClick={() => {
                  setShowEmployeeForm(false);
                  setEditingEmployee(null);
                  setEmployeeForm({
                    name: '',
                    email: '',
                    phone: '',
                    role: '',
                    permissions: [],
                    active: true,
                    hired_at: '',
                  });
                }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSaveEmployee} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    value={employeeForm.name}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                    placeholder="João Silva"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={employeeForm.email}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                    placeholder="joao@exemplo.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Telefone
                  </label>
                  <input
                    type="tel"
                    value={employeeForm.phone}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                    placeholder="(11) 99999-9999"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Cargo *
                  </label>
                  <input
                    type="text"
                    value={employeeForm.role}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, role: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                    placeholder="Vendedor, Gerente, etc."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Data de Contratação
                  </label>
                  <input
                    type="date"
                    value={employeeForm.hired_at}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, hired_at: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="employee-active"
                    checked={employeeForm.active}
                    onChange={(e) => setEmployeeForm({ ...employeeForm, active: e.target.checked })}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="employee-active" className="text-sm text-gray-700 dark:text-gray-300">
                    Funcionário ativo
                  </label>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Shield className="w-5 h-5 text-gray-500" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Permissões de Acesso
                  </h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Selecione as permissões que este funcionário terá no sistema
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {availablePermissions.map((permission) => {
                    const isChecked = employeeForm.permissions.includes(permission.id);
                    const hasFullAccess = employeeForm.permissions.includes('full_access');
                    const isDisabled = hasFullAccess && permission.id !== 'full_access';

                    return (
                      <div
                        key={permission.id}
                        onClick={() => !isDisabled && togglePermission(permission.id)}
                        className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                          isChecked
                            ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        } ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-2xl">{permission.icon}</span>
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                              {permission.label}
                            </h4>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                              {permission.description}
                            </p>
                          </div>
                          {isChecked && (
                            <Check className="w-5 h-5 text-blue-600 flex-shrink-0" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {employeeForm.permissions.includes('full_access') && (
                  <div className="mt-3 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-3">
                    <p className="text-sm text-purple-900 dark:text-purple-200">
                      <strong>Acesso Completo:</strong> Este funcionário terá acesso total a todas as funcionalidades do sistema.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => {
                    setShowEmployeeForm(false);
                    setEditingEmployee(null);
                    setEmployeeForm({
                      name: '',
                      email: '',
                      phone: '',
                      role: '',
                      permissions: [],
                      active: true,
                      hired_at: '',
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
        {employees.map((employee) => (
          <div
            key={employee.id}
            className={`bg-white dark:bg-gray-800 rounded-lg border-2 p-6 transition-all ${
              employee.active
                ? 'border-green-500 dark:border-green-600'
                : 'border-gray-200 dark:border-gray-700 opacity-60'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                    {employee.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {employee.name}
                      </h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        employee.active
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-400'
                      }`}>
                        {employee.active ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{employee.role}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Mail className="w-4 h-4" />
                    <span>{employee.email}</span>
                  </div>
                  {employee.phone && (
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <Phone className="w-4 h-4" />
                      <span>{employee.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Calendar className="w-4 h-4" />
                    <span>Contratado em {formatDate(employee.hired_at)}</span>
                  </div>
                </div>

                {employee.permissions && employee.permissions.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">PERMISSÕES:</p>
                    <div className="flex flex-wrap gap-2">
                      {employee.permissions.map((permId) => {
                        const perm = getPermissionInfo(permId);
                        return perm ? (
                          <span
                            key={permId}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400"
                          >
                            <span>{perm.icon}</span>
                            {perm.label}
                          </span>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 ml-4">
                <button
                  onClick={() => handleToggleActive(employee)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    employee.active
                      ? 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {employee.active ? 'Desativar' : 'Ativar'}
                </button>
                <button
                  onClick={() => handleEditEmployee(employee)}
                  className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteEmployee(employee.id)}
                  className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {employees.length === 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-12">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Nenhum funcionário cadastrado
            </h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-md">
              Comece adicionando membros da sua equipe e definindo as permissões de acesso personalizadas para cada um.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
