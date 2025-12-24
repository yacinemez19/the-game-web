<script lang="ts">
	import type { CardValue } from '$lib/types';

	export let value: CardValue | null = null; // null = face down
	export let isDraggable: boolean = false;
	export let isSmall: boolean = false; // For opponent cards
	export let onClick: (() => void) | undefined = undefined;

	$: faceDown = value === null;
</script>

<div
	class="card {isSmall ? 'card-small' : ''} {isDraggable ? 'card-draggable' : ''}"
	class:face-down={faceDown}
	data-card-value={value}
	on:click={onClick}
	on:keydown={(e) => e.key === 'Enter' && onClick?.()}
	role={onClick ? 'button' : undefined}
	tabindex={onClick ? 0 : undefined}
>
	{#if !faceDown && value !== null}
		<span class="card-number">{value}</span>
	{/if}
</div>

<style>
	.card {
		position: relative;
		width: 120px;
		height: 170px;
		border-radius: 8px;
		background-size: cover;
		background-position: center;
		background-repeat: no-repeat;
		box-shadow:
			0 4px 10px rgba(0, 0, 0, 0.8),
			0 0 20px rgba(139, 0, 0, 0.3),
			inset 0 1px 0 rgba(255, 255, 255, 0.1);
		transition: all 0.3s ease;
		cursor: default;
		border: 2px solid rgba(139, 0, 0, 0.4);
		overflow: hidden;
	}

	.card:not(.face-down) {
		background-image: url('$lib/assets/background-cards/front.png');
	}

	.card.face-down {
		background-image: url('$lib/assets/background-cards/back.png');
	}

	.card-small {
		width: 80px;
		height: 114px;
	}

	.card-draggable {
		cursor: grab;
	}

	.card-draggable:active {
		cursor: grabbing;
	}

	.card-draggable:hover {
		transform: translateY(-8px) scale(1.05);
		box-shadow:
			0 8px 20px rgba(0, 0, 0, 0.9),
			0 0 30px rgba(220, 20, 60, 0.5),
			inset 0 1px 0 rgba(255, 255, 255, 0.2);
		border-color: var(--crimson);
	}

	/* Card number overlay */
	.card-number {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		font-size: 3rem;
		font-weight: 900;
		color: var(--text-blood);
		text-shadow:
			0 0 10px rgba(139, 0, 0, 0.8),
			0 0 20px rgba(220, 20, 60, 0.6),
			0 2px 4px rgba(0, 0, 0, 0.9),
			2px 2px 0 rgba(0, 0, 0, 0.5);
		pointer-events: none;
		z-index: 2;
		letter-spacing: -2px;
	}

	.card-small .card-number {
		font-size: 2rem;
	}

	/* Grunge overlay for cards */
	.card::before {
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
		border-radius: 8px;
		pointer-events: none;
		z-index: 1;
	}

	/* Animation for card entrance */
	@keyframes card-slide-in {
		from {
			opacity: 0;
			transform: translateY(20px) scale(0.8);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	.card {
		animation: card-slide-in 0.4s ease-out;
	}
</style>
