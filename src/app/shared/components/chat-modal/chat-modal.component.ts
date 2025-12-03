import { Component, Input, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
  type: 'text' | 'image';
}

@Component({
  selector: 'app-chat-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex flex-col h-full bg-white">
      <!-- Header avec info du propriétaire -->
      <div class="p-4 border-b bg-gray-50">
        <div class="flex items-center space-x-3">
          <div class="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
            {{ getProprietaireInitial() }}
          </div>
          <div>
            <h4 class="font-semibold text-gray-900">{{ proprietaireName || 'Propriétaire' }}</h4>
            <p class="text-sm text-blue-600">
              <i class="fas fa-home mr-1"></i>{{ logementTitle }}
            </p>
          </div>
        </div>
      </div>
      
      <!-- Messages -->
      <div #messagesContainer class="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        <!-- Message d'accueil du système -->
        <div class="text-center">
          <div class="inline-block px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm">
            <i class="fas fa-info-circle mr-2"></i>
            Conversation avec le propriétaire
          </div>
        </div>
        
        <!-- Messages de la conversation -->
        <div *ngFor="let message of messages" class="flex"
             [class.justify-end]="isOwnMessage(message)">
          
          <div class="max-w-[70%] flex"
               [class.flex-row-reverse]="isOwnMessage(message)"
               [class.space-x-reverse]="isOwnMessage(message)"
               [class.space-x-2]="!isOwnMessage(message)">
            
            <!-- Avatar (seulement pour le propriétaire) -->
            <div *ngIf="!isOwnMessage(message)" class="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
              {{ getProprietaireInitial() }}
            </div>
            
            <!-- Message bubble -->
            <div class="flex flex-col"
                 [class.items-end]="isOwnMessage(message)"
                 [class.items-start]="!isOwnMessage(message)">
              
              <div class="px-4 py-3 rounded-2xl max-w-full break-words"
                   [class.bg-blue-600]="isOwnMessage(message)"
                   [class.text-white]="isOwnMessage(message)"
                   [class.bg-white]="!isOwnMessage(message)"
                   [class.text-gray-900]="!isOwnMessage(message)"
                   [class.shadow-sm]="!isOwnMessage(message)">
                
                <p class="text-sm leading-relaxed">{{ message.content }}</p>
              </div>
              
              <!-- Timestamp -->
              <span class="text-xs text-gray-500 mt-1 px-2">
                {{ formatMessageTime(message.timestamp) }}
                <i *ngIf="isOwnMessage(message) && message.isRead" class="fas fa-check-double text-blue-500 ml-1"></i>
                <i *ngIf="isOwnMessage(message) && !message.isRead" class="fas fa-check text-gray-400 ml-1"></i>
              </span>
            </div>
          </div>
        </div>
        
        <!-- Indicateur de frappe -->
        <div *ngIf="isTyping" class="flex justify-start">
          <div class="flex items-center space-x-2">
            <div class="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm">
              {{ getProprietaireInitial() }}
            </div>
            <div class="bg-white px-4 py-3 rounded-2xl shadow-sm">
              <div class="flex space-x-1">
                <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
                <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Message si pas encore de conversation -->
        <div *ngIf="messages.length === 0" class="text-center py-8">
          <div class="text-gray-500">
            <i class="fas fa-comment-dots text-4xl text-gray-300 mb-4"></i>
            <p class="text-lg font-medium mb-2">Commencez votre conversation</p>
            <p class="text-sm">Posez vos questions au propriétaire concernant ce logement</p>
          </div>
        </div>
      </div>
      
      <!-- Input message -->
      <div class="p-4 border-t bg-white">
        <div class="flex items-end space-x-3">
          <!-- Bouton émoji -->
          <button class="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
            <i class="fas fa-smile"></i>
          </button>
          
          <!-- Input -->
          <div class="flex-1 relative">
            <textarea 
              [(ngModel)]="newMessage"
              (keydown)="handleKeyDown($event)"
              (input)="handleTyping()"
              placeholder="Tapez votre message..."
              rows="1"
              class="w-full px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none max-h-32 text-sm"
              #messageInput></textarea>
          </div>
          
          <!-- Bouton envoyer -->
          <button 
            (click)="sendMessage()"
            [disabled]="!newMessage.trim()"
            class="p-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center">
            <i class="fas fa-paper-plane"></i>
          </button>
        </div>
        
        <!-- Suggestions de messages -->
        <div *ngIf="messages.length === 0" class="mt-3 flex flex-wrap gap-2">
          <button 
            *ngFor="let suggestion of messageSuggestions"
            (click)="sendSuggestion(suggestion)"
            class="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition-colors">
            {{ suggestion }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }
    
    /* Scroll personnalisé */
    ::-webkit-scrollbar {
      width: 6px;
    }
    
    ::-webkit-scrollbar-track {
      background: #f1f1f1;
      border-radius: 3px;
    }
    
    ::-webkit-scrollbar-thumb {
      background: #c1c1c1;
      border-radius: 3px;
    }
    
    ::-webkit-scrollbar-thumb:hover {
      background: #a1a1a1;
    }
    
    /* Animation bounce personnalisée */
    @keyframes bounce {
      0%, 80%, 100% {
        transform: scale(0);
      }
      40% {
        transform: scale(1);
      }
    }
    
    .animate-bounce {
      animation: bounce 1.4s infinite ease-in-out both;
    }
    
    /* Textarea auto-resize */
    textarea {
      transition: height 0.2s ease;
    }
  `]
})
export class ChatModalComponent implements OnInit, AfterViewChecked {
  @Input() logementId?: string;
  @Input() logementTitle?: string;
  @Input() proprietaireId?: string;
  @Input() proprietaireName?: string;
  
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  @ViewChild('messageInput') messageInput!: ElementRef;
  
  messages: Message[] = [];
  newMessage: string = '';
  isTyping: boolean = false;
  typingTimeout: any;
  currentUser: any;
  
  messageSuggestions: string[] = [
    'Le logement est-il encore disponible ?',
    'Quand pourrions-nous visiter ?',
    'Quelles sont les conditions de location ?',
    'Le prix inclut-il les charges ?'
  ];
  
  constructor(private authService: AuthService) {
    this.currentUser = this.authService.currentUser();
  }
  
  ngOnInit() {
    // Ajouter un message d'accueil automatique
    this.addWelcomeMessage();
    
    // Simuler les messages existants (optionnel)
    this.loadExistingMessages();
  }
  
  ngAfterViewChecked() {
    this.scrollToBottom();
  }
  
  addWelcomeMessage() {
    if (this.logementTitle) {
      const welcomeMessage: Message = {
        id: 'welcome_' + Date.now(),
        senderId: this.currentUser?.id || 'user1',
        senderName: this.currentUser?.nom || 'Vous',
        content: `Bonjour, je suis intéressé(e) par votre logement "${this.logementTitle}". Pourriez-vous me donner plus d'informations ?`,
        timestamp: new Date(),
        isRead: false,
        type: 'text'
      };
      
      this.messages.push(welcomeMessage);
    }
  }
  
  loadExistingMessages() {
    // Simuler des messages existants si nécessaire
    // Dans une vraie application, cela viendrait de l'API
    const now = new Date();
    
    // Exemple de message du propriétaire (optionnel)
    setTimeout(() => {
      const proprietaireMessage: Message = {
        id: 'prop_' + Date.now(),
        senderId: this.proprietaireId || 'proprietaire',
        senderName: this.proprietaireName || 'Propriétaire',
        content: 'Bonjour ! Merci pour votre intérêt. Je suis disponible pour répondre à vos questions.',
        timestamp: new Date(now.getTime() + 2000),
        isRead: true,
        type: 'text'
      };
      
      this.messages.push(proprietaireMessage);
    }, 2000);
  }
  
  getProprietaireInitial(): string {
    return this.proprietaireName?.charAt(0)?.toUpperCase() || 'P';
  }
  
  isOwnMessage(message: Message): boolean {
    return message.senderId === (this.currentUser?.id || 'user1');
  }
  
  formatMessageTime(timestamp: Date): string {
    return timestamp.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }
  
  handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }
  
  handleTyping() {
    // Simuler l'indicateur de frappe
    clearTimeout(this.typingTimeout);
    this.typingTimeout = setTimeout(() => {
      // Logic pour arrêter l'indicateur de frappe
    }, 1000);
  }
  
  sendMessage() {
    if (!this.newMessage.trim()) return;
    
    const message: Message = {
      id: 'm_' + Date.now(),
      senderId: this.currentUser?.id || 'user1',
      senderName: this.currentUser?.nom || 'Vous',
      content: this.newMessage.trim(),
      timestamp: new Date(),
      isRead: false,
      type: 'text'
    };
    
    this.messages.push(message);
    this.newMessage = '';
    
    // Simuler une réponse du propriétaire
    this.simulateProprietaireReply();
  }
  
  sendSuggestion(suggestion: string) {
    this.newMessage = suggestion;
    this.sendMessage();
  }
  
  simulateProprietaireReply() {
    // Simuler l'indicateur de frappe
    setTimeout(() => {
      this.isTyping = true;
    }, 1000);
    
    // Envoyer une réponse automatique
    setTimeout(() => {
      this.isTyping = false;
      
      const autoReplies = [
        'Oui, le logement est disponible. Souhaitez-vous organiser une visite ?',
        'Merci pour votre message. Je peux vous recevoir cette semaine.',
        'Parfait ! Je vous envoie plus de détails par message.',
        'Excellente question. Tous les détails sont dans le contrat de location.',
        'Je suis disponible pour une visite. Quand vous conviendrait-il ?'
      ];
      
      const randomReply = autoReplies[Math.floor(Math.random() * autoReplies.length)];
      
      const autoMessage: Message = {
        id: 'm_auto_' + Date.now(),
        senderId: this.proprietaireId || 'proprietaire',
        senderName: this.proprietaireName || 'Propriétaire',
        content: randomReply,
        timestamp: new Date(),
        isRead: true,
        type: 'text'
      };
      
      this.messages.push(autoMessage);
    }, 3000);
  }
  
  scrollToBottom() {
    if (this.messagesContainer) {
      const element = this.messagesContainer.nativeElement;
      element.scrollTop = element.scrollHeight;
    }
  }
}
