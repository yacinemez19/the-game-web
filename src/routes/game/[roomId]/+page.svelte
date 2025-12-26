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

	// Selection state for click-to-move
	let selectedCard: CardValue | null = null;

	function handleCardClick(card: CardValue) {
		if (!isMyTurn) return;
		if (selectedCard === card) {
			selectedCard = null;
		} else {
			selectedCard = card;
		}
	}

	function handlePileClick(pileId: string) {
		if (selectedCard !== null && isMyTurn) {
			playCard(selectedCard, pileId);
			selectedCard = null;
		}
	}

	// Drag state for piles
	let draggedCard: CardValue | null = null;
	let dragOverPileId: string | null = null;

	function handleDragStart(card: CardValue) {
		if (!isMyTurn) return;
		draggedCard = card;
		selectedCard = null; // Clear click selection when dragging starts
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
	<div class="game-screen">
		<!-- Portrait Warning -->
		<div id="portrait-warning">
			<span class="icon">📱↔️</span>
			<span class="title">Tournez votre ecran</span>
			<span class="message">Ce jeu nécessite le mode paysage</span>
		</div>

		<!-- Error notification -->
		{#if showError && $lastError}
			<div class="error-notification" transition:fly={{ y: -20, duration: 300 }}>
				⚠️ {$lastError}
			</div>
		{/if}

		<!-- Title & Branding (Top Right) -->
		<div class="branding">
			<h1 class="title">The Game</h1>
			<p class="subtitle">...n'est pas votre ami</p>
		</div>

		<!-- Deck (Bottom Right) -->
		<div class="deck-zone">
			<DeckDisplay remaining={$gameState.deckRemaining} />
		</div>

		<!-- Piles (Left Side) -->
		<div class="piles-zone">
			{#each $gameState.piles as pile, index}
				<div
					class="pile-wrapper"
					on:dragover={(e) => handleDragOver(e, pile.id)}
					on:dragleave={handleDragLeave}
					on:drop={(e) => handleDrop(e, pile.id)}
					role="region"
					aria-label="Pile {pile.id}"
				>
					<Pile
						{pile}
						isDragOver={dragOverPileId === pile.id}
						isSelectable={selectedCard !== null}
						onClick={() => handlePileClick(pile.id)}
					/>
				</div>
			{/each}
		</div>

		<!-- Opponents (Top Area) -->
		<div class="opponents-zone">
			{#each opponents.slice(0, 3) as opponent, i}
				<div class="opponent-wrapper opponent-{i + 1}">
					<OpponentDisplay
						player={opponent}
						isActive={$gameState.players[$gameState.currentPlayerIndex]?.socketId ===
							opponent.socketId}
					/>
				</div>
			{/each}
		</div>

		<!-- Player Hand (Bottom Center) -->
		<PlayerHand
			cards={myHand}
			{cardsPlayed}
			minCardsToPlay={minCards}
			{isMyTurn}
			onEndTurn={handleEndTurn}
			onDragStart={handleDragStart}
			{selectedCard}
			onCardClick={handleCardClick}
		/>
	</div>
{:else if $gameState && $gameState.status === 'VICTORY'}
	<div class="end-screen">
		<div class="end-card victory">
			<h1>🎉 VICTOIRE !</h1>
			<p>Félicitations ! Vous avez gagné !</p>
			<button on:click={() => goto('/')} class="btn-primary">Nouvelle Partie</button>
		</div>
	</div>
{:else if $gameState && $gameState.status === 'DEFEAT'}
	<div class="end-screen">
		<div class="end-card defeat">
			<h1>💀 DÉFAITE</h1>
			<p>Dommage ! Vous avez perdu...</p>
			<button on:click={() => goto('/')} class="btn-primary">Nouvelle Partie</button>
		</div>
	</div>
{/if}

<style>
	.game-screen {
		width: 100vw;
		height: 100vh;
		position: relative;
		overflow: hidden;
	}

	/* Error notification */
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
	}

	/* Branding - Top Right */
	.branding {
		position: absolute;
		top: 5vh;
		right: 5vw;
		text-align: right;
		z-index: 30;
	}

	.branding .title {
		font-family: var(--font-horror, 'Nosifer', cursive);
		font-size: 6vh;
		color: var(--color-blood, #8a0b0b);
		text-shadow: 2px 2px 10px black;
		transform: rotate(-2deg);
		margin: 0;
		line-height: 1;
	}

	.branding .subtitle {
		font-family: var(--font-typewriter, 'Special Elite', monospace);
		font-size: 2vh;
		color: var(--color-bone, #e5e5e5);
		opacity: 0.8;
		margin-top: 0.5rem;
	}

	/* Deck Zone - Bottom Right */
	.deck-zone {
		position: absolute;
		bottom: 5vh;
		right: 5vw;
		z-index: 20;
	}

	/* Piles Zone - Left Side */
	.piles-zone {
		position: absolute;
		left: 5vw;
		top: 50%;
		transform: translateY(-50%);
		display: flex;
		flex-direction: column;
		gap: 3vh;
		z-index: 20;
	}

	.pile-wrapper {
		transition: transform 0.2s ease;
	}

	/* Opponents Zone - Top */
	.opponents-zone {
		position: absolute;
		top: 2vh;
		left: 2vw;
		display: flex;
		gap: 2vw;
		z-index: 40;
	}

	.opponent-wrapper {
		transition: transform 0.3s ease;
	}

	/* End screens */
	.end-screen {
		width: 100vw;
		height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2rem;
	}

	.end-card {
		text-align: center;
		padding: 3rem 4rem;
		background: linear-gradient(135deg, rgba(26, 26, 26, 0.95) 0%, rgba(42, 42, 42, 0.9) 100%);
		backdrop-filter: blur(10px);
		border: 3px solid rgba(139, 0, 0, 0.4);
		border-radius: 12px;
		box-shadow: 0 8px 40px rgba(0, 0, 0, 0.8);
	}

	.end-card h1 {
		font-family: var(--font-horror, 'Nosifer', cursive);
		font-size: 3rem;
		margin-bottom: 1rem;
	}

	.end-card.victory h1 {
		color: var(--color-blood);
		text-shadow: 0 0 20px rgba(139, 0, 0, 0.5);
	}

	.end-card.defeat h1 {
		color: var(--crimson);
		text-shadow: 0 0 20px rgba(220, 20, 60, 0.5);
	}

	.end-card p {
		font-family: var(--font-typewriter, 'Special Elite', monospace);
		font-size: 1.25rem;
		color: var(--color-bone);
		margin-bottom: 2rem;
	}

	.btn-primary {
		padding: 14px 28px;
		font-size: 16px;
		font-weight: 700;
		border: 2px solid var(--blood-red);
		border-radius: 4px;
		background: linear-gradient(135deg, var(--dark-red) 0%, var(--blood-red) 100%);
		color: var(--text-primary);
		cursor: pointer;
		transition: all 0.3s ease;
		box-shadow: 0 4px 15px 0 var(--blood-glow);
		text-transform: uppercase;
		letter-spacing: 1px;
	}

	.btn-primary:hover {
		transform: translateY(-2px);
		box-shadow:
			0 6px 25px 0 var(--blood-glow),
			0 0 30px var(--red-glow);
		border-color: var(--crimson);
	}

	/* Portrait warning included in global styles, but also add here as fallback */
	#portrait-warning {
		display: none;
	}

	@media (orientation: portrait) {
		#portrait-warning {
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			position: fixed;
			top: 0;
			left: 0;
			width: 100%;
			height: 100%;
			background: var(--color-black-void, #0a0a0a);
			z-index: 9999;
			gap: 1.5rem;
		}

		#portrait-warning .icon {
			font-size: 4rem;
		}

		#portrait-warning .title {
			font-family: var(--font-horror, 'Nosifer', cursive);
			font-size: 1.5rem;
			color: var(--color-blood, #8a0b0b);
		}

		#portrait-warning .message {
			font-family: var(--font-typewriter, 'Special Elite', monospace);
			font-size: 1rem;
			color: var(--color-bone, #e5e5e5);
		}
	}
</style>
