import { Mail, Phone, MapPin, Facebook, Instagram, Twitter } from 'lucide-react';
import { useAppearance } from '../contexts/AppearanceContext';

export function Footer() {
  const { settings } = useAppearance();
  return (
    <footer className="bg-gray-900 text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">CP</span>
              </div>
              <h3 className="text-white font-bold text-lg">Catálogo Premium</h3>
            </div>
            <p className="text-sm text-gray-400 mb-4">
              {settings?.footer_delivery_text || 'Entregamos para todo o Brasil'}
            </p>
            <div className="flex gap-3">
              <a href="#" className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Contato</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm">(11) 99999-9999</p>
                  <p className="text-sm">(11) 3333-3333</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <p className="text-sm">contato@catalogopremium.com.br</p>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <p className="text-sm">Rua das Flores, 123 - Centro<br />São Paulo, SP - CEP 01234-567</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Horário de Atendimento</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Segunda a Sexta:</strong> 8h às 18h</p>
              <p><strong>Sábado:</strong> 9h às 13h</p>
              <p><strong>Domingo:</strong> Fechado</p>
            </div>
            <div className="mt-6 p-4 bg-gray-800 rounded-lg">
              <p className="text-sm font-semibold text-white mb-2">WhatsApp</p>
              <p className="text-xs text-gray-400">
                {settings?.footer_whatsapp_text || 'Entre em contato pelo WhatsApp para fazer seu pedido!'}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800 text-center text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} Catálogo Premium. Todos os direitos reservados.</p>
          <a
            href="#/admin"
            className="inline-block mt-2 text-gray-600 hover:text-gray-400 transition-colors text-xs"
          >
            Admin
          </a>
        </div>
      </div>
    </footer>
  );
}
