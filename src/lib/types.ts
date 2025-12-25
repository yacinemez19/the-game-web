// src/lib/types.ts

export type CardValue = number; // 2 à 99

export interface Player {
    socketId: string;
    username: string;
    hand: CardValue[];       // Privé (non envoyé aux autres)
    handCount: number;       // Public (pour afficher le dos des cartes)
    isReady: boolean;
}

export interface Pile {
    id: 'up_1' | 'up_2' | 'down_1' | 'down_2';
    type: 'ASCENDING' | 'DESCENDING';
    topCard: CardValue | null;  // null au début, puis CardValue après première carte
}

export interface GameState {
    roomId: string;
    status: 'LOBBY' | 'PLAYING' | 'VICTORY' | 'DEFEAT';
    config: {
        minCardsToPlay: number;
        initialHandSize: number;
    };
    players: Player[];       // Liste ordonnée
    currentPlayerIndex: number;
    deckRemaining: number;
    piles: Pile[];
    turnStats: {
        cardsPlayed: number; // Réinitialisé à chaque tour
    };
}

// Socket.io Event Types
export interface ServerToClientEvents {
    room_joined: (roomId: string) => void;
    game_state_update: (state: GameState) => void;
    error_notification: (message: string) => void;
    game_over: (result: 'WIN' | 'LOSE') => void;
}

export interface ClientToServerEvents {
    create_room: (username: string) => void;
    join_room: (roomId: string, username: string) => void;
    start_game: () => void;
    play_card: (cardValue: CardValue, pileId: string) => void;
    end_turn: () => void;
}
