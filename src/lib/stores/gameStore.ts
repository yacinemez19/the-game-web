// src/lib/stores/gameStore.ts
import { writable } from 'svelte/store';
import { io, type Socket } from 'socket.io-client';
import type { GameState, ClientToServerEvents, ServerToClientEvents } from '../types';

// Store pour l'état du jeu
export const gameState = writable<GameState | null>(null);
export const lastError = writable<string | null>(null);
export const currentRoomId = writable<string | null>(null);

let socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;

// Initialise la connexion Socket.io
export function initSocket() {
    if (socket) return socket;

    // En développement, se connecter au port du serveur
    const socketUrl = import.meta.env.DEV ? 'http://localhost:3000' : window.location.origin;
    socket = io(socketUrl);

    // Gestion des événements serveur
    socket.on('room_joined', (roomId: string) => {
        currentRoomId.set(roomId);
        lastError.set(null);
        console.log('Joined room:', roomId);
    });

    socket.on('game_state_update', (state: GameState) => {
        gameState.set(state);
        console.log('Game state updated:', state);
    });

    socket.on('error_notification', (message: string) => {
        lastError.set(message);
        console.error('Server error:', message);
    });

    socket.on('game_over', (result: 'WIN' | 'LOSE') => {
        console.log('Game over:', result);
        // On pourrait gérer l'affichage d'un écran de fin ici
    });

    socket.on('connect', () => {
        console.log('Connected to server');
        lastError.set(null);
    });

    socket.on('disconnect', () => {
        console.log('Disconnected from server');
    });

    return socket;
}

// Actions du jeu
export function createRoom(username: string) {
    const sock = initSocket();
    sock.emit('create_room', username);
}

export function joinRoom(roomId: string, username: string) {
    const sock = initSocket();
    sock.emit('join_room', roomId, username);
}

export function startGame() {
    if (!socket) return;
    socket.emit('start_game');
}

export function playCard(cardValue: number, pileId: string) {
    if (!socket) return;
    socket.emit('play_card', cardValue, pileId);
}

export function endTurn() {
    if (!socket) return;
    socket.emit('end_turn');
}

// Cleanup
export function disconnectSocket() {
    if (socket) {
        socket.disconnect();
        socket = null;
    }
    gameState.set(null);
    currentRoomId.set(null);
    lastError.set(null);
}
