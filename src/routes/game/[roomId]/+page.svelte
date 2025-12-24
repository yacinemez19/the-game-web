<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import {
		gameState,
		currentRoomId,
		playCard,
		endTurn,
		lastError,
		initSocket
	} from '$lib/stores/gameStore';
	import { onMount } from 'svelte';
	import { fly, fade } from 'svelte/transition';
	import type { CardValue } from '$lib/types';

	// Components
	import Card from '$lib/components/Card.svelte';
	import Pile from '$lib/components/Pile.svelte';
	import PlayerHand from '$lib/components/PlayerHand.svelte';
	import OpponentDisplay from '$lib/components/OpponentDisplay.svelte';
	import DeckDisplay from '$lib/components/DeckDisplay.svelte';

	import '$lib/styles.css';

	const roomId = $page.params.roomId;

	// Vérifier qu'on est bien dans la bonne room
	$: if (!$currentRoomId || $currentRoomId !== roomId) {
		goto('/');
	}

	// Vérifier que la partie est bien démarrée
	$: if ($gameState && $gameState.status === 'LOBBY') {
		goto('/lobby');
	}

	// Get current player's socket to find "my" player
	let mySocketId: string = '';
	onMount(() => {
		const socket = initSocket();
		mySocketId = socket.id || '';
	});

	// Reactive game data
	$: myPlayer = $gameState?.players.find((p) => p.socketId === mySocketId);
	$: myHand = myPlayer?.hand || [];
	$: isMyTurn =
		$gameState && myPlayer
			? $gameState.players[$gameState.currentPlayerIndex]?.socketId === mySocketId
			: false;
	$: opponents = $gameState?.players.filter((p) => p.socketId !== mySocketId) || [];
	$: cardsPlayed = $gameState?.turnStats.cardsPlayed || 0;
	$: minCards = $gameState?.config.minCardsToPlay || 2;

	// Drag state for piles
	let draggedCard: CardValue | null = null;
	let dragOverPileId: string | null = null;

	function handleDragStart(card: CardValue) {
		if (!isMyTurn) return;
		draggedCard = card;
	}

	function handleDragOver(event: DragEvent, pileId: string) {
		event.preventDefault();
		dragOverPileId = pileId;
	}

	function handleDragLeave() {
		dragOverPileId = null;
	}

	function handleDrop(event: DragEvent, pileId: string) {
		event.preventDefault();
		if (draggedCard !== null) {
			playCard(draggedCard, pileId);
		}
		draggedCard = null;
		dragOverPileId = null;
	}

	function handleEndTurn() {
		endTurn();
	}

	// Error notification display
	let showError = false;
	$: if ($lastError) {
		showError = true;
		setTimeout(() => {
			showError = false;
		}, 3000);
	}
</script>

<svelte:head>
	<title>Partie en cours - The Game</title>
</svelte:head>

