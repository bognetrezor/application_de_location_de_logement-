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

interface Conversation {
  id: string;
  participants: {
    id: string;
    name: string;
    avatar?: string;
    role: 'proprietaire' | 'locataire';
  }[];
  lastMessage?: Message;
  unreadCount: number;
  logementTitle?: string;
  logementId?: string;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex h-[600px] bg-white rounded-lg shadow-lg border overflow-hidden">
      <!-- Liste des conversations -->
      <div class="w-1/3 border-r bg-gray-50 flex flex-col">
        <!-- Header conversations -->
        <div class="p-4 border-b bg-white">
          <h3 class="text-lg font-semibold text-gray-900 flex items-center">
            <i class="fas fa-comments mr-2 text-blue-600"></i>
            Messages
          </h3>
          <p class="text-sm text-gray-600 mt-1">{{ conversations.length }} conversation(s)</p>
        </div>
        
        <!-- Search -->
        <div class="p-3 border-b">
          <div class="relative">
            <input 
              type="text" 
              [(ngModel)]="searchTerm"
              placeholder="Rechercher une conversation..."
              class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm">
            <i class="fas fa-search absolute left-3 top-2.5 text-gray-400"></i>
          </div>
        </div>
        
        <!-- Liste des conversations -->
        <div class="flex-1 overflow-y-auto">
          <div 
            *ngFor="let conversation of filteredConversations"
            (click)="selectConversation(conversation)"
            [class.bg-blue-50]="selectedConversation?.id === conversation.id"
            [class.border-r-2]="selectedConversation?.id === conversation.id"
            [class.border-blue-600]="selectedConversation?.id === conversation.id"
            class="p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors">
            
            <div class="flex items-start space-x-3">
              <!-- Avatar -->
              <div class="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold flex-shrink-0">
                {{ getParticipantInitial(getOtherParticipant(conversation)) }}
              </div>
              
              <!-- Info conversation -->
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between">
                  <h4 class="text-sm font-semibold text-gray-900 truncate">
                    {{ getOtherParticipant(conversation)?.name || 'Utilisateur' }}
                  </h4>
                  <span class="text-xs text-gray-500 flex-shrink-0">
                    {{ conversation.lastMessage ? formatTime(conversation.lastMessage.timestamp) : '' }}
                  </span>
                </div>
                
                <!-- Titre du logement -->
                <p *ngIf="conversation.logementTitle" class="text-xs text-blue-600 mb-1 truncate">
                  <i class="fas fa-home mr-1"></i>{{ conversation.logementTitle }}
                </p>
                
                <!-- Dernier message -->
                <div class="flex items-center justify-between">
                  <p class="text-sm text-gray-600 truncate">
                    {{ conversation.lastMessage?.content || 'Aucun message' }}
                  </p>
                  
                  <!-- Badge unread -->
                  <span 
                    *ngIf="conversation.unreadCount > 0"
                    class="bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] h-5 flex items-center justify-center">
                    {{ conversation.unreadCount > 99 ? '99+' : conversation.unreadCount }}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- État vide -->
          <div *ngIf="filteredConversations.length === 0" class="p-8 text-center">
            <i class="fas fa-comment-slash text-4xl text-gray-300 mb-4"></i>
            <p class="text-gray-500">Aucune conversation trouvée</p>
          </div>
        </div>
      </div>
      
      <!-- Zone de chat -->
      <div class="flex-1 flex flex-col" *ngIf="selectedConversation; else noConversation">
        <!-- Header chat -->
        <div class="p-4 border-b bg-white flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
              {{ getParticipantInitial(getOtherParticipant(selectedConversation)) }}
            </div>
            <div>
              <h4 class="font-semibold text-gray-900">
                {{ getOtherParticipant(selectedConversation)?.name || 'Utilisateur' }}
              </h4>
              <p *ngIf="selectedConversation.logementTitle" class="text-sm text-blue-600">
                <i class="fas fa-home mr-1"></i>{{ selectedConversation.logementTitle }}
              </p>
            </div>
          </div>
          
          <!-- Actions -->
          <div class="flex items-center space-x-2">
            <button class="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
              <i class="fas fa-ellipsis-v"></i>
            </button>
          </div>
        </div>
        
        <!-- Messages -->
        <div #messagesContainer class="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
          <div *ngFor="let message of getConversationMessages(selectedConversation.id)" class="flex"
               [class.justify-end]="isOwnMessage(message)">
            
