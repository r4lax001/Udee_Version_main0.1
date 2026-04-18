import React from 'react';
import { Check } from 'lucide-react';

/**
 * Multi-step progress bar
 * @param {Array<{key:string, label:string}>} steps
 * @param {number} current - 0-indexed
 * @param {(index:number)=>void} [onStepClick] - optional click handler (only for completed steps)
 */
const StepProgress = ({ steps, current, onStepClick }) => {
  return (
    <div className="flex items-center w-full font-['Prompt']">
      {steps.map((step, idx) => {
        const done = idx < current;
        const active = idx === current;
        const clickable = done && typeof onStepClick === 'function';
        return (
          <React.Fragment key={step.key}>
            <div className="flex flex-col items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onStepClick(idx)}
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all
                  ${active ? 'bg-[#B294D6] text-white border-[#B294D6] shadow-lg shadow-[#B294D6]/30 scale-110' : ''}
                  ${done ? 'bg-[#643A97] text-white border-[#643A97] hover:scale-110 cursor-pointer' : ''}
                  ${!active && !done ? 'bg-white text-zinc-400 border-zinc-200' : ''}`}
              >
                {done ? <Check size={16} strokeWidth={3} /> : idx + 1}
              </button>
              <span className={`text-[11px] font-medium whitespace-nowrap transition-colors ${active || done ? 'text-zinc-800' : 'text-zinc-400'}`}>
                {step.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div className="flex-1 h-0.5 mx-2 relative overflow-hidden rounded-full bg-zinc-200 -mt-5">
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#643A97] to-[#B294D6] transition-all duration-500"
                  style={{ width: done ? '100%' : active ? '50%' : '0%' }}
                />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default StepProgress;