{#if $gameState && $gameState.status === 'PLAYING'}
	<div class="game-container">
		<!-- Error notification -->
		{#if showError && $lastError}
			<div class="error-notification" transition:fly={{ y: -20, duration: 300 }}>
				⚠️ {$lastError}
			</div>
		{/if}

		<!-- Game board -->
		<div class="game-board">
			<!-- Opponents row -->
			<div class="opponents-row">
				{#each opponents.slice(0, 3) as opponent, i}
					<div class="opponent-zone opponent-{i + 1}">
						<OpponentDisplay
							player={opponent}
							isActive={$gameState.players[$gameState.currentPlayerIndex]?.socketId ===
								opponent.socketId}
						/>
					</div>
				{/each}
			</div>

			<!-- Center area: Deck + Piles -->
			<div class="center-row">
				<!-- Deck on the left -->
				<div class="deck-zone">
					<DeckDisplay remaining={$gameState.deckRemaining} />
				</div>

				<!-- 4 piles in center -->
				<div class="piles-grid">
					{#each $gameState.piles as pile}
						<div
							class="pile-zone"
							on:dragover={(e) => handleDragOver(e, pile.id)}
							on:dragleave={handleDragLeave}
							on:drop={(e) => handleDrop(e, pile.id)}
							role="region"
							aria-label="Pile {pile.id}"
						>
							<Pile {pile} isDragOver={dragOverPileId === pile.id} />
						</div>
					{/each}
				</div>

				<!-- Empty space on the right for symmetry -->
				<div class="deck-zone"></div>
			</div>

			<!-- Player hand at bottom -->
			<div class="player-hand-zone">
				<PlayerHand
					cards={myHand}
					{cardsPlayed}
					minCardsToPlay={minCards}
					{isMyTurn}
					onEndTurn={handleEndTurn}
					onDragStart={handleDragStart}
				/>
			</div>
		</div>
	</div>
{:else if $gameState && $gameState.status === 'VICTORY'}
	<div class="min-h-screen flex items-center justify-center p-4">
		<div class="glass-card p-8 text-center animate-fade-in">
			<h1 style="color: var(--success-color); margin-bottom: 1rem;">🎉 VICTOIRE !</h1>
			<p style="font-size: 1.25rem; color: rgba(255, 255, 255, 0.8);">
				Félicitations ! Vous avez gagné !
			</p>
			<button on:click={() => goto('/')} class="btn-primary mt-8">Nouvelle Partie</button>
		</div>
	</div>
{:else if $gameState && $gameState.status === 'DEFEAT'}
	<div class="min-h-screen flex items-center justify-center p-4">
		<div class="glass-card p-8 text-center animate-fade-in">
			<h1 style="color: var(--error-color); margin-bottom: 1rem;">😢 DÉFAITE</h1>
			<p style="font-size: 1.25rem; color: rgba(255, 255, 255, 0.8);">
				Dommage ! Vous avez perdu...
			</p>
			<button on:click={() => goto('/')} class="btn-primary mt-8">Nouvelle Partie</button>
		</div>
	</div>
{/if}

<style>
	.game-container {
		min-height: 100vh;
		padding: 1.5rem;
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.error-notification {
		position: fixed;
		top: 2rem;
		left: 50%;
		transform: translateX(-50%);
		z-index: 1000;
		background: linear-gradient(135deg, var(--dark-red) 0%, var(--crimson) 100%);
		color: var(--text-primary);
		padding: 1rem 2rem;
		border-radius: 8px;
		border: 2px solid var(--crimson);
		box-shadow:
			0 8px 32px rgba(0, 0, 0, 0.8),
			0 0 40px rgba(220, 20, 60, 0.6);
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 1px;
		text-shadow: 0 2px 4px rgba(0, 0, 0, 0.9);
	}

	.game-board {
		width: 100%;
		max-width: 1400px;
		display: grid;
		grid-template-rows: auto 1fr auto;
		gap: 2rem;
		position: relative;
		z-index: 2;
	}

	.opponents-row {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1.5rem;
		justify-items: center;
	}

	.opponent-zone {
		width: 100%;
		max-width: 280px;
	}

	.center-row {
		display: grid;
		grid-template-columns: 200px 1fr 200px;
		gap: 2rem;
		align-items: center;
	}

	.deck-zone {
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.piles-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		grid-template-rows: repeat(2, 1fr);
		gap: 1.5rem;
		justify-items: center;
		align-items: center;
	}

	.pile-zone {
		width: 100%;
		max-width: 250px;
	}

	.player-hand-zone {
		display: flex;
		justify-content: center;
	}

	/* Responsive adjustments */
	@media (max-width: 1200px) {
		.center-row {
			grid-template-columns: 1fr;
			gap: 1.5rem;
		}

		.deck-zone:first-child {
			order: -1;
		}

		.deck-zone:last-child {
			display: none;
		}
	}

	@media (max-width: 768px) {
		.game-board {
			gap: 1rem;
		}

		.opponents-row {
			grid-template-columns: 1fr;
			gap: 0.75rem;
		}

		.piles-grid {
			grid-template-columns: 1fr 1fr;
			gap: 0.75rem;
		}
	}
</style>
