import { useState, useEffect } from 'react';
import {
  LayoutGrid,
  Users,
  Package,
  FileText,
  ShoppingBag,
  Globe,
  DollarSign,
  BarChart3,
  Plus,
  ChevronDown,
  Users2,
  Receipt,
  CheckCircle2,
  PackageCheck,
  Briefcase,
  X,
  Search,
  Edit2,
  Trash2,
  RefreshCw,
  Download,
  Clock,
  CheckCircle,
  XCircle,
  TrendingUp,
  TrendingDown,
  Wallet,
  Calendar,
  Filter,
  CreditCard,
  Tag
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

type ManagementPage = 'overview' | 'clients' | 'internal-products' | 'budgets' | 'orders' | 'online-orders' | 'financial' | 'reports' | 'payment-methods' | 'coupons';

interface Client {
  id: string;
  name: string;
  whatsapp: string;
  email?: string;
  cpf?: string;
  cep?: string;
  state?: string;
  city?: string;
  neighborhood?: string;
  street?: string;
  number?: string;
  notes?: string;
  created_at: string;
}

interface PriceVariation {
  quantity: number;
  price: number;
  cost?: number;
}

interface InternalProduct {
  id: string;
  category_id?: string;
  name: string;
  description?: string;
  size?: string;
  printing?: string;
  paper_material?: string;
  finishing?: string;
  production_time?: string;
  price_variations: PriceVariation[];
  active: boolean;
  created_at: string;
}

interface Category {
  id: string;
  name: string;
  icon?: string;
}

interface BudgetItem {
  id?: string;
  internal_product_id?: string;
  custom_name: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

interface Budget {
  id: string;
  client_id?: string;
  observations?: string;
  validity_date?: string;
  total: number;
  status: string;
  created_at: string;
}

interface Order {
  id: string;
  client_id?: string;
  customer_name: string;
  customer_phone: string;
  customer_cpf?: string;
  customer_email?: string;
  customer_cep?: string;
  customer_state?: string;
  customer_city?: string;
  customer_neighborhood?: string;
  customer_street?: string;
  customer_number?: string;
  items: any[];
  total: number;
  status: string;
  delivery_date?: string;
  notes?: string;
  internal_notes?: string;
  created_at: string;
}

interface FinancialTransaction {
  id: string;
  type: 'income' | 'expense';
  description: string;
  amount: number;
  payment_method?: string;
  status: 'pending' | 'paid' | 'cancelled';
  due_date: string;
  paid_date?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

interface OrderItem {
  id?: string;
  internal_product_id?: string;
  custom_name: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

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

interface Coupon {
  id: string;
  code: string;
  description?: string;
  discount_type: 'percentage' | 'fixed_amount';
  discount_value: number;
  min_purchase_amount?: number;
  max_discount_amount?: number;
  usage_limit?: number;
  usage_count: number;
  valid_from: string;
  valid_until?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

interface OrderStats {
  creating_art: number;
  open: number;
  in_production: number;
  awaiting_pickup: number;
  in_transit: number;
  delivered: number;
  awaiting_payment: number;
}

export function ManagementHub() {
  const [currentPage, setCurrentPage] = useState<ManagementPage>('overview');
  const [stats, setStats] = useState({
    clients: 0,
    budgets: 0,
    orders: 0,
    deliveries: 0,
  });
  const [orderStats, setOrderStats] = useState<OrderStats>({
    creating_art: 0,
    open: 0,
    in_production: 0,
    awaiting_pickup: 0,
    in_transit: 0,
    delivered: 0,
    awaiting_payment: 0,
  });
  const [clients, setClients] = useState<Client[]>([]);
  const [showClientForm, setShowClientForm] = useState(false);
  const [clientForm, setClientForm] = useState({
    name: '',
    whatsapp: '',
    email: '',
    cpf: '',
    cep: '',
    state: 'SP',
    city: '',
    neighborhood: '',
    street: '',
    number: '',
    notes: '',
  });
  const [searchTerm, setSearchTerm] = useState('');

  const [internalProducts, setInternalProducts] = useState<InternalProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showProductForm, setShowProductForm] = useState(false);
  const [showCategorySelector, setShowCategorySelector] = useState(false);
  const [productForm, setProductForm] = useState({
    category_id: '',
    name: '',
    description: '',
    size: '',
    printing: '',
    paper_material: '',
    finishing: '',
    production_time: '',
    active: true,
  });
  const [priceVariations, setPriceVariations] = useState<PriceVariation[]>([]);
  const [newVariation, setNewVariation] = useState({ quantity: 0, price: 0, cost: 0 });

  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [budgetForm, setBudgetForm] = useState({
    client_id: '',
    observations: '',
    validity_date: '',
  });
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([]);
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [itemForm, setItemForm] = useState({
    internal_product_id: '',
    custom_name: '',
    description: '',
    quantity: 1,
    unit_price: 0,
  });

  const [orders, setOrders] = useState<Order[]>([]);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [orderForm, setOrderForm] = useState({
    client_id: '',
    customer_name: '',
    customer_phone: '',
    customer_cpf: '',
    customer_email: '',
    customer_cep: '',
    customer_state: 'SP',
    customer_city: '',
    customer_neighborhood: '',
    customer_street: '',
    customer_number: '',
    status: 'open',
    delivery_date: '',
    notes: '',
    internal_notes: '',
  });
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [showAddOrderItemModal, setShowAddOrderItemModal] = useState(false);
  const [orderItemForm, setOrderItemForm] = useState({
    internal_product_id: '',
    custom_name: '',
    description: '',
    quantity: 1,
    unit_price: 0,
  });

  const [onlineOrders, setOnlineOrders] = useState<Order[]>([]);
  const [onlineOrdersFilter, setOnlineOrdersFilter] = useState('all');
  const [onlineOrdersStats, setOnlineOrdersStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    revenue: 0,
  });

  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [financialPeriod, setFinancialPeriod] = useState('30');
  const [financialTypeFilter, setFinancialTypeFilter] = useState('all');
  const [financialStatusFilter, setFinancialStatusFilter] = useState('all');
  const [financialSearch, setFinancialSearch] = useState('');
  const [financialStats, setFinancialStats] = useState({
    received: 0,
    toReceive: 0,
    paidExpenses: 0,
    balance: 0,
  });
  const [transactionForm, setTransactionForm] = useState({
    type: 'income' as 'income' | 'expense',
    description: '',
    amount: '',
    payment_method: '',
    status: 'pending' as 'pending' | 'paid' | 'cancelled',
    due_date: '',
    notes: '',
  });

  const [reportsTab, setReportsTab] = useState<'orders' | 'budgets' | 'products' | 'billing'>('orders');

  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [showPaymentMethodForm, setShowPaymentMethodForm] = useState(false);
  const [editingPaymentMethod, setEditingPaymentMethod] = useState<PaymentMethod | null>(null);
  const [paymentMethodForm, setPaymentMethodForm] = useState({
    name: '',
    type: 'mercado_pago' as PaymentMethod['type'],
    icon: '💳',
    active: true,
  });

  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [showCouponForm, setShowCouponForm] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    discount_type: 'percentage' as 'percentage' | 'fixed_amount',
    discount_value: 0,
    min_purchase_amount: 0,
    max_discount_amount: 0,
    usage_limit: 0,
    valid_from: new Date().toISOString().split('T')[0],
    valid_until: '',
    active: true,
  });
  const [reportsStartDate, setReportsStartDate] = useState('');
  const [reportsEndDate, setReportsEndDate] = useState('');
  const [reportData, setReportData] = useState<{
    orders: Order[];
    budgets: Budget[];
  }>({
    orders: [],
    budgets: [],
  });

  useEffect(() => {
    loadStats();
    loadClients();
    loadCategories();
    loadInternalProducts();
    loadBudgets();
    loadOrders();
    loadOnlineOrders();
    loadTransactions();
    loadPaymentMethods();
    loadCoupons();
  }, []);

  const loadStats = async () => {
    try {
      const [ordersResult, clientsResult] = await Promise.all([
        supabase.from('orders').select('status'),
        supabase.from('clients').select('*', { count: 'exact', head: true })
      ]);

      const statusCounts: OrderStats = {
        creating_art: 0,
        open: 0,
        in_production: 0,
        awaiting_pickup: 0,
        in_transit: 0,
        delivered: 0,
        awaiting_payment: 0,
      };

      ordersResult.data?.forEach(order => {
        if (order.status && statusCounts.hasOwnProperty(order.status)) {
          statusCounts[order.status as keyof OrderStats]++;
        }
      });

      setOrderStats(statusCounts);
      setStats({
        clients: clientsResult.count || 0,
        budgets: 0,
        orders: ordersResult.data?.length || 0,
        deliveries: statusCounts.delivered,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const loadClients = async () => {
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setClients(data || []);
    } catch (error) {
      console.error('Error loading clients:', error);
    }
  };

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 10) {
      return numbers.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
    }
    return numbers.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
  };

  const formatCPF = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{0,2})/, '$1.$2.$3-$4');
  };

  const formatCEP = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    return numbers.replace(/(\d{5})(\d{0,3})/, '$1-$2');
  };

  const handleClientFormChange = (field: string, value: string) => {
    let formattedValue = value;

    if (field === 'whatsapp') {
      formattedValue = formatPhone(value);
    } else if (field === 'cpf') {
      formattedValue = formatCPF(value);
    } else if (field === 'cep') {
      formattedValue = formatCEP(value);
    }

    setClientForm(prev => ({ ...prev, [field]: formattedValue }));
  };

  const resetClientForm = () => {
    setClientForm({
      name: '',
      whatsapp: '',
      email: '',
      cpf: '',
      cep: '',
      state: 'SP',
      city: '',
      neighborhood: '',
      street: '',
      number: '',
      notes: '',
    });
    setShowClientForm(false);
  };

  const handleSaveClient = async () => {
    if (!clientForm.name.trim() || !clientForm.whatsapp.trim()) {
      alert('Nome e WhatsApp são obrigatórios');
      return;
    }

    try {
      const { error } = await supabase
        .from('clients')
        .insert([{
          name: clientForm.name,
          whatsapp: clientForm.whatsapp,
          email: clientForm.email || null,
          cpf: clientForm.cpf || null,
          cep: clientForm.cep || null,
          state: clientForm.state || null,
          city: clientForm.city || null,
          neighborhood: clientForm.neighborhood || null,
          street: clientForm.street || null,
          number: clientForm.number || null,
          notes: clientForm.notes || null,
        }]);

      if (error) throw error;

      await loadClients();
      await loadStats();
      resetClientForm();
    } catch (error) {
      console.error('Error saving client:', error);
      alert('Erro ao cadastrar cliente');
    }
  };

  const handleDeleteClient = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este cliente?')) return;

    try {
      const { error } = await supabase
        .from('clients')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await loadClients();
      await loadStats();
    } catch (error) {
      console.error('Error deleting client:', error);
      alert('Erro ao excluir cliente');
    }
  };

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  const loadInternalProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('internal_products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInternalProducts(data || []);
    } catch (error) {
      console.error('Error loading internal products:', error);
    }
  };

  const resetProductForm = () => {
    setProductForm({
      category_id: '',
      name: '',
      description: '',
      size: '',
      printing: '',
      paper_material: '',
      finishing: '',
      production_time: '',
      active: true,
    });
    setPriceVariations([]);
    setNewVariation({ quantity: 0, price: 0, cost: 0 });
    setShowProductForm(false);
    setShowCategorySelector(false);
  };

  const handleAddPriceVariation = () => {
    if (newVariation.quantity <= 0 || newVariation.price <= 0) {
      alert('Quantidade e preço devem ser maiores que zero');
      return;
    }

    setPriceVariations([...priceVariations, { ...newVariation }]);
    setNewVariation({ quantity: 0, price: 0, cost: 0 });
  };

  const handleRemovePriceVariation = (index: number) => {
    setPriceVariations(priceVariations.filter((_, i) => i !== index));
  };

  const handleSaveInternalProduct = async () => {
    if (!productForm.name.trim()) {
      alert('Nome do produto é obrigatório');
      return;
    }

    if (priceVariations.length === 0) {
      alert('Adicione pelo menos uma variação de preço');
      return;
    }

    try {
      const { error } = await supabase
        .from('internal_products')
        .insert([{
          category_id: productForm.category_id || null,
          name: productForm.name,
          description: productForm.description || null,
          size: productForm.size || null,
          printing: productForm.printing || null,
          paper_material: productForm.paper_material || null,
          finishing: productForm.finishing || null,
          production_time: productForm.production_time || null,
          price_variations: priceVariations,
          active: productForm.active,
        }]);

      if (error) throw error;

      await loadInternalProducts();
      resetProductForm();
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Erro ao cadastrar produto');
    }
  };

  const handleDeleteInternalProduct = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este produto?')) return;

    try {
      const { error } = await supabase
        .from('internal_products')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await loadInternalProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Erro ao excluir produto');
    }
  };

  const handleToggleProductActive = async (id: string, currentActive: boolean) => {
    try {
      const { error } = await supabase
        .from('internal_products')
        .update({ active: !currentActive })
        .eq('id', id);

      if (error) throw error;

      await loadInternalProducts();
    } catch (error) {
      console.error('Error toggling product active:', error);
      alert('Erro ao atualizar produto');
    }
  };

  const loadBudgets = async () => {
    try {
      const { data, error } = await supabase
        .from('budgets')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBudgets(data || []);
    } catch (error) {
      console.error('Error loading budgets:', error);
    }
  };

  const resetBudgetForm = () => {
    setBudgetForm({
      client_id: '',
      observations: '',
      validity_date: '',
    });
    setBudgetItems([]);
    setShowBudgetForm(false);
  };

  const resetItemForm = () => {
    setItemForm({
      internal_product_id: '',
      custom_name: '',
      description: '',
      quantity: 1,
      unit_price: 0,
    });
    setShowAddItemModal(false);
  };

  const handleAddItem = () => {
    if (!itemForm.custom_name.trim() || itemForm.quantity <= 0 || itemForm.unit_price <= 0) {
      alert('Preencha nome, quantidade e preço do item');
      return;
    }

    const newItem: BudgetItem = {
      internal_product_id: itemForm.internal_product_id || undefined,
      custom_name: itemForm.custom_name,
      description: itemForm.description,
      quantity: itemForm.quantity,
      unit_price: itemForm.unit_price,
      total: itemForm.quantity * itemForm.unit_price,
    };

    setBudgetItems([...budgetItems, newItem]);
    resetItemForm();
  };

  const handleRemoveItem = (index: number) => {
    setBudgetItems(budgetItems.filter((_, i) => i !== index));
  };

  const handleSelectInternalProduct = (product: InternalProduct, variation: PriceVariation) => {
    setItemForm({
      internal_product_id: product.id,
      custom_name: product.name,
      description: `${product.description || ''} ${product.size || ''} ${product.printing || ''} ${product.paper_material || ''} ${product.finishing || ''}`.trim(),
      quantity: variation.quantity,
      unit_price: variation.price,
    });
  };

  const calculateBudgetTotal = () => {
    return budgetItems.reduce((sum, item) => sum + item.total, 0);
  };

  const handleSaveBudget = async () => {
    if (budgetItems.length === 0) {
      alert('Adicione pelo menos um item ao orçamento');
      return;
    }

    try {
      const total = calculateBudgetTotal();

      const { data: budgetData, error: budgetError } = await supabase
        .from('budgets')
        .insert([{
          client_id: budgetForm.client_id || null,
          observations: budgetForm.observations || null,
          validity_date: budgetForm.validity_date || null,
          total: total,
          status: 'draft',
        }])
        .select()
        .single();

      if (budgetError) throw budgetError;

      const itemsToInsert = budgetItems.map(item => ({
        budget_id: budgetData.id,
        internal_product_id: item.internal_product_id || null,
        custom_name: item.custom_name,
        description: item.description || null,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total: item.total,
      }));

      const { error: itemsError } = await supabase
        .from('budget_items')
        .insert(itemsToInsert);

      if (itemsError) throw itemsError;

      await loadBudgets();
      resetBudgetForm();
      alert('Orçamento cadastrado com sucesso!');
    } catch (error) {
      console.error('Error saving budget:', error);
      alert('Erro ao cadastrar orçamento');
    }
  };

  const handleDeleteBudget = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este orçamento?')) return;

    try {
      const { error } = await supabase
        .from('budgets')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await loadBudgets();
    } catch (error) {
      console.error('Error deleting budget:', error);
      alert('Erro ao excluir orçamento');
    }
  };

  const loadOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error loading orders:', error);
    }
  };

  const resetOrderForm = () => {
    setOrderForm({
      client_id: '',
      customer_name: '',
      customer_phone: '',
      customer_cpf: '',
      customer_email: '',
      customer_cep: '',
      customer_state: 'SP',
      customer_city: '',
      customer_neighborhood: '',
      customer_street: '',
      customer_number: '',
      status: 'open',
      delivery_date: '',
      notes: '',
      internal_notes: '',
    });
    setOrderItems([]);
    setShowOrderForm(false);
  };

  const resetOrderItemForm = () => {
    setOrderItemForm({
      internal_product_id: '',
      custom_name: '',
      description: '',
      quantity: 1,
      unit_price: 0,
    });
    setShowAddOrderItemModal(false);
  };

  const handleAddOrderItem = () => {
    if (!orderItemForm.custom_name.trim() || orderItemForm.quantity <= 0 || orderItemForm.unit_price <= 0) {
      alert('Preencha nome, quantidade e preço do item');
      return;
    }

    const newItem: OrderItem = {
      internal_product_id: orderItemForm.internal_product_id || undefined,
      custom_name: orderItemForm.custom_name,
      description: orderItemForm.description,
      quantity: orderItemForm.quantity,
      unit_price: orderItemForm.unit_price,
      total: orderItemForm.quantity * orderItemForm.unit_price,
    };

    setOrderItems([...orderItems, newItem]);
    resetOrderItemForm();
  };

  const handleRemoveOrderItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const handleSelectInternalProductForOrder = (product: InternalProduct, variation: PriceVariation) => {
    setOrderItemForm({
      internal_product_id: product.id,
      custom_name: product.name,
      description: `${product.description || ''} ${product.size || ''} ${product.printing || ''} ${product.paper_material || ''} ${product.finishing || ''}`.trim(),
      quantity: variation.quantity,
      unit_price: variation.price,
    });
  };

  const calculateOrderTotal = () => {
    return orderItems.reduce((sum, item) => sum + item.total, 0);
  };

  const handleSelectClient = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    if (client) {
      setOrderForm({
        ...orderForm,
        client_id: clientId,
        customer_name: client.name,
        customer_phone: client.whatsapp,
        customer_cpf: client.cpf || '',
        customer_email: client.email || '',
        customer_cep: client.cep || '',
        customer_state: client.state || 'SP',
        customer_city: client.city || '',
        customer_neighborhood: client.neighborhood || '',
        customer_street: client.street || '',
        customer_number: client.number || '',
      });
    }
  };

  const handleSaveOrder = async () => {
    if (!orderForm.customer_name.trim() || !orderForm.customer_phone.trim()) {
      alert('Preencha nome e telefone do cliente');
      return;
    }

    if (orderItems.length === 0) {
      alert('Adicione pelo menos um item ao pedido');
      return;
    }

    try {
      const total = calculateOrderTotal();

      const { error } = await supabase
        .from('orders')
        .insert([{
          client_id: orderForm.client_id || null,
          customer_name: orderForm.customer_name,
          customer_phone: orderForm.customer_phone,
          customer_cpf: orderForm.customer_cpf || null,
          customer_email: orderForm.customer_email || null,
          customer_cep: orderForm.customer_cep || null,
          customer_state: orderForm.customer_state || null,
          customer_city: orderForm.customer_city || null,
          customer_neighborhood: orderForm.customer_neighborhood || null,
          customer_street: orderForm.customer_street || null,
          customer_number: orderForm.customer_number || null,
          items: orderItems,
          total: total,
          status: orderForm.status,
          delivery_date: orderForm.delivery_date || null,
          notes: orderForm.notes || null,
          internal_notes: orderForm.internal_notes || null,
        }]);

      if (error) throw error;

      await loadOrders();
      await loadStats();
      resetOrderForm();
      alert('Pedido cadastrado com sucesso!');
    } catch (error) {
      console.error('Error saving order:', error);
      alert('Erro ao cadastrar pedido');
    }
  };

  const handleDeleteOrder = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este pedido?')) return;

    try {
      const { error } = await supabase
        .from('orders')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await loadOrders();
      await loadStats();
    } catch (error) {
      console.error('Error deleting order:', error);
      alert('Erro ao excluir pedido');
    }
  };

  const loadOnlineOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const orders = data || [];
      setOnlineOrders(orders);

      const stats = {
        total: orders.length,
        pending: orders.filter(o => o.status === 'pending').length,
        approved: orders.filter(o => o.status === 'processing' || o.status === 'completed').length,
        rejected: orders.filter(o => o.status === 'cancelled').length,
        revenue: orders
          .filter(o => o.status === 'completed')
          .reduce((sum, o) => sum + Number(o.total), 0),
      };

      setOnlineOrdersStats(stats);
    } catch (error) {
      console.error('Error loading online orders:', error);
    }
  };

  const handleRefreshOnlineOrders = () => {
    loadOnlineOrders();
  };

  const handleExportCSV = () => {
    const headers = ['Data', 'Cliente', 'Telefone', 'E-mail', 'Total', 'Status'];
    const rows = filteredOnlineOrders.map(order => [
      new Date(order.created_at).toLocaleDateString('pt-BR'),
      order.customer_name,
      order.customer_phone,
      order.customer_email || '',
      `R$ ${order.total.toFixed(2)}`,
      order.status,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `pedidos-online-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const filteredOnlineOrders = onlineOrdersFilter === 'all'
    ? onlineOrders
    : onlineOrders.filter(order => {
        switch (onlineOrdersFilter) {
          case 'pending':
            return order.status === 'pending';
          case 'approved':
            return order.status === 'processing' || order.status === 'completed';
          case 'rejected':
            return order.status === 'cancelled';
          default:
            return true;
        }
      });

  const loadTransactions = async () => {
    try {
      const daysAgo = parseInt(financialPeriod);
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - daysAgo);

      const { data, error } = await supabase
        .from('financial_transactions')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: false });

      if (error) throw error;

      const txs = data || [];
      setTransactions(txs);

      const incomeReceived = txs
        .filter(t => t.type === 'income' && t.status === 'paid')
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const incomeToReceive = txs
        .filter(t => t.type === 'income' && t.status === 'pending')
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const expensesPaid = txs
        .filter(t => t.type === 'expense' && t.status === 'paid')
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const balance = incomeReceived - expensesPaid;

      setFinancialStats({
        received: incomeReceived,
        toReceive: incomeToReceive,
        paidExpenses: expensesPaid,
        balance,
      });
    } catch (error) {
      console.error('Error loading transactions:', error);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, [financialPeriod]);

  const handleOpenIncomeModal = () => {
    setTransactionForm({
      type: 'income',
      description: '',
      amount: '',
      payment_method: '',
      status: 'pending',
      due_date: '',
      notes: '',
    });
    setShowIncomeModal(true);
  };

  const handleOpenExpenseModal = () => {
    setTransactionForm({
      type: 'expense',
      description: '',
      amount: '',
      payment_method: '',
      status: 'pending',
      due_date: '',
      notes: '',
    });
    setShowExpenseModal(true);
  };

  const handleCloseModals = () => {
    setShowIncomeModal(false);
    setShowExpenseModal(false);
  };

  const handleSubmitTransaction = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!transactionForm.description || !transactionForm.amount || !transactionForm.due_date) {
      alert('Preencha todos os campos obrigatórios');
      return;
    }

    try {
      const { error } = await supabase
        .from('financial_transactions')
        .insert({
          type: transactionForm.type,
          description: transactionForm.description,
          amount: parseFloat(transactionForm.amount),
          payment_method: transactionForm.payment_method || null,
          status: transactionForm.status,
          due_date: transactionForm.due_date,
          notes: transactionForm.notes || null,
        });

      if (error) throw error;

      await loadTransactions();
      handleCloseModals();
    } catch (error) {
      console.error('Error creating transaction:', error);
      alert('Erro ao cadastrar transação');
    }
  };

  const getFilteredTransactions = () => {
    let filtered = transactions;

    if (financialTypeFilter !== 'all') {
      filtered = filtered.filter(t => t.type === financialTypeFilter);
    }

    if (financialStatusFilter !== 'all') {
      filtered = filtered.filter(t => t.status === financialStatusFilter);
    }

    if (financialSearch) {
      const search = financialSearch.toLowerCase();
      filtered = filtered.filter(t =>
        t.description.toLowerCase().includes(search)
      );
    }

    return filtered;
  };

  const filteredTransactions = getFilteredTransactions();

  const getDateRangeText = () => {
    const days = parseInt(financialPeriod);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const endDate = new Date();

    return `Exibindo resultados de ${startDate.toLocaleDateString('pt-BR')} até ${endDate.toLocaleDateString('pt-BR')}`;
  };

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

  const loadCoupons = async () => {
    try {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCoupons(data || []);
    } catch (error) {
      console.error('Error loading coupons:', error);
    }
  };

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!couponForm.code || !couponForm.discount_value) {
      alert('Preencha o código e o valor do desconto');
      return;
    }

    try {
      if (editingCoupon) {
        const { error } = await supabase
          .from('coupons')
          .update({
            code: couponForm.code.toUpperCase(),
            description: couponForm.description,
            discount_type: couponForm.discount_type,
            discount_value: couponForm.discount_value,
            min_purchase_amount: couponForm.min_purchase_amount || null,
            max_discount_amount: couponForm.max_discount_amount || null,
            usage_limit: couponForm.usage_limit || null,
            valid_from: couponForm.valid_from,
            valid_until: couponForm.valid_until || null,
            active: couponForm.active,
          })
          .eq('id', editingCoupon.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('coupons')
          .insert({
            code: couponForm.code.toUpperCase(),
            description: couponForm.description,
            discount_type: couponForm.discount_type,
            discount_value: couponForm.discount_value,
            min_purchase_amount: couponForm.min_purchase_amount || null,
            max_discount_amount: couponForm.max_discount_amount || null,
            usage_limit: couponForm.usage_limit || null,
            valid_from: couponForm.valid_from,
            valid_until: couponForm.valid_until || null,
            active: couponForm.active,
          });

        if (error) throw error;
      }

      await loadCoupons();
      setShowCouponForm(false);
      setEditingCoupon(null);
      setCouponForm({
        code: '',
        description: '',
        discount_type: 'percentage',
        discount_value: 0,
        min_purchase_amount: 0,
        max_discount_amount: 0,
        usage_limit: 0,
        valid_from: new Date().toISOString().split('T')[0],
        valid_until: '',
        active: true,
      });
    } catch (error) {
      console.error('Error saving coupon:', error);
      alert('Erro ao salvar cupom');
    }
  };

  const handleEditCoupon = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setCouponForm({
      code: coupon.code,
      description: coupon.description || '',
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      min_purchase_amount: coupon.min_purchase_amount || 0,
      max_discount_amount: coupon.max_discount_amount || 0,
      usage_limit: coupon.usage_limit || 0,
      valid_from: coupon.valid_from.split('T')[0],
      valid_until: coupon.valid_until ? coupon.valid_until.split('T')[0] : '',
      active: coupon.active,
    });
    setShowCouponForm(true);
  };

  const handleDeleteCoupon = async (id: string) => {
    if (!confirm('Deseja realmente excluir este cupom?')) return;

    try {
      const { error } = await supabase
        .from('coupons')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadCoupons();
    } catch (error) {
      console.error('Error deleting coupon:', error);
      alert('Erro ao excluir cupom');
    }
  };

  const handleFilterReports = async () => {
    if (!reportsStartDate || !reportsEndDate) {
      alert('Selecione as datas inicial e final');
      return;
    }

    try {
      const { data: ordersData, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .gte('created_at', reportsStartDate)
        .lte('created_at', reportsEndDate + 'T23:59:59')
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;

      const { data: budgetsData, error: budgetsError } = await supabase
        .from('budgets')
        .select('*')
        .gte('created_at', reportsStartDate)
        .lte('created_at', reportsEndDate + 'T23:59:59')
        .order('created_at', { ascending: false });

      if (budgetsError) throw budgetsError;

      setReportData({
        orders: ordersData || [],
        budgets: budgetsData || [],
      });
    } catch (error) {
      console.error('Error loading reports:', error);
      alert('Erro ao carregar relatórios');
    }
  };

  const handleExportOrdersReport = () => {
    const headers = ['Data', 'Cliente', 'Telefone', 'Status', 'Total'];
    const rows = reportData.orders.map(order => [
      new Date(order.created_at).toLocaleDateString('pt-BR'),
      order.customer_name,
      order.customer_phone,
      order.status,
      `R$ ${order.total.toFixed(2)}`,
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `relatorio-pedidos-${reportsStartDate}-${reportsEndDate}.csv`;
    link.click();
  };

  const handleExportBudgetsReport = () => {
    const headers = ['Data', 'Cliente', 'Status', 'Validade', 'Total'];
    const rows = reportData.budgets.map(budget => {
      const client = clients.find(c => c.id === budget.client_id);
      return [
        new Date(budget.created_at).toLocaleDateString('pt-BR'),
        client?.name || 'N/A',
        budget.status,
        budget.validity_date ? new Date(budget.validity_date).toLocaleDateString('pt-BR') : '-',
        `R$ ${budget.total.toFixed(2)}`,
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `relatorio-orcamentos-${reportsStartDate}-${reportsEndDate}.csv`;
    link.click();
  };

  const menuItems = [
    { id: 'overview' as ManagementPage, label: 'Visão Geral', icon: LayoutGrid },
    { id: 'clients' as ManagementPage, label: 'Clientes', icon: Users },
    { id: 'internal-products' as ManagementPage, label: 'Produtos Internos', icon: Package },
    { id: 'budgets' as ManagementPage, label: 'Orçamentos', icon: FileText },
    { id: 'orders' as ManagementPage, label: 'Pedidos', icon: ShoppingBag },
    { id: 'online-orders' as ManagementPage, label: 'Pedidos Online', icon: Globe },
    { id: 'financial' as ManagementPage, label: 'Financeiro', icon: DollarSign },
    { id: 'payment-methods' as ManagementPage, label: 'Pagamentos', icon: CreditCard },
    { id: 'coupons' as ManagementPage, label: 'Cupons', icon: Tag },
    { id: 'reports' as ManagementPage, label: 'Relatórios', icon: BarChart3 },
  ];

  const orderStatusConfig = [
    {
      status: 'creating_art',
      label: 'Criando Arte',
      color: 'border-pink-500',
      bgColor: 'bg-pink-50 dark:bg-pink-900/20',
      icon: '🎨',
    },
    {
      status: 'open',
      label: 'Em Aberto',
      color: 'border-yellow-500',
      bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
      icon: '⏱️',
    },
    {
      status: 'in_production',
      label: 'Em Produção',
      color: 'border-purple-500',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20',
      icon: '🏭',
    },
    {
      status: 'awaiting_pickup',
      label: 'Aguardando Retirada',
      color: 'border-cyan-500',
      bgColor: 'bg-cyan-50 dark:bg-cyan-900/20',
      icon: '📦',
    },
    {
      status: 'in_transit',
      label: 'Em Transporte',
      color: 'border-blue-500',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
      icon: '🚚',
    },
    {
      status: 'delivered',
      label: 'Entregue',
      color: 'border-green-500',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
      icon: '✅',
    },
    {
      status: 'awaiting_payment',
      label: 'Aguardando Pagamento',
      color: 'border-orange-500',
      bgColor: 'bg-orange-50 dark:bg-orange-900/20',
      icon: '💳',
    },
  ];

  const renderContent = () => {
    switch (currentPage) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3 mb-2">
                  <Users2 className="w-5 h-5 text-blue-600" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Clientes</span>
                </div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.clients}</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3 mb-2">
                  <Receipt className="w-5 h-5 text-purple-600" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Orçamentos</span>
                </div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.budgets}</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3 mb-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Pedidos</span>
                </div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.orders}</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3 mb-2">
                  <PackageCheck className="w-5 h-5 text-orange-600" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Entregas</span>
                </div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.deliveries}</p>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Painel de Pedidos</h2>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Buscar por nome, e-mail ou CP"
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button className="px-4 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">
                    Ver todos →
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
                {orderStatusConfig.map((config) => {
                  const count = orderStats[config.status as keyof OrderStats];
                  return (
                    <div
                      key={config.status}
                      className={`${config.bgColor} rounded-lg p-4 border-t-4 ${config.color} min-h-[200px]`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{config.icon}</span>
                          <span className="text-sm font-semibold text-gray-900 dark:text-white">
                            {config.label}
                          </span>
                        </div>
                        <span className="text-lg font-bold text-gray-900 dark:text-white">{count}</span>
                      </div>
                      <div className="text-center py-12 text-gray-500 dark:text-gray-400 text-sm">
                        Nenhum pedido
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );

      case 'clients':
        const filteredClients = clients.filter(client =>
          client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          client.whatsapp.includes(searchTerm) ||
          (client.email && client.email.toLowerCase().includes(searchTerm.toLowerCase()))
        );

        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar cliente..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <button
                onClick={() => setShowClientForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Novo Cliente
              </button>
            </div>

            {showClientForm && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Novo Cliente</h2>
                    <button
                      onClick={resetClientForm}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-6 space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Nome *
                      </label>
                      <input
                        type="text"
                        value={clientForm.name}
                        onChange={(e) => handleClientFormChange('name', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Nome completo"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        WhatsApp *
                      </label>
                      <input
                        type="text"
                        value={clientForm.whatsapp}
                        onChange={(e) => handleClientFormChange('whatsapp', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="(00) 00000-0000"
                        maxLength={15}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        E-mail
                      </label>
                      <input
                        type="email"
                        value={clientForm.email}
                        onChange={(e) => handleClientFormChange('email', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="email@example.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        CPF
                      </label>
                      <input
                        type="text"
                        value={clientForm.cpf}
                        onChange={(e) => handleClientFormChange('cpf', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="000.000.000-00"
                        maxLength={14}
                      />
                    </div>

                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Endereço</h3>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            CEP
                          </label>
                          <input
                            type="text"
                            value={clientForm.cep}
                            onChange={(e) => handleClientFormChange('cep', e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="00000-000"
                            maxLength={9}
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Estado
                          </label>
                          <input
                            type="text"
                            value={clientForm.state}
                            onChange={(e) => handleClientFormChange('state', e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="SP"
                            maxLength={2}
                          />
                        </div>
                      </div>

                      <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Cidade
                        </label>
                        <input
                          type="text"
                          value={clientForm.city}
                          onChange={(e) => handleClientFormChange('city', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Cidade"
                        />
                      </div>

                      <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Bairro
                        </label>
                        <input
                          type="text"
                          value={clientForm.neighborhood}
                          onChange={(e) => handleClientFormChange('neighborhood', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Bairro"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-4 mt-4">
                        <div className="col-span-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Rua
                          </label>
                          <input
                            type="text"
                            value={clientForm.street}
                            onChange={(e) => handleClientFormChange('street', e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Rua"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Número
                          </label>
                          <input
                            type="text"
                            value={clientForm.number}
                            onChange={(e) => handleClientFormChange('number', e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Nº"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Observações
                      </label>
                      <textarea
                        value={clientForm.notes}
                        onChange={(e) => handleClientFormChange('notes', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={3}
                        placeholder="Observações adicionais..."
                      />
                    </div>
                  </div>

                  <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-6 flex items-center justify-end gap-3">
                    <button
                      onClick={resetClientForm}
                      className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleSaveClient}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                    >
                      Cadastrar
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Nome
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        WhatsApp
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        E-mail
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Cidade
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredClients.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                          Nenhum cliente cadastrado
                        </td>
                      </tr>
                    ) : (
                      filteredClients.map((client) => (
                        <tr key={client.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                            {client.name}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {client.whatsapp}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {client.email || '-'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {client.city || '-'}
                          </td>
                          <td className="px-6 py-4 text-sm text-right">
                            <button
                              onClick={() => handleDeleteClient(client.id)}
                              className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'internal-products':
        const selectedCategory = categories.find(c => c.id === productForm.category_id);

        return (
          <div className="space-y-4">
            <div className="flex items-center justify-end">
              <button
                onClick={() => setShowProductForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Novo Produto
              </button>
            </div>

            {showProductForm && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Novo Produto Interno</h2>
                    <button
                      onClick={resetProductForm}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-6 space-y-4">
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      Produtos internos são usados apenas em pedidos e orçamentos.
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Produto Personalizado
                      </label>
                      <div className="flex items-center gap-2">
                        {!showCategorySelector && !selectedCategory && (
                          <button
                            onClick={() => setShowCategorySelector(true)}
                            className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                            Categoria selecionada
                          </button>
                        )}
                        {selectedCategory && (
                          <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                            <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
                              {selectedCategory.name}
                            </span>
                            <button
                              onClick={() => {
                                setProductForm({ ...productForm, category_id: '' });
                                setShowCategorySelector(true);
                              }}
                              className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                            >
                              Alterar
                            </button>
                          </div>
                        )}
                      </div>

                      {showCategorySelector && (
                        <div className="mt-2 p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900">
                          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                            {categories.map((cat) => (
                              <button
                                key={cat.id}
                                onClick={() => {
                                  setProductForm({ ...productForm, category_id: cat.id });
                                  setShowCategorySelector(false);
                                }}
                                className="p-2 text-left border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-white dark:hover:bg-gray-800 transition-colors"
                              >
                                <span className="text-sm text-gray-900 dark:text-white">{cat.name}</span>
                              </button>
                            ))}
                          </div>
                          <button
                            onClick={() => setShowCategorySelector(false)}
                            className="mt-2 text-sm text-gray-600 dark:text-gray-400 hover:underline"
                          >
                            Cancelar
                          </button>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Nome do Produto *
                      </label>
                      <input
                        type="text"
                        value={productForm.name}
                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Nome do produto personalizado"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Descrição
                      </label>
                      <textarea
                        value={productForm.description}
                        onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={2}
                        placeholder="Descrição livre do produto (tamanho, especificações, etc.)"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Tamanho
                        </label>
                        <input
                          type="text"
                          value={productForm.size}
                          onChange={(e) => setProductForm({ ...productForm, size: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Ex: 10x15cm, A4, etc."
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Impressão
                        </label>
                        <input
                          type="text"
                          value={productForm.printing}
                          onChange={(e) => setProductForm({ ...productForm, printing: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Ex: Colorido, P&B"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Papel/Material
                        </label>
                        <input
                          type="text"
                          value={productForm.paper_material}
                          onChange={(e) => setProductForm({ ...productForm, paper_material: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Ex: Couchê 300g"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Acabamento
                        </label>
                        <input
                          type="text"
                          value={productForm.finishing}
                          onChange={(e) => setProductForm({ ...productForm, finishing: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Ex: Laminação fosca"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Prazo de Produção
                      </label>
                      <input
                        type="text"
                        value={productForm.production_time}
                        onChange={(e) => setProductForm({ ...productForm, production_time: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Ex: 5 a 7 dias úteis"
                      />
                    </div>

                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        Preços por Quantidade *
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                        Defina preços e custos opcionais para diferentes quantidades
                      </p>

                      <div className="space-y-2 mb-4">
                        {priceVariations.map((variation, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg"
                          >
                            <div className="flex-1 grid grid-cols-3 gap-3 text-sm">
                              <div>
                                <span className="text-gray-600 dark:text-gray-400">Qtd:</span>{' '}
                                <span className="font-medium text-gray-900 dark:text-white">
                                  {variation.quantity}
                                </span>
                              </div>
                              <div>
                                <span className="text-gray-600 dark:text-gray-400">Preço:</span>{' '}
                                <span className="font-medium text-gray-900 dark:text-white">
                                  R$ {variation.price.toFixed(2)}
                                </span>
                              </div>
                              <div>
                                <span className="text-gray-600 dark:text-gray-400">Custo:</span>{' '}
                                <span className="font-medium text-gray-900 dark:text-white">
                                  {variation.cost ? `R$ ${variation.cost.toFixed(2)}` : '-'}
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={() => handleRemovePriceVariation(index)}
                              className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-4 gap-3">
                        <input
                          type="number"
                          value={newVariation.quantity || ''}
                          onChange={(e) => setNewVariation({ ...newVariation, quantity: Number(e.target.value) })}
                          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Quantidade"
                        />
                        <input
                          type="number"
                          step="0.01"
                          value={newVariation.price || ''}
                          onChange={(e) => setNewVariation({ ...newVariation, price: Number(e.target.value) })}
                          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Preço"
                        />
                        <input
                          type="number"
                          step="0.01"
                          value={newVariation.cost || ''}
                          onChange={(e) => setNewVariation({ ...newVariation, cost: Number(e.target.value) })}
                          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Custo (opcional)"
                        />
                        <button
                          onClick={handleAddPriceVariation}
                          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                        >
                          Adicionar
                        </button>
                      </div>

                      {priceVariations.length === 0 && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                          Adicione pelo menos uma variação de preço por quantidade.
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="productActive"
                        checked={productForm.active}
                        onChange={(e) => setProductForm({ ...productForm, active: e.target.checked })}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label htmlFor="productActive" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Produto ativo
                      </label>
                    </div>
                  </div>

                  <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-6 flex items-center justify-end gap-3">
                    <button
                      onClick={resetProductForm}
                      className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleSaveInternalProduct}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                    >
                      Cadastrar
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Nome
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Categoria
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Variações
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {internalProducts.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                          Nenhum produto cadastrado
                        </td>
                      </tr>
                    ) : (
                      internalProducts.map((product) => {
                        const category = categories.find(c => c.id === product.category_id);
                        return (
                          <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                              {product.name}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                              {category?.name || '-'}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                              {product.price_variations.length} preço(s)
                            </td>
                            <td className="px-6 py-4 text-center">
                              <button
                                onClick={() => handleToggleProductActive(product.id, product.active)}
                                className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  product.active
                                    ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                                }`}
                              >
                                {product.active ? 'Ativo' : 'Inativo'}
                              </button>
                            </td>
                            <td className="px-6 py-4 text-sm text-right">
                              <button
                                onClick={() => handleDeleteInternalProduct(product.id)}
                                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'budgets':
        const budgetTotal = calculateBudgetTotal();
        const selectedClient = clients.find(c => c.id === budgetForm.client_id);

        return (
          <div className="space-y-4">
            <div className="flex items-center justify-end">
              <button
                onClick={() => setShowBudgetForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Novo Orçamento
              </button>
            </div>

            {showBudgetForm && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg max-w-5xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Novo Orçamento</h2>
                    <button
                      onClick={resetBudgetForm}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-6">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                      Crie um orçamento para enviar ao cliente
                    </p>

                    <div className="grid grid-cols-3 gap-6">
                      <div className="col-span-2 space-y-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Cliente
                          </label>
                          <select
                            value={budgetForm.client_id}
                            onChange={(e) => setBudgetForm({ ...budgetForm, client_id: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Selecione um cliente (opcional)</option>
                            {clients.map(client => (
                              <option key={client.id} value={client.id}>
                                {client.name} - {client.whatsapp}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              Itens do Orçamento
                            </h3>
                            <button
                              onClick={() => setShowAddItemModal(true)}
                              className="flex items-center gap-2 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
                            >
                              <Plus className="w-4 h-4" />
                              Adicionar Item
                            </button>
                          </div>

                          {budgetItems.length === 0 ? (
                            <div className="p-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-center">
                              <p className="text-gray-500 dark:text-gray-400">
                                Nenhum item adicionado. Clique em "Adicionar Item" para começar.
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {budgetItems.map((item, index) => (
                                <div
                                  key={index}
                                  className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg flex items-start justify-between"
                                >
                                  <div className="flex-1">
                                    <h4 className="font-medium text-gray-900 dark:text-white">
                                      {item.custom_name}
                                    </h4>
                                    {item.description && (
                                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                        {item.description}
                                      </p>
                                    )}
                                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                                      <span>Qtd: {item.quantity}</span>
                                      <span>Preço Unit.: R$ {item.unit_price.toFixed(2)}</span>
                                      <span className="font-medium text-gray-900 dark:text-white">
                                        Total: R$ {item.total.toFixed(2)}
                                      </span>
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => handleRemoveItem(index)}
                                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors ml-4"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Observações
                          </label>
                          <textarea
                            value={budgetForm.observations}
                            onChange={(e) => setBudgetForm({ ...budgetForm, observations: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            rows={3}
                            placeholder="Condições, prazos, formas de pagamento..."
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Validade do orçamento
                          </label>
                          <input
                            type="date"
                            value={budgetForm.validity_date}
                            onChange={(e) => setBudgetForm({ ...budgetForm, validity_date: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      <div className="col-span-1">
                        <div className="sticky top-6 bg-gray-50 dark:bg-gray-900 rounded-lg p-6 space-y-4">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Resumo</h3>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-400">
                                Itens ({budgetItems.length})
                              </span>
                              <span className="text-gray-900 dark:text-white">
                                R$ {budgetTotal.toFixed(2)}
                              </span>
                            </div>
                          </div>

                          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                            <div className="flex items-center justify-between">
                              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                                Total
                              </span>
                              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                                R$ {budgetTotal.toFixed(2)}
                              </span>
                            </div>
                          </div>

                          <button
                            onClick={handleSaveBudget}
                            className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                          >
                            Salvar Orçamento
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {showAddItemModal && (
              <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Adicionar Item</h2>
                    <button
                      onClick={resetItemForm}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-6 space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                        Produtos Internos
                      </h3>
                      <div className="max-h-64 overflow-y-auto space-y-2">
                        {internalProducts.filter(p => p.active).map(product => (
                          <div
                            key={product.id}
                            className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                          >
                            <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                              {product.name}
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {product.price_variations.map((variation, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => handleSelectInternalProduct(product, variation)}
                                  className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-sm hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                                >
                                  {variation.quantity}un - R$ {variation.price.toFixed(2)}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                        Ou crie um item personalizado
                      </h3>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Nome *
                          </label>
                          <input
                            type="text"
                            value={itemForm.custom_name}
                            onChange={(e) => setItemForm({ ...itemForm, custom_name: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Nome do item"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Descrição
                          </label>
                          <textarea
                            value={itemForm.description}
                            onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            rows={2}
                            placeholder="Descrição do item"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Quantidade *
                            </label>
                            <input
                              type="number"
                              value={itemForm.quantity}
                              onChange={(e) => setItemForm({ ...itemForm, quantity: Number(e.target.value) })}
                              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                              min="1"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Preço Unitário *
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={itemForm.unit_price}
                              onChange={(e) => setItemForm({ ...itemForm, unit_price: Number(e.target.value) })}
                              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                              min="0"
                            />
                          </div>
                        </div>

                        {itemForm.quantity > 0 && itemForm.unit_price > 0 && (
                          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-600 dark:text-gray-400">Total do item:</span>
                              <span className="text-xl font-bold text-gray-900 dark:text-white">
                                R$ {(itemForm.quantity * itemForm.unit_price).toFixed(2)}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-6 flex items-center justify-end gap-3">
                    <button
                      onClick={resetItemForm}
                      className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleAddItem}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                    >
                      Adicionar
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Cliente
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Data
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Total
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {budgets.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                          Nenhum orçamento cadastrado
                        </td>
                      </tr>
                    ) : (
                      budgets.map((budget) => {
                        const client = clients.find(c => c.id === budget.client_id);
                        return (
                          <tr key={budget.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                              {client?.name || 'Sem cliente'}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                              {new Date(budget.created_at).toLocaleDateString('pt-BR')}
                            </td>
                            <td className="px-6 py-4 text-sm text-right font-medium text-gray-900 dark:text-white">
                              R$ {budget.total.toFixed(2)}
                            </td>
                            <td className="px-6 py-4 text-center">
                              <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400">
                                {budget.status === 'draft' ? 'Rascunho' : budget.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-right">
                              <button
                                onClick={() => handleDeleteBudget(budget.id)}
                                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'orders':
        const orderTotal = calculateOrderTotal();

        return (
          <div className="space-y-4">
            <div className="flex items-center justify-end">
              <button
                onClick={() => setShowOrderForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Novo Pedido
              </button>
            </div>

            {showOrderForm && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
                <div className="bg-white dark:bg-gray-800 rounded-lg max-w-6xl w-full my-8">
                  <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between z-10">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Novo Pedido</h2>
                    <button
                      onClick={resetOrderForm}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-6 max-h-[calc(90vh-120px)] overflow-y-auto">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                      Cadastre um novo pedido manualmente
                    </p>

                    <div className="grid grid-cols-3 gap-6">
                      <div className="col-span-2 space-y-6">
                        <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 space-y-4">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Cliente</h3>

                          <div>
                            <select
                              value={orderForm.client_id}
                              onChange={(e) => handleSelectClient(e.target.value)}
                              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="">Selecione um cliente existente</option>
                              {clients.map(client => (
                                <option key={client.id} value={client.id}>
                                  {client.name} - {client.whatsapp}
                                </option>
                              ))}
                            </select>
                          </div>

                          <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                            Ou preencha os dados manualmente abaixo
                          </p>

                          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                            <h4 className="text-md font-medium text-gray-900 dark:text-white mb-4">
                              Dados do Cliente
                            </h4>

                            <div className="grid grid-cols-2 gap-4">
                              <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                  Nome Completo *
                                </label>
                                <input
                                  type="text"
                                  value={orderForm.customer_name}
                                  onChange={(e) => setOrderForm({ ...orderForm, customer_name: e.target.value })}
                                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  placeholder="Nome do cliente"
                                />
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                  WhatsApp *
                                </label>
                                <input
                                  type="text"
                                  value={orderForm.customer_phone}
                                  onChange={(e) => setOrderForm({ ...orderForm, customer_phone: e.target.value })}
                                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  placeholder="(00) 00000-0000"
                                />
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                  CPF
                                </label>
                                <input
                                  type="text"
                                  value={orderForm.customer_cpf}
                                  onChange={(e) => setOrderForm({ ...orderForm, customer_cpf: e.target.value })}
                                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  placeholder="000.000.000-00"
                                />
                              </div>

                              <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                  E-mail
                                </label>
                                <input
                                  type="email"
                                  value={orderForm.customer_email}
                                  onChange={(e) => setOrderForm({ ...orderForm, customer_email: e.target.value })}
                                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  placeholder="email@exemplo.com"
                                />
                              </div>

                              <div className="col-span-2">
                                <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                  Endereço
                                </h5>
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                  CEP
                                </label>
                                <input
                                  type="text"
                                  value={orderForm.customer_cep}
                                  onChange={(e) => setOrderForm({ ...orderForm, customer_cep: e.target.value })}
                                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  placeholder="00000-000"
                                />
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                  Estado
                                </label>
                                <input
                                  type="text"
                                  value={orderForm.customer_state}
                                  onChange={(e) => setOrderForm({ ...orderForm, customer_state: e.target.value })}
                                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  placeholder="SP"
                                />
                              </div>

                              <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                  Cidade
                                </label>
                                <input
                                  type="text"
                                  value={orderForm.customer_city}
                                  onChange={(e) => setOrderForm({ ...orderForm, customer_city: e.target.value })}
                                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  placeholder="Nome da cidade"
                                />
                              </div>

                              <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                  Bairro
                                </label>
                                <input
                                  type="text"
                                  value={orderForm.customer_neighborhood}
                                  onChange={(e) => setOrderForm({ ...orderForm, customer_neighborhood: e.target.value })}
                                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  placeholder="Nome do bairro"
                                />
                              </div>

                              <div className="col-span-1">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                  Rua
                                </label>
                                <input
                                  type="text"
                                  value={orderForm.customer_street}
                                  onChange={(e) => setOrderForm({ ...orderForm, customer_street: e.target.value })}
                                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  placeholder="Nome da rua"
                                />
                              </div>

                              <div className="col-span-1">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                  Número
                                </label>
                                <input
                                  type="text"
                                  value={orderForm.customer_number}
                                  onChange={(e) => setOrderForm({ ...orderForm, customer_number: e.target.value })}
                                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  placeholder="000"
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              Itens do Pedido
                            </h3>
                            <button
                              onClick={() => setShowAddOrderItemModal(true)}
                              className="flex items-center gap-2 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
                            >
                              <Plus className="w-4 h-4" />
                              Adicionar Item
                            </button>
                          </div>

                          {orderItems.length === 0 ? (
                            <div className="p-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-center">
                              <p className="text-gray-500 dark:text-gray-400">
                                Nenhum item adicionado. Clique em "Adicionar Item" para começar.
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {orderItems.map((item, index) => (
                                <div
                                  key={index}
                                  className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg flex items-start justify-between"
                                >
                                  <div className="flex-1">
                                    <h4 className="font-medium text-gray-900 dark:text-white">
                                      {item.custom_name}
                                    </h4>
                                    {item.description && (
                                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                        {item.description}
                                      </p>
                                    )}
                                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                                      <span>Qtd: {item.quantity}</span>
                                      <span>Preço Unit.: R$ {item.unit_price.toFixed(2)}</span>
                                      <span className="font-medium text-gray-900 dark:text-white">
                                        Total: R$ {item.total.toFixed(2)}
                                      </span>
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => handleRemoveOrderItem(index)}
                                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors ml-4"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 space-y-4">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Detalhes do Pedido
                          </h3>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Status do Pedido
                              </label>
                              <select
                                value={orderForm.status}
                                onChange={(e) => setOrderForm({ ...orderForm, status: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                              >
                                <option value="open">Em Aberto</option>
                                <option value="creating_art">Criando Arte</option>
                                <option value="in_production">Em Produção</option>
                                <option value="awaiting_pickup">Aguardando Retirada</option>
                                <option value="in_transit">Em Trânsito</option>
                                <option value="delivered">Entregue</option>
                                <option value="awaiting_payment">Aguardando Pagamento</option>
                              </select>
                            </div>

                            <div>
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Previsão de Entrega
                              </label>
                              <input
                                type="date"
                                value={orderForm.delivery_date}
                                onChange={(e) => setOrderForm({ ...orderForm, delivery_date: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>

                            <div className="col-span-2">
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Observações (visível para cliente)
                              </label>
                              <textarea
                                value={orderForm.notes}
                                onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                rows={3}
                                placeholder="Observações sobre o pedido..."
                              />
                            </div>

                            <div className="col-span-2">
                              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Observações Internas
                              </label>
                              <textarea
                                value={orderForm.internal_notes}
                                onChange={(e) => setOrderForm({ ...orderForm, internal_notes: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                rows={2}
                                placeholder="Notas internas (não visíveis para cliente)..."
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="col-span-1">
                        <div className="sticky top-6 bg-gray-50 dark:bg-gray-900 rounded-lg p-6 space-y-4">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Resumo</h3>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-600 dark:text-gray-400">
                                Itens ({orderItems.length})
                              </span>
                              <span className="text-gray-900 dark:text-white">
                                R$ {orderTotal.toFixed(2)}
                              </span>
                            </div>
                          </div>

                          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                            <div className="flex items-center justify-between">
                              <span className="text-lg font-semibold text-gray-900 dark:text-white">
                                Total
                              </span>
                              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                                R$ {orderTotal.toFixed(2)}
                              </span>
                            </div>
                          </div>

                          <button
                            onClick={handleSaveOrder}
                            className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                          >
                            Salvar Pedido
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {showAddOrderItemModal && (
              <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Adicionar Item</h2>
                    <button
                      onClick={resetOrderItemForm}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-6 space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                        Produtos Internos
                      </h3>
                      <div className="max-h-64 overflow-y-auto space-y-2">
                        {internalProducts.filter(p => p.active).map(product => (
                          <div
                            key={product.id}
                            className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                          >
                            <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                              {product.name}
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {product.price_variations.map((variation, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => handleSelectInternalProductForOrder(product, variation)}
                                  className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg text-sm hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                                >
                                  {variation.quantity}un - R$ {variation.price.toFixed(2)}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                        Ou crie um item personalizado
                      </h3>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Nome *
                          </label>
                          <input
                            type="text"
                            value={orderItemForm.custom_name}
                            onChange={(e) => setOrderItemForm({ ...orderItemForm, custom_name: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Nome do item"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Descrição
                          </label>
                          <textarea
                            value={orderItemForm.description}
                            onChange={(e) => setOrderItemForm({ ...orderItemForm, description: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            rows={2}
                            placeholder="Descrição do item"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Quantidade *
                            </label>
                            <input
                              type="number"
                              value={orderItemForm.quantity}
                              onChange={(e) => setOrderItemForm({ ...orderItemForm, quantity: Number(e.target.value) })}
                              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                              min="1"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Preço Unitário *
                            </label>
                            <input
                              type="number"
                              step="0.01"
                              value={orderItemForm.unit_price}
                              onChange={(e) => setOrderItemForm({ ...orderItemForm, unit_price: Number(e.target.value) })}
                              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                              min="0"
                            />
                          </div>
                        </div>

                        {orderItemForm.quantity > 0 && orderItemForm.unit_price > 0 && (
                          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-gray-600 dark:text-gray-400">Total do item:</span>
                              <span className="text-xl font-bold text-gray-900 dark:text-white">
                                R$ {(orderItemForm.quantity * orderItemForm.unit_price).toFixed(2)}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-6 flex items-center justify-end gap-3">
                    <button
                      onClick={resetOrderItemForm}
                      className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium transition-colors"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleAddOrderItem}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                    >
                      Adicionar
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Cliente
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Data
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Total
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {orders.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                          Nenhum pedido cadastrado
                        </td>
                      </tr>
                    ) : (
                      orders.map((order) => {
                        return (
                          <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                              {order.customer_name}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                              {new Date(order.created_at).toLocaleDateString('pt-BR')}
                            </td>
                            <td className="px-6 py-4 text-sm text-right font-medium text-gray-900 dark:text-white">
                              R$ {order.total.toFixed(2)}
                            </td>
                            <td className="px-6 py-4 text-center">
                              <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400">
                                {order.status === 'open' ? 'Em Aberto' :
                                 order.status === 'creating_art' ? 'Criando Arte' :
                                 order.status === 'in_production' ? 'Em Produção' :
                                 order.status === 'awaiting_pickup' ? 'Aguardando Retirada' :
                                 order.status === 'in_transit' ? 'Em Trânsito' :
                                 order.status === 'delivered' ? 'Entregue' :
                                 order.status === 'awaiting_payment' ? 'Aguardando Pagamento' : order.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-right">
                              <button
                                onClick={() => handleDeleteOrder(order.id)}
                                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'online-orders':
        return (
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Pedidos Online</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Gerencie os pedidos pagos pelo catálogo
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleRefreshOnlineOrders}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Atualizar
                </button>
                <button
                  onClick={handleExportCSV}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Exportar CSV
                </button>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                    <Package className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {onlineOrdersStats.total}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Pendentes</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {onlineOrdersStats.pending}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Aprovados</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {onlineOrdersStats.approved}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                    <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Rejeitados</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {onlineOrdersStats.rejected}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Receita</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      R$ {onlineOrdersStats.revenue.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <select
                  value={onlineOrdersFilter}
                  onChange={(e) => setOnlineOrdersFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Todos os status</option>
                  <option value="pending">Pendentes</option>
                  <option value="approved">Aprovados</option>
                  <option value="rejected">Rejeitados</option>
                </select>
              </div>

              {filteredOnlineOrders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4">
                    <Package className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Nenhum pedido encontrado
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Os pedidos pagos online aparecerão aqui
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Data
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Cliente
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Telefone
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          E-mail
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Total
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {filteredOnlineOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {new Date(order.created_at).toLocaleDateString('pt-BR')}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                            {order.customer_name}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {order.customer_phone}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {order.customer_email || '-'}
                          </td>
                          <td className="px-6 py-4 text-sm text-right font-medium text-gray-900 dark:text-white">
                            R$ {order.total.toFixed(2)}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              order.status === 'pending'
                                ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
                                : order.status === 'processing' || order.status === 'completed'
                                ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
                                : order.status === 'cancelled'
                                ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                                : 'bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-400'
                            }`}>
                              {order.status === 'pending' ? 'Pendente' :
                               order.status === 'processing' ? 'Processando' :
                               order.status === 'completed' ? 'Concluído' :
                               order.status === 'cancelled' ? 'Cancelado' : order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );

      case 'financial':
        return (
          <div className="space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Financeiro</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Controle de receitas e despesas
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleOpenIncomeModal}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Nova Receita
                </button>
                <button
                  onClick={handleOpenExpenseModal}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Nova Despesa
                </button>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-l-4 border-l-green-500 border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Recebido</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      R$ {financialStats.received.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg border border-l-4 border-l-yellow-500 border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">A Receber</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      R$ {financialStats.toReceive.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg border border-l-4 border-l-red-500 border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                    <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Despesas Pagas</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      R$ {financialStats.paidExpenses.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg border border-l-4 border-l-yellow-500 border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-yellow-100 dark:bg-yellow-900/20 flex items-center justify-center">
                    <Wallet className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Saldo</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      R$ {financialStats.balance.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <select
                      value={financialPeriod}
                      onChange={(e) => setFinancialPeriod(e.target.value)}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="7">Últimos 7 dias</option>
                      <option value="30">Últimos 30 dias</option>
                      <option value="60">Últimos 60 dias</option>
                      <option value="90">Últimos 90 dias</option>
                    </select>
                  </div>

                  <div className="flex-1 min-w-[300px]">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Buscar por nome, CPF, pedido, status..."
                        value={financialSearch}
                        onChange={(e) => setFinancialSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Tipo:</span>
                    <select
                      value={financialTypeFilter}
                      onChange={(e) => setFinancialTypeFilter(e.target.value)}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">Todos</option>
                      <option value="income">Receitas</option>
                      <option value="expense">Despesas</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Status:</span>
                    <select
                      value={financialStatusFilter}
                      onChange={(e) => setFinancialStatusFilter(e.target.value)}
                      className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">Todos</option>
                      <option value="pending">Pendente</option>
                      <option value="paid">Pago</option>
                      <option value="cancelled">Cancelado</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Filter className="w-4 h-4" />
                  {getDateRangeText()}
                </div>
              </div>

              {filteredTransactions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4">
                    <DollarSign className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Nenhum registro financeiro
                  </h3>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Tipo
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Descrição
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Valor
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Pagamento
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                          Vencimento
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {filteredTransactions.map((transaction) => (
                        <tr key={transaction.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              transaction.type === 'income'
                                ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
                                : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                            }`}>
                              {transaction.type === 'income' ? 'Receita' : 'Despesa'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                            {transaction.description}
                          </td>
                          <td className="px-6 py-4 text-sm text-right font-medium text-gray-900 dark:text-white">
                            R$ {transaction.amount.toFixed(2)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {transaction.payment_method || '-'}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              transaction.status === 'paid'
                                ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
                                : transaction.status === 'pending'
                                ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
                                : 'bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-400'
                            }`}>
                              {transaction.status === 'paid' ? 'Pago' :
                               transaction.status === 'pending' ? 'Pendente' : 'Cancelado'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {new Date(transaction.due_date).toLocaleDateString('pt-BR')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {(showIncomeModal || showExpenseModal) && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                  <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      Nova {showIncomeModal ? 'Receita' : 'Despesa'}
                    </h2>
                    <button
                      onClick={handleCloseModals}
                      className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleSubmitTransaction} className="p-6 space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Tipo
                      </label>
                      <input
                        type="text"
                        value={showIncomeModal ? 'Receita' : 'Despesa'}
                        disabled
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Descrição *
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: Pagamento Pedido #123"
                        value={transactionForm.description}
                        onChange={(e) => setTransactionForm({ ...transactionForm, description: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Valor (R$) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={transactionForm.amount}
                        onChange={(e) => setTransactionForm({ ...transactionForm, amount: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Método de Pagamento
                      </label>
                      <select
                        value={transactionForm.payment_method}
                        onChange={(e) => setTransactionForm({ ...transactionForm, payment_method: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Selecione</option>
                        <option value="Dinheiro">Dinheiro</option>
                        <option value="PIX">PIX</option>
                        <option value="Cartão de Crédito">Cartão de Crédito</option>
                        <option value="Cartão de Débito">Cartão de Débito</option>
                        <option value="Transferência">Transferência</option>
                        <option value="Boleto">Boleto</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Status
                      </label>
                      <select
                        value={transactionForm.status}
                        onChange={(e) => setTransactionForm({ ...transactionForm, status: e.target.value as any })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="pending">Pendente</option>
                        <option value="paid">Pago</option>
                        <option value="cancelled">Cancelado</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Vencimento *
                      </label>
                      <input
                        type="date"
                        value={transactionForm.due_date}
                        onChange={(e) => setTransactionForm({ ...transactionForm, due_date: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Observações
                      </label>
                      <textarea
                        value={transactionForm.notes}
                        onChange={(e) => setTransactionForm({ ...transactionForm, notes: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={handleCloseModals}
                        className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className={`flex-1 px-4 py-2 rounded-lg text-white transition-colors ${
                          showIncomeModal
                            ? 'bg-green-600 hover:bg-green-700'
                            : 'bg-red-600 hover:bg-red-700'
                        }`}
                      >
                        Cadastrar
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        );

      case 'reports':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Relatórios</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Visualize e exporte relatórios do seu negócio
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Filter className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Filtros de Período</h2>
              </div>

              <div className="flex flex-wrap items-end gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Data Inicial
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    <input
                      type="date"
                      value={reportsStartDate}
                      onChange={(e) => setReportsStartDate(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Data Final
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    <input
                      type="date"
                      value={reportsEndDate}
                      onChange={(e) => setReportsEndDate(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <button
                  onClick={handleFilterReports}
                  className="flex items-center gap-2 px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg transition-colors font-medium"
                >
                  <Filter className="w-4 h-4" />
                  Filtrar
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
              <div className="border-b border-gray-200 dark:border-gray-700">
                <div className="flex gap-1 p-4">
                  <button
                    onClick={() => setReportsTab('orders')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      reportsTab === 'orders'
                        ? 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <Receipt className="w-4 h-4" />
                    Pedidos
                  </button>
                  <button
                    onClick={() => setReportsTab('budgets')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      reportsTab === 'budgets'
                        ? 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    Orçamentos
                  </button>
                  <button
                    onClick={() => setReportsTab('products')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      reportsTab === 'products'
                        ? 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <Package className="w-4 h-4" />
                    Produtos
                  </button>
                  <button
                    onClick={() => setReportsTab('billing')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                      reportsTab === 'billing'
                        ? 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <DollarSign className="w-4 h-4" />
                    Faturamento
                  </button>
                </div>
              </div>

              <div className="p-6">
                {reportsTab === 'orders' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        Relatório de Pedidos
                      </h3>
                      {reportData.orders.length > 0 && (
                        <button
                          onClick={handleExportOrdersReport}
                          className="flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg transition-colors"
                        >
                          <Download className="w-4 h-4" />
                          Exportar PDF
                        </button>
                      )}
                    </div>

                    {reportData.orders.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-20">
                        <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4">
                          <Receipt className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                        </div>
                        <p className="text-gray-500 dark:text-gray-400">
                          Nenhum pedido encontrado para o período selecionado.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Data
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Cliente
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Telefone
                              </th>
                              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Status
                              </th>
                              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Total
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {reportData.orders.map((order) => (
                              <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                                  {new Date(order.created_at).toLocaleDateString('pt-BR')}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                                  {order.customer_name}
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                                  {order.customer_phone}
                                </td>
                                <td className="px-6 py-4 text-center">
                                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                    order.status === 'pending'
                                      ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
                                      : order.status === 'processing'
                                      ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400'
                                      : order.status === 'completed'
                                      ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
                                      : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                                  }`}>
                                    {order.status === 'pending' ? 'Pendente' :
                                     order.status === 'processing' ? 'Processando' :
                                     order.status === 'completed' ? 'Concluído' :
                                     order.status === 'cancelled' ? 'Cancelado' : order.status}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-right font-medium text-gray-900 dark:text-white">
                                  R$ {order.total.toFixed(2)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {reportsTab === 'budgets' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        Relatório de Orçamentos
                      </h3>
                      {reportData.budgets.length > 0 && (
                        <button
                          onClick={handleExportBudgetsReport}
                          className="flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg transition-colors"
                        >
                          <Download className="w-4 h-4" />
                          Exportar PDF
                        </button>
                      )}
                    </div>

                    {reportData.budgets.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-20">
                        <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4">
                          <FileText className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                        </div>
                        <p className="text-gray-500 dark:text-gray-400">
                          Nenhum orçamento encontrado para o período selecionado.
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Data
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Cliente
                              </th>
                              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Status
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Validade
                              </th>
                              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Total
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {reportData.budgets.map((budget) => {
                              const client = clients.find(c => c.id === budget.client_id);
                              return (
                                <tr key={budget.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                                    {new Date(budget.created_at).toLocaleDateString('pt-BR')}
                                  </td>
                                  <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                                    {client?.name || 'N/A'}
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                      budget.status === 'pending'
                                        ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
                                        : budget.status === 'approved'
                                        ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400'
                                        : 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
                                    }`}>
                                      {budget.status === 'pending' ? 'Pendente' :
                                       budget.status === 'approved' ? 'Aprovado' :
                                       budget.status === 'rejected' ? 'Rejeitado' : budget.status}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                                    {budget.validity_date ? new Date(budget.validity_date).toLocaleDateString('pt-BR') : '-'}
                                  </td>
                                  <td className="px-6 py-4 text-sm text-right font-medium text-gray-900 dark:text-white">
                                    R$ {budget.total.toFixed(2)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {reportsTab === 'products' && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                      Relatório de Produtos
                    </h3>
                    <div className="flex flex-col items-center justify-center py-20">
                      <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4">
                        <Package className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                      </div>
                      <p className="text-gray-500 dark:text-gray-400">
                        Relatório de produtos em desenvolvimento.
                      </p>
                    </div>
                  </div>
                )}

                {reportsTab === 'billing' && (
                  <div className="space-y-4">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                      Relatório de Faturamento
                    </h3>
                    <div className="flex flex-col items-center justify-center py-20">
                      <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4">
                        <DollarSign className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                      </div>
                      <p className="text-gray-500 dark:text-gray-400">
                        Relatório de faturamento em desenvolvimento.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 'payment-methods':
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

      case 'coupons':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Cupons de Desconto</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Gerencie os cupons de desconto
                </p>
              </div>
              <button
                onClick={() => setShowCouponForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Novo Cupom
              </button>
            </div>

            {showCouponForm && (
              <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                  <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      {editingCoupon ? 'Editar' : 'Novo'} Cupom
                    </h2>
                    <button
                      onClick={() => {
                        setShowCouponForm(false);
                        setEditingCoupon(null);
                        setCouponForm({
                          code: '',
                          description: '',
                          discount_type: 'percentage',
                          discount_value: 0,
                          min_purchase_amount: 0,
                          max_discount_amount: 0,
                          usage_limit: 0,
                          valid_from: new Date().toISOString().split('T')[0],
                          valid_until: '',
                          active: true,
                        });
                      }}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveCoupon} className="p-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Código *
                        </label>
                        <input
                          type="text"
                          value={couponForm.code}
                          onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white uppercase"
                          placeholder="DESCONTO10"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Tipo de Desconto *
                        </label>
                        <select
                          value={couponForm.discount_type}
                          onChange={(e) => setCouponForm({ ...couponForm, discount_type: e.target.value as 'percentage' | 'fixed_amount' })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                          required
                        >
                          <option value="percentage">Porcentagem</option>
                          <option value="fixed_amount">Valor Fixo</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Descrição
                      </label>
                      <textarea
                        value={couponForm.description}
                        onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                        rows={2}
                        placeholder="Descrição do cupom"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Valor do Desconto * {couponForm.discount_type === 'percentage' ? '(%)' : '(R$)'}
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={couponForm.discount_value}
                          onChange={(e) => setCouponForm({ ...couponForm, discount_value: parseFloat(e.target.value) || 0 })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Compra Mínima (R$)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={couponForm.min_purchase_amount}
                          onChange={(e) => setCouponForm({ ...couponForm, min_purchase_amount: parseFloat(e.target.value) || 0 })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Desconto Máximo (R$)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={couponForm.max_discount_amount}
                          onChange={(e) => setCouponForm({ ...couponForm, max_discount_amount: parseFloat(e.target.value) || 0 })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                          placeholder="0 = ilimitado"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Limite de Uso
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={couponForm.usage_limit}
                          onChange={(e) => setCouponForm({ ...couponForm, usage_limit: parseInt(e.target.value) || 0 })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                          placeholder="0 = ilimitado"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Válido De *
                        </label>
                        <input
                          type="date"
                          value={couponForm.valid_from}
                          onChange={(e) => setCouponForm({ ...couponForm, valid_from: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Válido Até
                        </label>
                        <input
                          type="date"
                          value={couponForm.valid_until}
                          onChange={(e) => setCouponForm({ ...couponForm, valid_until: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="coupon-active"
                        checked={couponForm.active}
                        onChange={(e) => setCouponForm({ ...couponForm, active: e.target.checked })}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label htmlFor="coupon-active" className="text-sm text-gray-700 dark:text-gray-300">
                        Ativo
                      </label>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setShowCouponForm(false);
                          setEditingCoupon(null);
                          setCouponForm({
                            code: '',
                            description: '',
                            discount_type: 'percentage',
                            discount_value: 0,
                            min_purchase_amount: 0,
                            max_discount_amount: 0,
                            usage_limit: 0,
                            valid_from: new Date().toISOString().split('T')[0],
                            valid_until: '',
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
                        Código
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Desconto
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Usos
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Validade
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
                    {coupons.map((coupon) => (
                      <tr key={coupon.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                        <td className="px-6 py-4">
                          <div>
                            <span className="text-sm font-mono font-bold text-gray-900 dark:text-white">
                              {coupon.code}
                            </span>
                            {coupon.description && (
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                {coupon.description}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {coupon.discount_type === 'percentage'
                              ? `${coupon.discount_value}%`
                              : `R$ ${coupon.discount_value.toFixed(2)}`}
                          </span>
                          {coupon.min_purchase_amount > 0 && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Mín: R$ {coupon.min_purchase_amount.toFixed(2)}
                            </p>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            {coupon.usage_count} / {coupon.usage_limit || '∞'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-700 dark:text-gray-300">
                            <div>{new Date(coupon.valid_from).toLocaleDateString('pt-BR')}</div>
                            {coupon.valid_until && (
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                até {new Date(coupon.valid_until).toLocaleDateString('pt-BR')}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            coupon.active
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-400'
                          }`}>
                            {coupon.active ? 'Ativo' : 'Inativo'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleEditCoupon(coupon)}
                              className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteCoupon(coupon.id)}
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

              {coupons.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-4">
                    <Tag className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                  </div>
                  <p className="text-gray-500 dark:text-gray-400">
                    Nenhum cupom cadastrado
                  </p>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex gap-6 h-full">
      <aside className="w-64 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Briefcase className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            <h3 className="font-bold text-gray-900 dark:text-white">Gestão</h3>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Mara</p>
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-yellow-500 text-white'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      <div className="flex-1">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Gestão</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">Visão geral do seu negócio</p>
        </div>

        {renderContent()}
      </div>
    </div>
  );
}
