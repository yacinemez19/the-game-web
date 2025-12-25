<script lang="ts">
	import type { CardValue } from '$lib/types';

	export let value: CardValue | null = null; // null = face down
	export let isDraggable: boolean = false;
	export let isSmall: boolean = false; // For opponent cards
	export let onClick: (() => void) | undefined = undefined;

	// Fan effect props
	export let rotation: number = 0; // degrees
	export let yOffset: number = 0; // pixels
	export let inFan: boolean = false; // whether card is in fan layout

	$: faceDown = value === null;
	$: cardStyle = inFan ? `--rotation: ${rotation}deg; --y-offset: ${yOffset}px;` : '';
</script>

<div
	class="card {isSmall ? 'card-small' : ''} {isDraggable ? 'card-draggable' : ''} {inFan
		? 'card-in-fan'
		: ''}"
	class:face-down={faceDown}
	style={cardStyle}
	data-card-value={value}
	on:click={onClick}
	on:keydown={(e) => e.key === 'Enter' && onClick?.()}
	role={onClick ? 'button' : undefined}
	tabindex={onClick ? 0 : undefined}
>
	<div class="card-inner">
		{#if !faceDown && value !== null}
			<div class="card-front">
				<span class="corner-tl">{value}</span>
				<span class="center-val">{value}</span>
				<span class="corner-br">{value}</span>
			</div>
		{:else}
			<div class="card-back"></div>
		{/if}
	</div>
</div>

<style>
	.card {
		width: var(--card-width, 120px);
		height: var(--card-height, 170px);
		position: relative;
		transition: transform 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
		cursor: default;
	}

	/* Fan layout positioning */
	.card.card-in-fan {
		position: absolute;
		transform: rotate(var(--rotation, 0deg)) translateY(var(--y-offset, 0px));
		transform-origin: bottom center;
		cursor: grab;
	}

	.card.card-in-fan:hover {
		/* Pop effect on hover */
		transform: rotate(0deg) translateY(-80px) scale(1.1) !important;
		z-index: 1000;
		box-shadow: 0 0 20px rgba(255, 0, 0, 0.5);
	}

	.card-inner {
		width: 100%;
		height: 100%;
		position: relative;
	}

	.card-front,
	.card-back {
		width: 100%;
		height: 100%;
		border-radius: 12px;
		background-size: cover;
		background-position: center;
		background-repeat: no-repeat;
		box-shadow:
			2px 2px 5px rgba(0, 0, 0, 0.8),
			0 0 15px rgba(139, 0, 0, 0.2);
		border: 2px solid rgba(139, 0, 0, 0.4);
		position: relative;
	}

	.card-front {
		background-image: url('/assets/card-front-bg.png');
	}

	.card-back {
		background-image: url('/assets/card-back.png');
	}

	.card-small {
		width: calc(var(--card-width, 120px) * 0.6);
		height: calc(var(--card-height, 170px) * 0.6);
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
			0 0 30px rgba(220, 20, 60, 0.5);
		border-color: var(--crimson);
	}

	/* Card number positions */
	.corner-tl,
	.center-val,
	.corner-br {
		position: absolute;
		font-family: var(--font-ui, 'Oswald', sans-serif);
		font-weight: 700;
		color: white;
		text-shadow:
			0 0 10px rgba(139, 0, 0, 0.8),
			0 0 20px rgba(220, 20, 60, 0.6),
			2px 2px 4px rgba(0, 0, 0, 0.9);
		pointer-events: none;
	}

	.corner-tl {
		top: 8px;
		left: 10px;
		font-size: 1.2em;
	}

	.center-val {
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		font-size: 2.5em;
	}

	.corner-br {
		bottom: 8px;
		right: 10px;
		font-size: 1.2em;
		transform: rotate(180deg);
	}

	.card-small .corner-tl,
	.card-small .corner-br {
		font-size: 0.9em;
	}

	.card-small .center-val {
		font-size: 1.8em;
	}

	/* Grunge overlay for cards */
	.card-front::before,
	.card-back::before {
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

	.card:not(.card-in-fan) {
		animation: card-slide-in 0.4s ease-out;
	}
</style>