            <div class="max-w-[70%] flex"
                 [class.flex-row-reverse]="isOwnMessage(message)"
                 [class.space-x-reverse]="isOwnMessage(message)"
                 [class.space-x-2]="!isOwnMessage(message)">
              
              <!-- Avatar (seulement pour les autres) -->
              <div *ngIf="!isOwnMessage(message)" class="w-8 h-8 rounded-full bg-gradient-to-r from-gray-400 to-gray-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                {{ getMessageSenderInitial(message) }}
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
              <div class="w-8 h-8 rounded-full bg-gradient-to-r from-gray-400 to-gray-600 flex items-center justify-center text-white text-sm">
                {{ getParticipantInitial(getOtherParticipant(selectedConversation)) }}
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
        </div>
        
        <!-- Input message -->
        <div class="p-4 border-t bg-white">
          <div class="flex items-end space-x-3">
            <!-- Bouton emoji/attachement -->
            <button class="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
              <i class="fas fa-paperclip"></i>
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
            
            <!-- Bouton emoji -->
            <button class="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
              <i class="fas fa-smile"></i>
            </button>
            
            <!-- Bouton envoyer -->
            <button 
              (click)="sendMessage()"
              [disabled]="!newMessage.trim()"
              class="p-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center">
              <i class="fas fa-paper-plane"></i>
            </button>
          </div>
        </div>
      </div>
      
