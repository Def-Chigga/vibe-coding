import React from 'react';
import { InboxOutlined } from '@ant-design/icons';
import classNames from 'classnames';

interface EmptyStateProps {
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  description = '暂无数据',
  icon,
  action,
  onClick,
  className,
}) => {
  return (
    <div 
      className={classNames(
        "flex flex-col items-center justify-center h-full w-full p-8 transition-all duration-300 ease-out animate-fade-in rounded-lg group",
        onClick ? "cursor-pointer hover:bg-white/5" : "",
        className
      )}
      onClick={onClick}
      role={onClick ? "button" : "status"}
      tabIndex={onClick ? 0 : -1}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            onClick();
        }
      }}
      aria-label={description}
    >
      <div className="mb-4 transition-transform duration-300 group-hover:scale-110 flex items-center justify-center text-slate-500">
        {icon || <InboxOutlined style={{ fontSize: 48 }} />}
      </div>
      <div className="text-base text-[#666] dark:text-gray-400 mb-4 text-center font-medium select-none">
        {description}
      </div>
      {action && (
        <div className="mt-2" onClick={(e) => e.stopPropagation()}>
          {action}
        </div>
      )}
    </div>
  );
};
