import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAppearance } from '../contexts/AppearanceContext';

const defaultBanners = [
  {
    id: 1,
    title: 'Produtos Premium para sua Empresa',
    subtitle: 'Qualidade e excelência em cada detalhe',
    color: 'from-blue-600 to-purple-600',
  },
  {
    id: 2,
    title: 'Entrega Rápida e Segura',
    subtitle: 'Receba seus produtos no prazo',
    color: 'from-purple-600 to-pink-600',
  },
  {
    id: 3,
    title: 'Atendimento Personalizado',
    subtitle: 'Estamos aqui para ajudar você',
    color: 'from-blue-600 to-cyan-600',
  },
];

export function Banner() {
  const { settings } = useAppearance();
  const [current, setCurrent] = useState(0);

  const allBannerImages = [
    ...(settings?.banner_images || []),
    settings?.banner_1,
    settings?.banner_2,
    settings?.banner_3,
    settings?.banner_4,
    settings?.banner_5,
    settings?.banner_6,
  ].filter((img): img is string => img !== null && img !== undefined && img.length > 0);

  const hasCustomBanners = allBannerImages.length > 0;
  const displayItems = hasCustomBanners ? allBannerImages : defaultBanners;

  useEffect(() => {
    if (displayItems.length > 1) {
      const timer = setInterval(() => {
        setCurrent((prev) => (prev + 1) % displayItems.length);
      }, 3000);
      return () => clearInterval(timer);
    }
  }, [displayItems.length]);

  const next = () => setCurrent((prev) => (prev + 1) % displayItems.length);
  const prev = () => setCurrent((prev) => (prev - 1 + displayItems.length) % displayItems.length);

  if (displayItems.length === 0) return null;

  return (
    <div className="relative h-64 sm:h-80 rounded-2xl overflow-hidden mb-8 group">
      {hasCustomBanners ? (
        allBannerImages.map((image, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-500 ${
              index === current ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={image}
              alt={`Banner ${index + 1}`}
              className="w-full h-full object-cover"
            />
          </div>
        ))
      ) : (
        defaultBanners.map((banner, index) => (
          <div
            key={banner.id}
            className={`absolute inset-0 bg-gradient-to-r ${banner.color} transition-opacity duration-500 ${
              index === current ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="h-full flex flex-col items-center justify-center text-white text-center p-8">
              <h2 className="text-3xl sm:text-5xl font-bold mb-4">{banner.title}</h2>
              <p className="text-lg sm:text-xl opacity-90">{banner.subtitle}</p>
            </div>
          </div>
        ))
      )}

      {displayItems.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-all opacity-0 group-hover:opacity-100"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-all opacity-0 group-hover:opacity-100"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {displayItems.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrent(index)}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === current ? 'bg-white w-8' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
