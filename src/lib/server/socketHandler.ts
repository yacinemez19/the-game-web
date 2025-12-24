// src/lib/server/socketHandler.ts
import type { Server, Socket } from 'socket.io';
import type { ClientToServerEvents, ServerToClientEvents } from '../types';
import { GameRoom } from './gameLogic';

// Map pour stocker les rooms actives
const rooms = new Map<string, GameRoom>();

// Génère un code de room à 4 chiffres
function generateRoomCode(): string {
    return Math.floor(1000 + Math.random() * 9000).toString();
}

export function setupSocketHandlers(io: Server<ClientToServerEvents, ServerToClientEvents>) {
    io.on('connection', (socket: Socket<ClientToServerEvents, ServerToClientEvents>) => {
        console.log(`Client connected: ${socket.id}`);

        // Créer une room
        socket.on('create_room', (username: string) => {
            try {
                const roomId = generateRoomCode();
                const room = new GameRoom(roomId, socket.id, username);
                rooms.set(roomId, room);

                socket.join(roomId);
                socket.emit('room_joined', roomId);

                // Envoyer l'état initial
                io.to(roomId).emit('game_state_update', room.getStateForPlayer(socket.id));

                console.log(`Room created: ${roomId} by ${username}`);
            } catch (error) {
                socket.emit('error_notification', (error as Error).message);
            }
        });

        // Rejoindre une room
        socket.on('join_room', (roomId: string, username: string) => {
            try {
                const room = rooms.get(roomId);
                if (!room) {
                    throw new Error('Room not found');
                }

                room.addPlayer(socket.id, username);
                socket.join(roomId);
                socket.emit('room_joined', roomId);

                // Envoyer l'état à tous les joueurs
                room.state.players.forEach(player => {
                    io.to(player.socketId).emit('game_state_update', room.getStateForPlayer(player.socketId));
                });

                console.log(`${username} joined room ${roomId}`);
            } catch (error) {
                socket.emit('error_notification', (error as Error).message);
            }
        });

        // Démarrer la partie
        socket.on('start_game', () => {
            try {
                // Trouver la room du joueur
                const roomEntry = Array.from(rooms.entries()).find(([_, room]) =>
                    room.state.players.some(p => p.socketId === socket.id)
                );

                if (!roomEntry) {
                    throw new Error('Not in a room');
                }

                const [roomId, room] = roomEntry;

                // Vérifier que c'est le premier joueur (admin)
                if (room.state.players[0].socketId !== socket.id) {
                    throw new Error('Only the room creator can start the game');
                }

                room.startGame();

                // Envoyer l'état à tous les joueurs
                room.state.players.forEach(player => {
                    io.to(player.socketId).emit('game_state_update', room.getStateForPlayer(player.socketId));
                });

                console.log(`Game started in room ${roomId}`);
            } catch (error) {
                socket.emit('error_notification', (error as Error).message);
            }
        });

        // Jouer une carte
        socket.on('play_card', (cardValue: number, pileId: string) => {
            try {
                const roomEntry = Array.from(rooms.entries()).find(([_, room]) =>
                    room.state.players.some(p => p.socketId === socket.id)
                );

                if (!roomEntry) {
                    throw new Error('Not in a room');
                }

                const [roomId, room] = roomEntry;
                room.playCard(socket.id, cardValue, pileId);

                // Envoyer l'état à tous les joueurs
                room.state.players.forEach(player => {
                    io.to(player.socketId).emit('game_state_update', room.getStateForPlayer(player.socketId));
                });
            } catch (error) {
                socket.emit('error_notification', (error as Error).message);
            }
        });

        // Terminer le tour
        socket.on('end_turn', () => {
            try {
                const roomEntry = Array.from(rooms.entries()).find(([_, room]) =>
                    room.state.players.some(p => p.socketId === socket.id)
                );

                if (!roomEntry) {
                    throw new Error('Not in a room');
                }

                const [roomId, room] = roomEntry;
                room.endTurn(socket.id);

                // Envoyer l'état à tous les joueurs
                room.state.players.forEach(player => {
                    io.to(player.socketId).emit('game_state_update', room.getStateForPlayer(player.socketId));
                });

                // Si la partie est terminée, envoyer le résultat
                if (room.state.status === 'VICTORY' || room.state.status === 'DEFEAT') {
                    const result = room.state.status === 'VICTORY' ? 'WIN' : 'LOSE';
                    io.to(roomId).emit('game_over', result);
                }
            } catch (error) {
                socket.emit('error_notification', (error as Error).message);
            }
        });

        // Déconnexion
        socket.on('disconnect', () => {
            console.log(`Client disconnected: ${socket.id}`);

            // Retirer le joueur de sa room
            rooms.forEach((room, roomId) => {
                const playerIndex = room.state.players.findIndex(p => p.socketId === socket.id);
                if (playerIndex !== -1) {
                    room.removePlayer(socket.id);

                    // Si la room est vide, la supprimer
                    if (room.state.players.length === 0) {
                        rooms.delete(roomId);
                        console.log(`Room ${roomId} deleted (empty)`);
                    } else {
                        // Sinon, envoyer l'état mis à jour
                        room.state.players.forEach(player => {
                            io.to(player.socketId).emit('game_state_update', room.getStateForPlayer(player.socketId));
                        });
                    }
                }
            });
        });
    });
}
