<script lang="ts">
	import type { CardValue } from '$lib/types';
	import Card from './Card.svelte';

	export let cards: CardValue[];
	export let cardsPlayed: number;
	export let minCardsToPlay: number;
	export let isMyTurn: boolean;
	export let onEndTurn: () => void;
	export let onDragStart: ((card: CardValue) => void) | undefined = undefined;

	$: canEndTurn = isMyTurn && cardsPlayed >= minCardsToPlay;

	function handleCardDragStart(card: CardValue, event: DragEvent) {
		if (!isMyTurn || !event.dataTransfer) return;
		event.dataTransfer.effectAllowed = 'move';
		event.dataTransfer.setData('cardValue', card.toString());
		onDragStart?.(card);
	}
</script>

<div class="player-hand-container">
	<div class="hand-header">
		<div class="hand-info">
			<span class="hand-title">Votre main</span>
			<span class="hand-count">{cards.length} cartes</span>
		</div>
		<div class="turn-status">
			{#if isMyTurn}
				<span class="turn-indicator active">
					<span class="pulse-dot"></span>
					Votre tour
				</span>
				<span class="cards-played">
					{cardsPlayed}/{minCardsToPlay} jouées
				</span>
			{:else}
				<span class="turn-indicator waiting">En attente...</span>
			{/if}
		</div>
	</div>

	<div class="player-hand">
		{#each cards as card, index (card + '-' + index)}
			<div
				class="hand-card"
				draggable={isMyTurn}
				on:dragstart={(e) => handleCardDragStart(card, e)}
				role="button"
				tabindex="0"
			>
				<Card value={card} isDraggable={isMyTurn} />
			</div>
		{/each}
	</div>

	{#if isMyTurn}
		<button class="btn-end-turn" disabled={!canEndTurn} on:click={onEndTurn}>
			{#if canEndTurn}
				Terminer le tour
			{:else}
				Jouez au moins {minCardsToPlay} cartes
			{/if}
		</button>
	{/if}
</div>

<style>
	.player-hand-container {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1.5rem;
		background: linear-gradient(135deg, rgba(26, 26, 26, 0.95) 0%, rgba(42, 42, 42, 0.9) 100%);
		backdrop-filter: blur(10px);
		border: 3px solid rgba(139, 0, 0, 0.3);
		border-radius: 12px;
		box-shadow:
			0 8px 32px 0 rgba(0, 0, 0, 0.8),
			inset 0 1px 0 rgba(139, 0, 0, 0.2);
		position: relative;
		max-width: 100%;
	}

	.player-hand-container::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: repeating-linear-gradient(
			0deg,
			transparent,
			transparent 2px,
			rgba(139, 0, 0, 0.03) 2px,
			rgba(139, 0, 0, 0.03) 4px
		);
		border-radius: 12px;
		pointer-events: none;
	}

	.hand-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		flex-wrap: wrap;
		gap: 1rem;
		position: relative;
		z-index: 2;
	}

	.hand-info {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.hand-title {
		font-size: 1.25rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 1px;
		color: var(--text-primary);
		text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
	}

	.hand-count {
		font-size: 0.875rem;
		color: rgba(224, 224, 224, 0.6);
		font-weight: 600;
	}

	.turn-status {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		align-items: flex-end;
	}

	.turn-indicator {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 1rem;
		border-radius: 6px;
		font-size: 0.875rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 1px;
	}

	.turn-indicator.active {
		background: rgba(220, 20, 60, 0.2);
		border: 2px solid var(--crimson);
		color: var(--text-blood);
		text-shadow:
			0 0 5px rgba(139, 0, 0, 0.8),
			0 2px 4px rgba(0, 0, 0, 0.8);
		animation: active-glow 2s ease-in-out infinite;
	}

	.turn-indicator.waiting {
		background: rgba(58, 58, 58, 0.5);
		border: 2px solid rgba(139, 0, 0, 0.3);
		color: rgba(224, 224, 224, 0.5);
	}

	.pulse-dot {
		width: 8px;
		height: 8px;
		background: var(--crimson);
		border-radius: 50%;
		box-shadow:
			0 0 10px rgba(220, 20, 60, 0.8),
			0 0 20px rgba(220, 20, 60, 0.6);
		animation: pulse-beat 1s ease-in-out infinite;
	}

	.cards-played {
		font-size: 0.75rem;
		color: rgba(224, 224, 224, 0.6);
		font-weight: 600;
	}

	.player-hand {
		display: flex;
		gap: 1rem;
		justify-content: center;
		align-items: center;
		flex-wrap: wrap;
		min-height: 180px;
		padding: 1rem;
		position: relative;
		z-index: 2;
	}

	.hand-card {
		transition: all 0.3s ease;
		cursor: grab;
	}

	.hand-card:active {
		cursor: grabbing;
	}

	.hand-card[draggable='false'] {
		cursor: default;
	}

	.btn-end-turn {
		padding: 14px 28px;
		font-size: 16px;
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
		letter-spacing: 1px;
		text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
		position: relative;
		z-index: 2;
		align-self: center;
	}

	.btn-end-turn:hover:not(:disabled) {
		transform: translateY(-2px);
		box-shadow:
			0 6px 25px 0 var(--blood-glow),
			0 0 30px var(--red-glow),
			inset 0 1px 0 rgba(255, 255, 255, 0.2);
		border-color: var(--crimson);
		background: linear-gradient(135deg, var(--blood-red) 0%, var(--crimson) 100%);
	}

	.btn-end-turn:active:not(:disabled) {
		transform: translateY(0);
	}

	.btn-end-turn:disabled {
		opacity: 0.4;
		cursor: not-allowed;
		transform: none;
		box-shadow: none;
		background: rgba(26, 26, 26, 0.8);
		border-color: rgba(139, 0, 0, 0.5);
	}

	@keyframes active-glow {
		0%,
		100% {
			box-shadow: 0 0 10px rgba(220, 20, 60, 0.3);
		}
		50% {
			box-shadow: 0 0 20px rgba(220, 20, 60, 0.5);
		}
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
