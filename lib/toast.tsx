import * as React from 'react';
import { toast as sonnerToast, type ExternalToast } from 'sonner';
import {
  ToastNotification,
  type ToastType,
} from '@/components/ui/toast-notification';

export interface ToastOptions extends Omit<ExternalToast, 'description'> {
  description?: React.ReactNode;
  action?: {
    label: string;
    onClick: () => void;
  };
}

function showCustomToast(
  type: ToastType,
  title: React.ReactNode,
  options?: ToastOptions,
) {
  const defaultDuration = 4000;

  return sonnerToast.custom(
    (id) => (
      <ToastNotification
        id={id}
        type={type}
        title={title}
        description={options?.description}
        action={options?.action}
      />
    ),
    {
      duration: options?.duration ?? defaultDuration,
      position: 'top-right',
      ...options,
    },
  );
}

export const toast = {
  success: (title: React.ReactNode, options?: ToastOptions) =>
    showCustomToast('success', title, options),

  error: (title: React.ReactNode, options?: ToastOptions) =>
    showCustomToast('error', title, options),

  warning: (title: React.ReactNode, options?: ToastOptions) =>
    showCustomToast('warning', title, options),

  info: (title: React.ReactNode, options?: ToastOptions) =>
    showCustomToast('info', title, options),

  dismiss: (id?: string | number) => sonnerToast.dismiss(id),

  custom: sonnerToast.custom,
};

export const notify = toast;
