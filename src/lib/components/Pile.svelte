<script lang="ts">
	import type { Pile } from '$lib/types';
	import Card from './Card.svelte';

	export let pile: Pile;
	export let onCardDrop: ((cardValue: number, pileId: string) => void) | undefined = undefined;
	export let isDragOver: boolean = false;
	export let isSelectable: boolean = false;
	export let onClick: (() => void) | undefined = undefined;

	$: isAscending = pile.type === 'ASCENDING';
	$: displayValue = pile.topCard;
</script>

<div
	class="pile"
	class:drag-over={isDragOver}
	class:ascending={isAscending}
	class:descending={!isAscending}
	class:selectable={isSelectable}
	data-pile-id={pile.id}
	on:click={() => isSelectable && onClick?.()}
	on:keydown={(e) => isSelectable && e.key === 'Enter' && onClick?.()}
	role="button"
	tabindex={isSelectable ? 0 : -1}
>
	<div class="pile-content">
		<!-- Base image -->
		<div class="pile-base" class:ascending={isAscending} class:descending={!isAscending}></div>

		<!-- Card container (beside the base) -->
		<div class="pile-card-container">
			{#if displayValue !== null}
				<Card value={displayValue} />
			{:else}
				<div class="pile-placeholder">
					<span class="placeholder-text">{isAscending ? '+' : '-'}</span>
				</div>
			{/if}
		</div>
	</div>
</div>

<style>
	.pile {
		position: relative;
		display: inline-flex;
		align-items: center;
		transition: all 0.3s ease;
	}

	.pile.selectable {
		cursor: pointer;
	}

	.pile.selectable:hover .pile-card-container {
		transform: scale(1.04);
		filter: brightness(1.2);
	}

	.pile-content {
		display: flex;
		align-items: center;
		gap: 32px;
	}

	.pile-base {
		position: relative;
		width: var(--card-width, 120px);
		height: var(--card-height, 170px);
		background-size: cover;
		background-position: center;
		background-repeat: no-repeat;
		border-radius: 12px;
		box-shadow: 0 4px 15px rgba(0, 0, 0, 0.6);
		flex-shrink: 0;
	}

	.pile-base.ascending {
		background-image: url('/assets/base-up.png');
	}

	.pile-base.descending {
		background-image: url('/assets/base-down.png');
	}

	/* Grunge overlay for piles */
	.pile-base::before {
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
			rgba(0, 0, 0, 0.05) 2px,
			rgba(0, 0, 0, 0.05) 4px
		);
		border-radius: 12px;
		pointer-events: none;
		z-index: 1;
	}

	.pile-arrow {
		font-size: 1.5rem;
		color: var(--text-blood, #ff4444);
		text-shadow:
			0 0 10px rgba(139, 0, 0, 0.8),
			0 0 20px rgba(220, 20, 60, 0.6);
		animation: bounce 2s ease-in-out infinite;
	}

	.ascending .pile-arrow {
		animation-name: bounce-up;
	}

	.descending .pile-arrow {
		animation-name: bounce-down;
	}

	.pile-card-container {
		position: relative;
		width: var(--card-width, 120px);
		height: var(--card-height, 170px);
		transition: all 0.3s ease;
	}

	.pile.drag-over .pile-card-container {
		transform: scale(1.08);
	}

	.pile.drag-over .pile-card-container :global(.card) {
		box-shadow: 0 0 40px rgba(220, 20, 60, 0.8);
	}

	.pile-placeholder {
		width: 100%;
		height: 100%;
		border: 3px dashed rgba(139, 0, 0, 0.4);
		border-radius: 12px;
		background: rgba(26, 26, 26, 0.6);
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.3s ease;
	}

	.placeholder-text {
		font-size: 2.5rem;
		font-weight: 500;
		color: rgba(220, 20, 60, 0.6);
		font-family: var(--font-typewriter);
		text-transform: uppercase;
	}

	.pile.drag-over .pile-placeholder {
		border-color: rgba(220, 20, 60, 0.8);
		background: rgba(220, 20, 60, 0.1);
		box-shadow: 0 0 30px rgba(220, 20, 60, 0.4);
	}

	.pile.drag-over .placeholder-text {
		color: var(--text-blood);
	}

	@keyframes bounce-up {
		0%,
		100% {
			transform: translateX(-50%) translateY(0);
		}
		50% {
			transform: translateX(-50%) translateY(-6px);
		}
	}

	@keyframes bounce-down {
		0%,
		100% {
			transform: translateX(-50%) translateY(0);
		}
		50% {
			transform: translateX(-50%) translateY(6px);
		}
	}
</style>
