<script lang="ts">
	import type { Player } from '$lib/types';
	import Card from './Card.svelte';

	export let player: Player;
	export let isActive: boolean = false;
</script>

<div class="opponent-display" class:active={isActive}>
	<div class="opponent-header">
		<span class="opponent-name">{player.username}</span>
		<span class="opponent-card-count">{player.handCount} cartes</span>
	</div>

	<div class="opponent-cards">
		{#each Array(Math.min(player.handCount, 8)) as _, i (i)}
			<div class="opponent-card" style="--card-index: {i}">
				<Card value={null} isSmall={true} />
			</div>
		{/each}
		{#if player.handCount > 8}
			<div class="opponent-card-overflow">+{player.handCount - 8}</div>
		{/if}
	</div>

	{#if isActive}
		<div class="active-indicator">
			<span class="active-pulse"></span>
			<span class="active-text">Son tour</span>
		</div>
	{/if}
</div>

<style>
	.opponent-display {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1rem;
		background: linear-gradient(135deg, rgba(26, 26, 26, 0.9) 0%, rgba(42, 42, 42, 0.85) 100%);
		backdrop-filter: blur(8px);
		border: 2px solid rgba(139, 0, 0, 0.25);
		border-radius: 8px;
		box-shadow:
			0 4px 16px 0 rgba(0, 0, 0, 0.7),
			inset 0 1px 0 rgba(139, 0, 0, 0.15);
		transition: all 0.3s ease;
		position: relative;
		min-width: 200px;
	}

	.opponent-display.active {
		border-color: var(--crimson);
		box-shadow:
			0 4px 16px 0 rgba(0, 0, 0, 0.8),
			0 0 30px rgba(220, 20, 60, 0.5),
			inset 0 1px 0 rgba(220, 20, 60, 0.2);
		animation: active-pulse 2s ease-in-out infinite;
	}

	.opponent-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.5rem;
	}

	.opponent-name {
		font-weight: 700;
		font-size: 1rem;
		color: var(--text-primary);
		text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}

	.opponent-card-count {
		font-size: 0.875rem;
		color: rgba(224, 224, 224, 0.6);
		font-weight: 600;
	}

	.opponent-cards {
		display: flex;
		gap: 0.25rem;
		justify-content: center;
		align-items: center;
		flex-wrap: wrap;
		position: relative;
		min-height: 60px;
	}

	.opponent-card {
		position: relative;
		animation: card-fan-in 0.4s ease-out;
		animation-delay: calc(var(--card-index) * 0.05s);
		transform-origin: bottom center;
	}

	.opponent-card-overflow {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 57px;
		background: rgba(139, 0, 0, 0.3);
		border: 2px solid rgba(139, 0, 0, 0.5);
		border-radius: 4px;
		font-size: 0.75rem;
		font-weight: 700;
		color: var(--text-blood);
		text-shadow: 0 0 5px rgba(139, 0, 0, 0.8);
	}

	.active-indicator {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		justify-content: center;
		margin-top: 0.25rem;
	}

	.active-pulse {
		width: 10px;
		height: 10px;
		background: var(--crimson);
		border-radius: 50%;
		box-shadow:
			0 0 10px rgba(220, 20, 60, 0.8),
			0 0 20px rgba(220, 20, 60, 0.6);
		animation: pulse-beat 1s ease-in-out infinite;
	}

	.active-text {
		font-size: 0.875rem;
		font-weight: 700;
		color: var(--text-blood);
		text-transform: uppercase;
		letter-spacing: 1px;
		text-shadow:
			0 0 5px rgba(139, 0, 0, 0.8),
			0 2px 4px rgba(0, 0, 0, 0.8);
	}

	@keyframes active-pulse {
		0%,
		100% {
			box-shadow:
				0 4px 16px 0 rgba(0, 0, 0, 0.8),
				0 0 30px rgba(220, 20, 60, 0.5),
				inset 0 1px 0 rgba(220, 20, 60, 0.2);
		}
		50% {
			box-shadow:
				0 4px 16px 0 rgba(0, 0, 0, 0.8),
				0 0 45px rgba(220, 20, 60, 0.7),
				inset 0 1px 0 rgba(220, 20, 60, 0.3);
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

	@keyframes card-fan-in {
		from {
			opacity: 0;
			transform: translateY(-10px) scale(0.8);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}
</style>
