import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { api } from './api'; // Assuming you might want to fetch user ID or other data

class StompService {
  private stompClient: Client | null = null;
  private isConnected: boolean = false;
  private connectionPromise: Promise<void> | null = null;

  private createSocket() {
    return new SockJS('http://localhost:8081/ws');
  }

  connect(token: string): Promise<void> {
    if (this.isConnected && this.stompClient) {
      return Promise.resolve();
    }
    
    if (this.connectionPromise) {
      return this.connectionPromise;
    }

    this.connectionPromise = new Promise((resolve, reject) => {
      this.stompClient = new Client({
        webSocketFactory: () => this.createSocket(),
        connectHeaders: {
          Authorization: `Bearer ${token}`,
        },
        onConnect: () => {
          this.isConnected = true;
          console.log('STOMP client connected');
          this.connectionPromise = null;
          resolve();
        },
        onStompError: (frame) => {
          console.error('Broker reported error: ' + frame.headers['message']);
          console.error('Additional details: ' + frame.body);
          this.connectionPromise = null;
          reject(new Error(frame.headers['message']));
        },
        onWebSocketError: (event) => {
          console.error('WebSocket error', event);
          this.connectionPromise = null;
          reject(new Error('WebSocket connection error.'));
        },
        reconnectDelay: 5000,
        heartbeatIncoming: 4000,
        heartbeatOutgoing: 4000,
      });

      this.stompClient.activate();
    });
    
    return this.connectionPromise;
  }

  disconnect() {
    if (this.stompClient) {
      this.stompClient.deactivate();
      this.stompClient = null;
      this.isConnected = false;
      console.log('STOMP client disconnected');
    }
  }

  subscribe(destination: string, callback: (message: IMessage) => void) {
    if (!this.stompClient || !this.isConnected) {
      throw new Error('STOMP client not connected');
    }
    return this.stompClient.subscribe(destination, callback);
  }

  sendMessage(destination: string, body: object) {
    if (!this.stompClient || !this.isConnected) {
      throw new Error('STOMP client not connected');
    }
    this.stompClient.publish({
      destination: destination,
      body: JSON.stringify(body),
    });
  }

  getClient(): Client | null {
    return this.stompClient;
  }
}

const stompService = new StompService();
export default stompService; 