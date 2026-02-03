import { MessageCircle } from 'lucide-react';
import { trackWhatsAppClick } from '../lib/analytics';

export function WhatsAppButton() {
  const handleClick = () => {
    trackWhatsAppClick();
    const phone = '5511999999999';
    const message = encodeURIComponent('Olá! Gostaria de mais informações sobre os produtos.');
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  };

  return (
    <button
      onClick={handleClick}
      className="fixed bottom-6 right-6 z-40 bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-2xl hover:shadow-green-500/50 transform hover:scale-110 transition-all duration-300 animate-bounce"
      aria-label="Contato WhatsApp"
    >
      <MessageCircle className="w-6 h-6" />
    </button>
  );
}
