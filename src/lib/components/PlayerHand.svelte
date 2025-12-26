<script lang="ts">
	import type { CardValue } from '$lib/types';
	import Card from './Card.svelte';

	export let cards: CardValue[];
	export let cardsPlayed: number;
	export let minCardsToPlay: number;
	export let isMyTurn: boolean;
	export let onEndTurn: () => void;
	export let onDragStart: ((card: CardValue) => void) | undefined = undefined;
	export let selectedCard: CardValue | null = null;
	export let onCardClick: ((card: CardValue) => void) | undefined = undefined;

	$: canEndTurn = isMyTurn && cardsPlayed >= minCardsToPlay;

	function handleCardDragStart(card: CardValue, event: DragEvent) {
		if (!isMyTurn || !event.dataTransfer) return;
		event.dataTransfer.effectAllowed = 'move';
		event.dataTransfer.setData('cardValue', card.toString());
		onDragStart?.(card);
	}

	function handleCardClick(card: CardValue) {
		if (!isMyTurn) return;
		onCardClick?.(card);
	}
</script>

<!-- Turn info bar -->
<div class="turn-bar">
	<div class="turn-status">
		{#if isMyTurn}
			<span class="turn-indicator active">
				<span class="pulse-dot"></span>
				Tour
			</span>
			<span class="cards-played">
				{cardsPlayed}/{minCardsToPlay}
			</span>
		{:else}
			<span class="turn-indicator waiting">Attente</span>
		{/if}
	</div>

	{#if isMyTurn}
		<button class="btn-end-turn" disabled={!canEndTurn} on:click={onEndTurn}>
			{#if canEndTurn}
				Terminer
			{:else}
				Jouez au moins {minCardsToPlay} cartes
			{/if}
		</button>
	{/if}
</div>

<div class="player-hand-container">
	<!-- Fan of cards with CSS-calculated positioning -->
	<ul class="hand-fan">
		{#each cards as card, index (card + '-' + index)}
			<li
				class="hand-card-slot"
				class:selected={selectedCard === card}
				style="--index: {index}"
				draggable={isMyTurn}
				on:dragstart={(e) => handleCardDragStart(card, e)}
				on:click={() => handleCardClick(card)}
				on:keydown={(e) => e.key === 'Enter' && handleCardClick(card)}
				role="button"
				tabindex="0"
			>
				<Card value={card} isDraggable={isMyTurn} />
			</li>
		{/each}
	</ul>
</div>

<style>
	@keyframes hover-float {
		to {
			translate: 0px 8px;
		}
	}

	.player-hand-container {
		position: fixed;
		bottom: 0;
		left: 50%;
		transform: translateX(-50%);
		width: 100vw;
		height: 35vh;
		z-index: 50;
		pointer-events: none;
	}

	.turn-bar {
		position: fixed;
		top: 1rem;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.4rem 0.8rem;
		background: linear-gradient(135deg, rgba(20, 20, 20, 0.95) 0%, rgba(35, 35, 35, 0.9) 100%);
		backdrop-filter: blur(8px);
		border: 1px solid rgba(139, 0, 0, 0.5);
		border-radius: 6px;
		box-shadow: 0 4px 15px rgba(0, 0, 0, 0.9);
		pointer-events: auto;
		z-index: 100;
	}

	.turn-status {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.turn-indicator {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.4rem 0.75rem;
		border-radius: 6px;
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}

	.turn-indicator.active {
		background: rgba(220, 20, 60, 0.2);
		border: 2px solid var(--crimson);
		color: var(--text-blood);
		text-shadow:
			0 0 5px rgba(139, 0, 0, 0.8),
			0 2px 4px rgba(0, 0, 0, 0.8);
	}

	.turn-indicator.waiting {
		background: rgba(58, 58, 58, 0.5);
		border: 2px solid rgba(139, 0, 0, 0.3);
		color: rgba(224, 224, 224, 0.5);
	}

	.pulse-dot {
		width: 6px;
		height: 6px;
		background: var(--crimson);
		border-radius: 50%;
		box-shadow:
			0 0 10px rgba(220, 20, 60, 0.8),
			0 0 20px rgba(220, 20, 60, 0.6);
		animation: pulse-beat 1s ease-in-out infinite;
	}

	.cards-played {
		font-size: 0.7rem;
		color: rgba(224, 224, 224, 0.6);
		font-weight: 600;
	}

	/* Optimized fan layout with CSS variables */
	.hand-fan {
		--cards: 8;
		--curvature: 75deg;
		list-style: none;
		margin: 0;
		padding: 0;
		position: absolute;
		bottom: 0;
		width: 100%;
		display: flex;
		justify-content: center;
		transform: translateY(12vmin);
		transform-style: preserve-3d;
		pointer-events: auto;
	}

	/* Dynamic card count detection */
	.hand-fan:has(li:nth-child(1):last-child) {
		--cards: 1;
	}
	.hand-fan:has(li:nth-child(2):last-child) {
		--cards: 2;
	}
	.hand-fan:has(li:nth-child(3):last-child) {
		--cards: 3;
	}
	.hand-fan:has(li:nth-child(4):last-child) {
		--cards: 4;
	}
	.hand-fan:has(li:nth-child(5):last-child) {
		--cards: 5;
	}
	.hand-fan:has(li:nth-child(6):last-child) {
		--cards: 6;
	}
	.hand-fan:has(li:nth-child(7):last-child) {
		--cards: 7;
	}
	.hand-fan:has(li:nth-child(8):last-child) {
		--cards: 8;
	}

	.hand-card-slot {
		--curve: calc(var(--curvature) * ((var(--index) - (var(--cards) - 1) / 2) / var(--cards)));
		position: absolute;
		flex: 0 0 auto;
		width: 9vw;
		max-width: 12vh;
		aspect-ratio: 2/3;
		transform-origin: 50% 100%;
		transform: rotate(var(--curve)) translateY(-200%);
		transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
		cursor: pointer;
		transform-style: preserve-3d;
	}

	/* Card visual styling within slot */
	.hand-card-slot :global(.card) {
		width: 100%;
		height: 100%;
		transition:
			all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94),
			translate 0s;
		box-shadow:
			0px 4px 10px rgba(139, 0, 0, 0),
			2px 2px 5px rgba(0, 0, 0, 0.8);
	}

	/* Hover: Pop card up, counter-rotate, scale up, and add glow */
	.hand-card-slot:hover {
		animation: hover-float 1s ease-in-out infinite alternate forwards;
		z-index: 100;
	}

	.hand-card-slot:hover :global(.card) {
		transform: translateY(-50%) rotate(calc(var(--curve) * -1)) scale(1.25);
		box-shadow:
			0px 8px 25px rgba(220, 20, 60, 0.6),
			0px 4px 15px rgba(139, 0, 0, 0.8),
			0 0 40px rgba(220, 20, 60, 0.4);
		translate: 0px 0px 2px;
	}

	.hand-card-slot:hover :global(.card-front),
	.hand-card-slot:hover :global(.card-back) {
		border-color: rgba(220, 20, 60, 0.8);
	}

	/* Active drag state */
	.hand-card-slot:active :global(.card) {
		transform: translateY(-60%) rotate(0deg) scale(1.3);
		box-shadow:
			0px 12px 35px rgba(220, 20, 60, 0.8),
			0 0 60px rgba(220, 20, 60, 0.6);
		cursor: grabbing;
	}

	/* Selected state styling */
	.hand-card-slot.selected {
		z-index: 90;
	}

	.hand-card-slot.selected :global(.card) {
		transform: translateY(-40%) rotate(calc(var(--curve) * -0.5)) scale(1.15);
		box-shadow:
			0px 0px 20px rgba(220, 20, 60, 0.8),
			0px 0px 40px rgba(220, 20, 60, 0.4);
		border: 2px solid var(--crimson);
	}

	.btn-end-turn {
		padding: 8px 16px;
		font-size: 12px;
		font-weight: 700;
		border: 2px solid var(--blood-red);
		border-radius: 6px;
		background: linear-gradient(135deg, var(--dark-red) 0%, var(--blood-red) 100%);
		color: var(--text-primary);
		cursor: pointer;
		transition: all 0.3s ease;
		box-shadow:
			0 4px 15px 0 var(--blood-glow),
			inset 0 1px 0 rgba(255, 255, 255, 0.1);
		text-transform: uppercase;
		letter-spacing: 0.5px;
		text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
	}

	.btn-end-turn:hover:not(:disabled) {
		transform: translateY(-2px);
		box-shadow:
			0 6px 25px 0 var(--blood-glow),
			0 0 30px var(--red-glow);
		border-color: var(--crimson);
		background: linear-gradient(135deg, var(--blood-red) 0%, var(--crimson) 100%);
	}

	.btn-end-turn:disabled {
		opacity: 0.4;
		cursor: not-allowed;
		background: rgba(26, 26, 26, 0.8);
		border-color: rgba(139, 0, 0, 0.5);
	}

	@keyframes pulse-beat {
		0%,
		100% {
			transform: scale(1);
			opacity: 1;
		}
		50% {
			transform: scale(1.2);
			opacity: 0.8;
		}
	}
</style>
