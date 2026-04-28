import { Alert, Platform, ToastAndroid } from 'react-native';

type ToastType = 'success' | 'danger' | 'warning' | 'info';

const prefixByType: Record<ToastType, string> = {
  success: 'SUCCESS',
  danger: 'ERROR',
  warning: 'WARNING',
  info: 'INFO',
};

export const showToast = (message: string, type: ToastType = 'info', title?: string): void => {
  const label = title || prefixByType[type];
  const finalMessage = `${label}: ${message}`;

  if (Platform.OS === 'android') {
    ToastAndroid.show(finalMessage, ToastAndroid.SHORT);
    return;
  }

  Alert.alert(label, message);
};

export const toastSuccess = (message: string, title?: string) => showToast(message, 'success', title);
export const toastError = (message: string, title?: string) => showToast(message, 'danger', title);
export const toastWarning = (message: string, title?: string) => showToast(message, 'warning', title);
export const toastInfo = (message: string, title?: string) => showToast(message, 'info', title);
