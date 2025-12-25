// src/lib/server/gameLogic.ts
import type { GameState, Player, Pile, CardValue } from '../types';

export class GameRoom {
    private deck: CardValue[] = [];
    public state: GameState;

    constructor(roomId: string, creatorSocketId: string, creatorUsername: string) {
        this.state = {
            roomId,
            status: 'LOBBY',
            config: {
                minCardsToPlay: 2,
                initialHandSize: 6 // Will be adjusted based on player count
            },
            players: [{
                socketId: creatorSocketId,
                username: creatorUsername,
                hand: [],
                handCount: 0,
                isReady: false
            }],
            currentPlayerIndex: 0,
            deckRemaining: 0,
            piles: [
                { id: 'up_1', type: 'ASCENDING', topCard: null },
                { id: 'up_2', type: 'ASCENDING', topCard: null },
                { id: 'down_1', type: 'DESCENDING', topCard: null },
                { id: 'down_2', type: 'DESCENDING', topCard: null }
            ],
            turnStats: {
                cardsPlayed: 0
            }
        };
    }

    // Génère et mélange le deck (cartes 2-99)
    private generateDeck(): CardValue[] {
        const deck: CardValue[] = [];
        for (let i = 2; i <= 99; i++) {
            deck.push(i);
        }
        // Mélange Fisher-Yates
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        return deck;
    }

    // Ajoute un joueur à la room
    addPlayer(socketId: string, username: string): void {
        if (this.state.status !== 'LOBBY') {
            throw new Error('Cannot join: game already started');
        }
        if (this.state.players.length >= 4) {
            throw new Error('Room is full');
        }
        if (this.state.players.some(p => p.socketId === socketId)) {
            throw new Error('Already in room');
        }

        this.state.players.push({
            socketId,
            username,
            hand: [],
            handCount: 0,
            isReady: false
        });
    }

    // Retire un joueur
    removePlayer(socketId: string): void {
        this.state.players = this.state.players.filter(p => p.socketId !== socketId);
    }

    // Démarre la partie
    startGame(): void {
        if (this.state.status !== 'LOBBY') {
            throw new Error('Game already started');
        }
        if (this.state.players.length < 1) {
            throw new Error('Not enough players');
        }

        // Ajuster la taille de main initiale selon le nombre de joueurs
        const handSizes: { [key: number]: number } = { 1: 8, 2: 8, 3: 7, 4: 6 };
        this.state.config.initialHandSize = handSizes[this.state.players.length] || 6;

        // Générer le deck
        this.deck = this.generateDeck();
        this.state.deckRemaining = this.deck.length;

        // Distribuer les cartes initiales
        this.state.players.forEach(player => {
            player.hand = this.deck.splice(0, this.state.config.initialHandSize);
            player.handCount = player.hand.length;
        });

        this.state.deckRemaining = this.deck.length;
        this.state.status = 'PLAYING';
        this.state.currentPlayerIndex = 0;
        this.state.turnStats.cardsPlayed = 0;
    }

    // Valide si une carte peut être posée sur une pile
    validateMove(cardValue: CardValue, pileId: string): boolean {
        const pile = this.state.piles.find(p => p.id === pileId);
        if (!pile) return false;

        // Si la pile est vide (topCard === null), n'importe quelle carte est valide
        if (pile.topCard === null) return true;

        if (pile.type === 'ASCENDING') {
            // Règle : carte > topCard OU carte = topCard - 10 (trick arrière)
            return cardValue > pile.topCard || cardValue === pile.topCard - 10;
        } else {
            // Règle : carte < topCard OU carte = topCard + 10 (trick arrière)
            return cardValue < pile.topCard || cardValue === pile.topCard + 10;
        }
    }

    // Joue une carte
    playCard(socketId: string, cardValue: CardValue, pileId: string): void {
        if (this.state.status !== 'PLAYING') {
            throw new Error('Game not in progress');
        }

        const currentPlayer = this.state.players[this.state.currentPlayerIndex];
        if (currentPlayer.socketId !== socketId) {
            throw new Error('Not your turn');
        }

        if (!currentPlayer.hand.includes(cardValue)) {
            throw new Error('Card not in hand');
        }

        if (!this.validateMove(cardValue, pileId)) {
            throw new Error('Invalid move');
        }

        // Retirer la carte de la main
        currentPlayer.hand = currentPlayer.hand.filter(c => c !== cardValue);
        currentPlayer.handCount = currentPlayer.hand.length;

        // Poser la carte sur la pile
        const pile = this.state.piles.find(p => p.id === pileId)!;
        pile.topCard = cardValue;

        // Incrémenter le compteur de cartes jouées ce tour
        this.state.turnStats.cardsPlayed++;
    }

    // Termine le tour du joueur actuel
    endTurn(socketId: string): void {
        if (this.state.status !== 'PLAYING') {
            throw new Error('Game not in progress');
        }

        const currentPlayer = this.state.players[this.state.currentPlayerIndex];
        if (currentPlayer.socketId !== socketId) {
            throw new Error('Not your turn');
        }

        if (this.state.turnStats.cardsPlayed < this.state.config.minCardsToPlay) {
            throw new Error(`Must play at least ${this.state.config.minCardsToPlay} cards`);
        }

        // Piocher des cartes pour revenir à la main initiale
        const cardsToDraw = Math.min(
            this.state.turnStats.cardsPlayed,
            this.deck.length
        );

        for (let i = 0; i < cardsToDraw; i++) {
            const card = this.deck.shift();
            if (card !== undefined) {
                currentPlayer.hand.push(card);
            }
        }

        currentPlayer.handCount = currentPlayer.hand.length;
        this.state.deckRemaining = this.deck.length;

        // Réinitialiser le compteur
        this.state.turnStats.cardsPlayed = 0;

        // Passer au joueur suivant
        this.state.currentPlayerIndex = (this.state.currentPlayerIndex + 1) % this.state.players.length;

        // Vérifier les conditions de victoire/défaite
        this.checkGameEnd();
    }

    // Vérifie si la partie est terminée
    private checkGameEnd(): void {
        // Victoire : deck vide + toutes les mains vides
        if (this.deck.length === 0 && this.state.players.every(p => p.hand.length === 0)) {
            this.state.status = 'VICTORY';
            return;
        }

        // Défaite : Le joueur actuel ne peut jouer aucune carte
        const currentPlayer = this.state.players[this.state.currentPlayerIndex];
        const canPlayAnyCard = currentPlayer.hand.some(card =>
            this.state.piles.some(pile => this.validateMove(card, pile.id))
        );

        if (!canPlayAnyCard && this.state.turnStats.cardsPlayed < this.state.config.minCardsToPlay) {
            this.state.status = 'DEFEAT';
        }
    }

    // Retourne l'état du jeu filtré pour un joueur spécifique
    getStateForPlayer(socketId: string): GameState {
        const stateCopy: GameState = JSON.parse(JSON.stringify(this.state));

        // Masquer les mains des autres joueurs
        stateCopy.players = stateCopy.players.map(player => {
            if (player.socketId !== socketId) {
                return {
                    ...player,
                    hand: [] // Cacher la main
                };
            }
            return player;
        });

        return stateCopy;
    }
}