      <!-- État pas de conversation sélectionnée -->
      <ng-template #noConversation>
        <div class="flex-1 flex items-center justify-center bg-gray-50">
          <div class="text-center">
            <i class="fas fa-comments text-6xl text-gray-300 mb-4"></i>
            <h3 class="text-xl font-semibold text-gray-700 mb-2">Sélectionnez une conversation</h3>
            <p class="text-gray-500">Choisissez une conversation dans la liste pour commencer à chatter</p>
          </div>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    :host {
      display: block;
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
export class ChatComponent implements OnInit, AfterViewChecked {
  @Input() logementId?: string;
  @Input() logementTitle?: string;
  @Input() proprietaireId?: string;
  @Input() autoOpenConversation?: boolean = false;
  
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  @ViewChild('messageInput') messageInput!: ElementRef;
  
  conversations: Conversation[] = [];
  selectedConversation: Conversation | null = null;
  messages: { [conversationId: string]: Message[] } = {};
  
  newMessage: string = '';
  searchTerm: string = '';
  isTyping: boolean = false;
  typingTimeout: any;
  
  currentUser: any;
  
  constructor(private authService: AuthService) {
    this.currentUser = this.authService.currentUser();
  }
  
  ngOnInit() {
    this.loadConversations();
    this.simulateMessages();
    
    // Auto-ouvrir une conversation si spécifié
    if (this.autoOpenConversation && this.logementId) {
      this.createOrOpenConversationForLogement();
    }
    
    // Adapter les conversations selon le contexte utilisateur
    this.adaptConversationsToUserRole();
  }
  
  ngAfterViewChecked() {
    this.scrollToBottom();
  }
  
  loadConversations() {
    // Simulation de conversations
    this.conversations = [
      {
        id: 'conv1',
        participants: [
          { id: this.currentUser?.id || 'user1', name: this.currentUser?.nom || 'Vous', role: 'proprietaire' },
          { id: 'user2', name: 'Marie Dubois', role: 'locataire' }
        ],
        unreadCount: 2,
        logementTitle: 'Studio moderne à Mimboman',
        logementId: 'log1'
      },
      {
        id: 'conv2',
        participants: [
          { id: this.currentUser?.id || 'user1', name: this.currentUser?.nom || 'Vous', role: 'proprietaire' },
          { id: 'user3', name: 'Jean Martin', role: 'locataire' }
        ],
        unreadCount: 0,
        logementTitle: 'Appartement 2 pièces Yaoundé',
        logementId: 'log2'
      },
      {
        id: 'conv3',
        participants: [
          { id: this.currentUser?.id || 'user1', name: this.currentUser?.nom || 'Vous', role: 'proprietaire' },
          { id: 'user4', name: 'Sophie Laurent', role: 'locataire' }
        ],
        unreadCount: 1,
        logementTitle: 'Maison familiale Douala',
        logementId: 'log3'
      }
    ];
    
    // Mettre à jour les derniers messages
    this.conversations.forEach(conv => {
      const convMessages = this.messages[conv.id] || [];
      if (convMessages.length > 0) {
        conv.lastMessage = convMessages[convMessages.length - 1];
      }
    });
  }
  
  simulateMessages() {
    const now = new Date();
    
    this.messages = {
      'conv1': [
        {
          id: 'm1',
          senderId: 'user2',
          senderName: 'Marie Dubois',
          content: 'Bonjour, je suis intéressée par votre studio à Mimboman. Est-il toujours disponible ?',
          timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000),
          isRead: true,
          type: 'text'
        },
        {
          id: 'm2',
          senderId: this.currentUser?.id || 'user1',
          senderName: this.currentUser?.nom || 'Vous',
          content: 'Bonjour Marie, oui le studio est toujours disponible. Souhaitez-vous organiser une visite ?',
          timestamp: new Date(now.getTime() - 1.5 * 60 * 60 * 1000),
          isRead: true,
          type: 'text'
        },
        {
          id: 'm3',
          senderId: 'user2',
          senderName: 'Marie Dubois',
          content: 'Parfait ! Quand pourriez-vous être disponible cette semaine ?',
          timestamp: new Date(now.getTime() - 30 * 60 * 1000),
          isRead: false,
          type: 'text'
        }
      ],
      'conv2': [
        {
          id: 'm4',
          senderId: 'user3',
          senderName: 'Jean Martin',
          content: 'Bonjour, le logement inclut-il les charges ?',
          timestamp: new Date(now.getTime() - 24 * 60 * 60 * 1000),
          isRead: true,
          type: 'text'
        },
        {
          id: 'm5',
          senderId: this.currentUser?.id || 'user1',
          senderName: this.currentUser?.nom || 'Vous',
          content: 'Bonjour Jean, oui toutes les charges sont incluses dans le prix.',
          timestamp: new Date(now.getTime() - 23 * 60 * 60 * 1000),
          isRead: true,
          type: 'text'
        }
      ],
      'conv3': [
        {
          id: 'm6',
          senderId: 'user4',
          senderName: 'Sophie Laurent',
          content: 'La maison a-t-elle un jardin ?',
          timestamp: new Date(now.getTime() - 45 * 60 * 1000),
          isRead: false,
          type: 'text'
        }
      ]
    };
  }
  
  createOrOpenConversationForLogement() {
    if (!this.logementId || !this.proprietaireId) {
      console.warn('Logement ID ou Proprietaire ID manquant');
      return;
    }
    
    // Vérifier si une conversation existe déjà pour ce logement
    let existingConv = this.conversations.find(conv => 
      conv.logementId === this.logementId && 
      conv.participants.some(p => p.id === this.proprietaireId)
    );
    
    if (!existingConv) {
      // Créer une nouvelle conversation
      const newConvId = 'conv_' + Date.now();
      const isCurrentUserProprietaire = this.currentUser?.id === this.proprietaireId;
      
      existingConv = {
        id: newConvId,
        participants: [
          { 
            id: this.currentUser?.id || 'user1', 
            name: this.currentUser?.nom || 'Vous', 
            role: isCurrentUserProprietaire ? 'proprietaire' : 'locataire' 
          },
          { 
            id: this.proprietaireId, 
            name: isCurrentUserProprietaire ? 'Locataire intéressé' : 'Propriétaire', 
            role: isCurrentUserProprietaire ? 'locataire' : 'proprietaire' 
          }
        ],
        unreadCount: 0,
        logementTitle: this.logementTitle || 'Logement',
        logementId: this.logementId
      };
      
      this.conversations.unshift(existingConv);
      this.messages[newConvId] = [];
      
      // Ajouter un message d'accueil automatique
      if (!isCurrentUserProprietaire && this.logementTitle) {
        const welcomeMessage: Message = {
          id: 'welcome_' + Date.now(),
          senderId: this.currentUser?.id || 'user1',
          senderName: this.currentUser?.nom || 'Vous',
          content: `Bonjour, je suis intéressé(e) par votre logement "${this.logementTitle}". Pourriez-vous me donner plus d'informations ?`,
          timestamp: new Date(),
          isRead: false,
          type: 'text'
        };
        
        this.messages[newConvId] = [welcomeMessage];
        existingConv.lastMessage = welcomeMessage;
      }
    }
    
    this.selectConversation(existingConv);
  }
  
  get filteredConversations(): Conversation[] {
    if (!this.searchTerm.trim()) {
      return this.conversations;
    }
    
    return this.conversations.filter(conv => {
      const otherParticipant = this.getOtherParticipant(conv);
      return otherParticipant?.name?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
             conv.logementTitle?.toLowerCase().includes(this.searchTerm.toLowerCase());
    });
  }
  
  selectConversation(conversation: Conversation) {
    this.selectedConversation = conversation;
    
    // Marquer les messages comme lus
    const convMessages = this.messages[conversation.id] || [];
    convMessages.forEach(msg => {
      if (msg.senderId !== (this.currentUser?.id || 'user1')) {
        msg.isRead = true;
      }
    });
    
    // Réinitialiser le compteur de messages non lus
    conversation.unreadCount = 0;
    
    setTimeout(() => this.scrollToBottom(), 100);
  }
  
  getOtherParticipant(conversation: Conversation) {
    return conversation.participants.find(p => p.id !== (this.currentUser?.id || 'user1'));
  }
  
  getParticipantInitial(participant: any): string {
    return participant?.name?.charAt(0)?.toUpperCase() || '?';
  }
  
  getMessageSenderInitial(message: Message): string {
    return message.senderName?.charAt(0)?.toUpperCase() || '?';
  }
  
  getConversationMessages(conversationId: string): Message[] {
    return this.messages[conversationId] || [];
  }
  
  isOwnMessage(message: Message): boolean {
    return message.senderId === (this.currentUser?.id || 'user1');
  }
  
  formatTime(timestamp: Date): string {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) {
      const minutes = Math.floor(diff / (1000 * 60));
      return minutes < 1 ? 'À l\'instant' : `${minutes}min`;
    } else if (hours < 24) {
      return `${hours}h`;
    } else {
      const days = Math.floor(hours / 24);
      return `${days}j`;
    }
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
    if (!this.newMessage.trim() || !this.selectedConversation) return;
    
    const message: Message = {
      id: 'm_' + Date.now(),
      senderId: this.currentUser?.id || 'user1',
      senderName: this.currentUser?.nom || 'Vous',
      content: this.newMessage.trim(),
      timestamp: new Date(),
      isRead: false,
      type: 'text'
    };
    
    // Ajouter le message
    if (!this.messages[this.selectedConversation.id]) {
      this.messages[this.selectedConversation.id] = [];
    }
    
    this.messages[this.selectedConversation.id].push(message);
    
    // Mettre à jour le dernier message de la conversation
    this.selectedConversation.lastMessage = message;
    
    // Remettre la conversation en haut de la liste
    const index = this.conversations.findIndex(c => c.id === this.selectedConversation!.id);
    if (index > 0) {
      this.conversations.unshift(this.conversations.splice(index, 1)[0]);
    }
    
    // Réinitialiser l'input
    this.newMessage = '';
    
    // Simuler une réponse automatique (pour la démo)
    this.simulateAutoReply();
  }
  
