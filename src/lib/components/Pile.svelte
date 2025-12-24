<script lang="ts">
	import type { Pile } from '$lib/types';
	import Card from './Card.svelte';

	export let pile: Pile;
	export let onCardDrop: ((cardValue: number, pileId: string) => void) | undefined = undefined;
	export let isDragOver: boolean = false;

	$: isAscending = pile.type === 'ASCENDING';
	$: displayValue = pile.topCard || (isAscending ? 1 : 100);
</script>

<div
	class="pile"
	class:drag-over={isDragOver}
	class:ascending={isAscending}
	class:descending={!isAscending}
	data-pile-id={pile.id}
>
	<div class="pile-header">
		<span class="pile-icon">{isAscending ? '↑' : '↓'}</span>
		<span class="pile-type">{isAscending ? 'Montante' : 'Descendante'}</span>
	</div>

	<div class="pile-card-container">
		<Card value={displayValue} />
	</div>

	<div class="pile-label">
		<span>{pile.id.toUpperCase()}</span>
	</div>
</div>

<style>
	.pile {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		padding: 1.5rem;
		background: linear-gradient(135deg, rgba(26, 26, 26, 0.95) 0%, rgba(42, 42, 42, 0.9) 100%);
		backdrop-filter: blur(10px);
		border: 3px solid rgba(139, 0, 0, 0.3);
		border-radius: 12px;
		box-shadow:
			0 8px 32px 0 rgba(0, 0, 0, 0.8),
			inset 0 1px 0 rgba(139, 0, 0, 0.2);
		transition: all 0.3s ease;
		position: relative;
		min-width: 180px;
	}

	.pile::before {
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

	.pile.ascending {
		border-color: rgba(139, 0, 0, 0.4);
	}

	.pile.descending {
		border-color: rgba(102, 0, 0, 0.4);
	}

	.pile.drag-over {
		border-color: var(--crimson);
		box-shadow:
			0 8px 32px 0 rgba(0, 0, 0, 0.9),
			0 0 40px rgba(220, 20, 60, 0.6),
			inset 0 1px 0 rgba(220, 20, 60, 0.3);
		transform: scale(1.05);
		background: linear-gradient(135deg, rgba(42, 42, 42, 0.95) 0%, rgba(58, 58, 58, 0.9) 100%);
	}

	.pile-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 1px;
		font-size: 0.875rem;
		color: var(--text-primary);
		text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
	}

	.pile-icon {
		font-size: 1.5rem;
		color: var(--text-blood);
		text-shadow:
			0 0 10px rgba(139, 0, 0, 0.8),
			0 0 20px rgba(220, 20, 60, 0.6);
		animation: pulse-glow 2s ease-in-out infinite;
	}

	.ascending .pile-icon {
		animation: bounce-up 2s ease-in-out infinite;
	}

	.descending .pile-icon {
		animation: bounce-down 2s ease-in-out infinite;
	}

	.pile-type {
		color: rgba(224, 224, 224, 0.7);
	}

	.pile-card-container {
		position: relative;
	}

	.pile-label {
		font-size: 0.75rem;
		font-weight: 700;
		color: rgba(224, 224, 224, 0.5);
		text-transform: uppercase;
		letter-spacing: 1px;
	}

	@keyframes pulse-glow {
		0%,
		100% {
			text-shadow:
				0 0 10px rgba(139, 0, 0, 0.8),
				0 0 20px rgba(220, 20, 60, 0.6);
		}
		50% {
			text-shadow:
				0 0 15px rgba(139, 0, 0, 1),
				0 0 30px rgba(220, 20, 60, 0.8),
				0 0 40px rgba(220, 20, 60, 0.4);
		}
	}

	@keyframes bounce-up {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(-4px);
		}
	}

	@keyframes bounce-down {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(4px);
		}
	}
</style>
