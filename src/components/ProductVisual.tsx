import React, { useState } from 'react';
import { CatalogProduct } from '../types/cartshare';

interface ProductVisualProps {
  product: CatalogProduct;
  className?: string;
}

const ProductIllustration: React.FC<{ type: NonNullable<CatalogProduct['illustrationKey']> }> = ({
  type,
}) => {
  switch (type) {
    case 'eggs':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#DDE3E9" />
          <ellipse cx="120" cy="142" rx="68" ry="12" fill="#C5CDD6" opacity="0.65" />
          <rect x="58" y="96" width="124" height="44" rx="8" fill="#B5A48B" />
          <rect x="58" y="96" width="124" height="14" rx="5" fill="#C8B9A2" />
          <ellipse cx="86" cy="84" rx="18" ry="24" fill="#E8C39E" />
          <ellipse cx="81" cy="76" rx="5" ry="9" fill="#F4DEC5" opacity="0.7" />
          <ellipse cx="120" cy="78" rx="19" ry="26" fill="#D49B6A" />
          <ellipse cx="114" cy="69" rx="5" ry="10" fill="#E8BC93" opacity="0.6" />
          <ellipse cx="154" cy="84" rx="18" ry="24" fill="#F5F1EB" />
          <ellipse cx="149" cy="76" rx="5" ry="9" fill="#FFFFFF" opacity="0.85" />
          <path d="M58 110h124v20c0 6-5 10-10 10H68c-5 0-10-4-10-10v-20z" fill="#A9967D" />
          <circle cx="86" cy="124" r="4" fill="#8C7A62" />
          <circle cx="120" cy="124" r="4" fill="#8C7A62" />
          <circle cx="154" cy="124" r="4" fill="#8C7A62" />
        </svg>
      );
    case 'sugar':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#DCE2E8" />
          <ellipse cx="120" cy="146" rx="54" ry="10" fill="#BFC7D1" opacity="0.65" />
          <path
            d="M84 52c0-4 3-7 7-7h58c4 0 7 3 7 7l8 88c0 5-4 9-9 9H85c-5 0-9-4-9-9l8-88z"
            fill="#F8FAFC"
            stroke="#CBD5E1"
            strokeWidth="1.5"
          />
          <rect x="92" y="76" width="56" height="40" rx="5" fill="#EDE9FE" />
          <line x1="104" y1="90" x2="136" y2="90" stroke="#7C3AED" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="110" y1="100" x2="130" y2="100" stroke="#60A5FA" strokeWidth="2" strokeLinecap="round" />
          <path d="M84 52h72l-4-10H88l-4 10z" fill="#E2E8F0" />
          <circle cx="156" cy="142" r="2.2" fill="#FFFFFF" />
          <circle cx="163" cy="145" r="1.8" fill="#FFFFFF" />
          <circle cx="148" cy="146" r="1.5" fill="#FFFFFF" />
        </svg>
      );
    case 'oil':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#DDE2E7" />
          <ellipse cx="120" cy="150" rx="44" ry="9" fill="#C0C7D0" opacity="0.7" />
          <rect x="108" y="28" width="24" height="14" rx="3" fill="#4338CA" />
          <path
            d="M110 42h20v16l18 22v64c0 6-5 10-10 10h-36c-5 0-10-4-10-10V80l18-22V42z"
            fill="#FBBF24"
            opacity="0.28"
            stroke="#D97706"
            strokeWidth="1.5"
          />
          <path
            d="M94 84h52v58c0 5-4 9-9 9h-34c-5 0-9-4-9-9V84z"
            fill="#F59E0B"
            opacity="0.82"
          />
          <path d="M100 90h8v50h-8z" fill="#FEF3C7" opacity="0.45" />
          <rect x="94" y="102" width="52" height="24" fill="#FFFFFF" opacity="0.92" />
          <circle cx="120" cy="114" r="6" fill="#F59E0B" opacity="0.7" />
        </svg>
      );
    case 'biscuits':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#DFE4E9" />
          <ellipse cx="120" cy="144" rx="64" ry="11" fill="#C3CBD4" opacity="0.7" />
          <rect x="72" y="114" width="96" height="24" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <ellipse cx="102" cy="112" rx="32" ry="10" fill="#D99B52" />
          <ellipse cx="102" cy="100" rx="32" ry="10" fill="#E6B26B" />
          <ellipse cx="102" cy="88" rx="32" ry="10" fill="#D99B52" />
          <ellipse cx="102" cy="76" rx="32" ry="10" fill="#EFC381" />
          <circle cx="94" cy="75" r="1.7" fill="#A16227" />
          <circle cx="110" cy="74" r="1.7" fill="#A16227" />
          <circle cx="102" cy="79" r="1.7" fill="#A16227" />
          <circle cx="144" cy="102" r="24" fill="#E6B26B" stroke="#C7853C" strokeWidth="1.5" />
          <circle cx="137" cy="96" r="1.8" fill="#A16227" />
          <circle cx="151" cy="97" r="1.8" fill="#A16227" />
          <circle cx="144" cy="108" r="1.8" fill="#A16227" />
          <circle cx="138" cy="106" r="1.4" fill="#A16227" />
          <circle cx="151" cy="107" r="1.4" fill="#A16227" />
        </svg>
      );
    case 'soap':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect width="240" height="180" fill="#DCE3E8" />
          <ellipse cx="120" cy="144" rx="58" ry="10" fill="#C0C8D1" opacity="0.65" />
          <rect x="64" y="114" width="112" height="24" rx="8" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="78" y="84" width="84" height="36" rx="10" fill="#DDD6FE" stroke="#C4B5FD" strokeWidth="1.5" />
          <rect x="78" y="76" width="84" height="16" rx="8" fill="#EDE9FE" />
          <rect x="102" y="81" width="36" height="6" rx="3" fill="#C4B5FD" opacity="0.7" />
          <circle cx="170" cy="64" r="10" fill="#FFFFFF" opacity="0.55" stroke="#CBD5E1" />
          <circle cx="182" cy="52" r="5" fill="#FFFFFF" opacity="0.65" />
          <circle cx="68" cy="70" r="7" fill="#FFFFFF" opacity="0.5" stroke="#CBD5E1" />
        </svg>
      );
  }
};

export const ProductVisual: React.FC<ProductVisualProps> = ({ product, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (product.image && !failed) {
    return (
      <img
        src={product.image}
        alt={`${product.name} — ${product.unit}`}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  if (product.illustrationKey) {
    return (
      <div className={`w-full h-full overflow-hidden ${className}`}>
        <ProductIllustration type={product.illustrationKey} />
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full flex items-center justify-center bg-slate-100 text-slate-500 text-sm font-medium ${className}`}
    >
      {product.name}
    </div>
  );
};