  simulateAutoReply() {
    if (!this.selectedConversation) return;
    
    const otherParticipant = this.getOtherParticipant(this.selectedConversation);
    if (!otherParticipant) return;
    
    // Simuler l'indicateur de frappe
    setTimeout(() => {
      this.isTyping = true;
    }, 1000);
    
    // Envoyer une réponse automatique
    setTimeout(() => {
      this.isTyping = false;
      
      const autoReplies = [
        'Merci pour votre message !',
        'Je vais vous répondre rapidement.',
        'Parfait, je note votre demande.',
        'D\'accord, nous pouvons organiser cela.',
        'Excellente question, laissez-moi vérifier.'
      ];
      
      const randomReply = autoReplies[Math.floor(Math.random() * autoReplies.length)];
      
      const autoMessage: Message = {
        id: 'm_auto_' + Date.now(),
        senderId: otherParticipant.id,
        senderName: otherParticipant.name,
        content: randomReply,
        timestamp: new Date(),
        isRead: true,
        type: 'text'
      };
      
      this.messages[this.selectedConversation!.id].push(autoMessage);
      this.selectedConversation!.lastMessage = autoMessage;
    }, 3000);
  }
  
  scrollToBottom() {
    if (this.messagesContainer) {
      const element = this.messagesContainer.nativeElement;
      element.scrollTop = element.scrollHeight;
    }
  }
  
  adaptConversationsToUserRole() {
    // Si l'utilisateur est un propriétaire, adapter les conversations
    if (this.currentUser?.role === 'proprietaire') {
      // Inverser les rôles dans les conversations pour le propriétaire
      this.conversations.forEach(conv => {
        conv.participants.forEach(participant => {
          if (participant.id === this.currentUser?.id) {
            participant.role = 'proprietaire';
          } else {
            participant.role = 'locataire';
          }
        });
      });
    }
  }
}
