declare module 'sockjs-client' {
  interface SockJSOptions {
    server?: string;
    transports?: string[];
    timeout?: number;
  }

  interface SockJS {
    onopen: (() => void) | null;
    onclose: ((e: CloseEvent) => void) | null;
    onmessage: ((e: MessageEvent) => void) | null;
    onerror: ((e: Event) => void) | null;
    readyState: number;
    protocol: string;
    url: string;
    send(data: string | ArrayBuffer | Blob): void;
    close(code?: number, reason?: string): void;
  }

  const SockJS: {
    new(url: string, _reserved?: unknown, options?: SockJSOptions): SockJS;
    CONNECTING: number;
    OPEN: number;
    CLOSING: number;
    CLOSED: number;
  };

  export default SockJS;
} 