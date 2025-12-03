import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

interface ChatRequest {
  logementId: string;
  logementTitle: string;
  proprietaireId: string;
  proprietaireName: string;
}

interface ChatNotification {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private chatRequestSubject = new BehaviorSubject<ChatRequest | null>(null);
  public chatRequest$ = this.chatRequestSubject.asObservable();
  
  private notificationsSubject = new BehaviorSubject<ChatNotification[]>([]);
  public notifications$ = this.notificationsSubject.asObservable();
  
  private unreadCountSubject = new BehaviorSubject<number>(0);
  public unreadCount$ = this.unreadCountSubject.asObservable();
  
  openChatForLogement(logementId: string, logementTitle: string, proprietaireId: string, proprietaireName: string) {
    const chatRequest: ChatRequest = {
      logementId,
      logementTitle,
      proprietaireId,
      proprietaireName
    };
    
    this.chatRequestSubject.next(chatRequest);
  }
  
  clearChatRequest() {
    this.chatRequestSubject.next(null);
  }
  
  addNotification(notification: ChatNotification) {
    const currentNotifications = this.notificationsSubject.value;
    const updatedNotifications = [notification, ...currentNotifications];
    this.notificationsSubject.next(updatedNotifications);
    this.updateUnreadCount();
  }
  
  markNotificationAsRead(notificationId: string) {
    const currentNotifications = this.notificationsSubject.value;
    const updatedNotifications = currentNotifications.map(notif => 
      notif.id === notificationId ? { ...notif, isRead: true } : notif
    );
    this.notificationsSubject.next(updatedNotifications);
    this.updateUnreadCount();
  }
  
  markAllNotificationsAsRead() {
    const currentNotifications = this.notificationsSubject.value;
    const updatedNotifications = currentNotifications.map(notif => ({ ...notif, isRead: true }));
    this.notificationsSubject.next(updatedNotifications);
    this.updateUnreadCount();
  }
  
  private updateUnreadCount() {
    const currentNotifications = this.notificationsSubject.value;
    const unreadCount = currentNotifications.filter(notif => !notif.isRead).length;
    this.unreadCountSubject.next(unreadCount);
  }
  
  getUnreadCount(): number {
    return this.unreadCountSubject.value;
  }
}
