export function getTodoErrorMessage(error: unknown, fallbackMessage: string): string {
  if (typeof error !== 'object' || error === null) {
    return fallbackMessage;
  }

  const maybeError = error as {
    error?: {
      message?: string | string[];
      error?: string;
    };
    message?: string;
  };

  const backendMessage = maybeError.error?.message;

  if (Array.isArray(backendMessage) && backendMessage.length > 0) {
    return backendMessage.join(' ');
  }

  if (typeof backendMessage === 'string' && backendMessage.trim()) {
    return backendMessage;
  }

  if (typeof maybeError.error?.error === 'string' && maybeError.error.error.trim()) {
    return maybeError.error.error;
  }

  if (typeof maybeError.message === 'string' && maybeError.message.trim()) {
    return maybeError.message;
  }

  return fallbackMessage;
}
