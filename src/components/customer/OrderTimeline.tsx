import React from 'react';
import { OrderStatus } from '../../types';
import { Check, Clock, Package, Truck, Home, AlertCircle } from 'lucide-react';

interface OrderTimelineProps {
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
}

const STEPS: { key: OrderStatus; label: string; icon: React.ElementType }[] = [
  { key: 'Pending', label: 'Order Placed', icon: Clock },
  { key: 'Confirmed', label: 'Confirmed', icon: Check },
  { key: 'Processing', label: 'Processing', icon: Package },
  { key: 'Shipped', label: 'In Transit', icon: Truck },
  { key: 'Delivered', label: 'Delivered', icon: Home },
];

export const OrderTimeline: React.FC<OrderTimelineProps> = ({ status }) => {
  if (status === 'Cancelled') {
    return (
      <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
        <div>
          <h4 className="text-sm font-semibold text-rose-300">Order Cancelled</h4>
          <p className="text-xs text-rose-200/70 mt-0.5">
            This transaction was marked as cancelled. Any reserved inventory has been restored.
          </p>
        </div>
      </div>
    );
  }

  const currentStepIndex = STEPS.findIndex((s) => s.key === status);
  const activeIndex = currentStepIndex >= 0 ? currentStepIndex : 0;

  return (
    <div className="py-4">
      <div className="relative flex items-center justify-between">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-800 -translate-y-1/2 z-0">
          <div
            className="h-full bg-indigo-500 transition-all duration-500"
            style={{
              width: `${(activeIndex / (STEPS.length - 1)) * 100}%`,
            }}
          />
        </div>

        {STEPS.map((step, idx) => {
          const isCompleted = idx < activeIndex;
          const isCurrent = idx === activeIndex;
          const Icon = step.icon;

          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center group">
              <div
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                  isCompleted
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30'
                    : isCurrent
                    ? 'bg-slate-900 border-indigo-400 text-indigo-400 ring-4 ring-indigo-500/20 shadow-lg'
                    : 'bg-slate-900 border-slate-700 text-slate-500'
                }`}
              >
                {isCompleted ? <Check className="w-4 h-4 stroke-[3]" /> : <Icon className="w-4 h-4" />}
              </div>
              <span
                className={`text-[11px] sm:text-xs font-medium mt-2 whitespace-nowrap text-center ${
                  isCurrent
                    ? 'text-indigo-400 font-semibold'
                    : isCompleted
                    ? 'text-slate-300'
                    : 'text-slate-500'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
