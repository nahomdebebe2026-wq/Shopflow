import React from 'react';
import { OrderStatus } from '../../types';
import { Clock, CheckCircle2, Package, Truck, Home, XCircle } from 'lucide-react';

interface OrderStatusBadgeProps {
  status: OrderStatus;
  size?: 'sm' | 'md';
}

export const OrderStatusBadge: React.FC<OrderStatusBadgeProps> = ({ status, size = 'sm' }) => {
  const configs: Record<
    OrderStatus,
    { label: string; bg: string; text: string; border: string; icon: React.ReactNode }
  > = {
    Pending: {
      label: 'Pending',
      bg: 'bg-amber-500/10',
      text: 'text-amber-400',
      border: 'border-amber-500/20',
      icon: <Clock className="w-3.5 h-3.5 mr-1" />,
    },
    Confirmed: {
      label: 'Confirmed',
      bg: 'bg-sky-500/10',
      text: 'text-sky-400',
      border: 'border-sky-500/20',
      icon: <CheckCircle2 className="w-3.5 h-3.5 mr-1" />,
    },
    Processing: {
      label: 'Processing',
      bg: 'bg-indigo-500/10',
      text: 'text-indigo-400',
      border: 'border-indigo-500/20',
      icon: <Package className="w-3.5 h-3.5 mr-1" />,
    },
    Shipped: {
      label: 'Shipped',
      bg: 'bg-purple-500/10',
      text: 'text-purple-400',
      border: 'border-purple-500/20',
      icon: <Truck className="w-3.5 h-3.5 mr-1" />,
    },
    Delivered: {
      label: 'Delivered',
      bg: 'bg-emerald-500/10',
      text: 'text-emerald-400',
      border: 'border-emerald-500/20',
      icon: <Home className="w-3.5 h-3.5 mr-1" />,
    },
    Cancelled: {
      label: 'Cancelled',
      bg: 'bg-rose-500/10',
      text: 'text-rose-400',
      border: 'border-rose-500/20',
      icon: <XCircle className="w-3.5 h-3.5 mr-1" />,
    },
  };

  const config = configs[status] || configs.Pending;
  const padding = size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm';

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border ${config.bg} ${config.text} ${config.border} ${padding}`}
    >
      {config.icon}
      {config.label}
    </span>
  );
};
