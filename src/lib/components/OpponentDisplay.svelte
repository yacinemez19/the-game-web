<script lang="ts">
	import type { Player } from '$lib/types';
	import Card from './Card.svelte';

	export let player: Player;
	export let isActive: boolean = false;
</script>

<div class="opponent-display" class:active={isActive}>
	<div class="opponent-header">
		<span class="opponent-name">{player.username}</span>
		{#if isActive}
			<span class="active-badge">
				<span class="pulse-dot"></span>
			</span>
		{/if}
	</div>

	<div class="opponent-cards">
		{#each Array(Math.min(player.handCount, 6)) as _, i (i)}
			<div class="opponent-card" style="--card-index: {i}">
				<Card value={null} isSmall={true} />
			</div>
		{/each}
		{#if player.handCount > 6}
			<div class="opponent-card-overflow">+{player.handCount - 6}</div>
		{/if}
	</div>

	<div class="opponent-info">
		<span class="card-count">{player.handCount} cartes</span>
	</div>
</div>

<style>
	.opponent-display {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 0.75rem;
		background: linear-gradient(135deg, rgba(26, 26, 26, 0.85) 0%, rgba(42, 42, 42, 0.8) 100%);
		backdrop-filter: blur(6px);
		border: 2px solid rgba(139, 0, 0, 0.2);
		border-radius: 8px;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.6);
		transition: all 0.3s ease;
		min-width: 140px;
	}

	.opponent-display.active {
		border-color: var(--crimson, #dc143c);
		box-shadow:
			0 4px 12px rgba(0, 0, 0, 0.7),
			0 0 25px rgba(220, 20, 60, 0.4);
	}

	.opponent-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.opponent-name {
		font-family: var(--font-ui, 'Oswald', sans-serif);
		font-weight: 600;
		font-size: 0.9rem;
		color: var(--text-primary, #e0e0e0);
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}

	.active-badge {
		display: flex;
		align-items: center;
	}

	.pulse-dot {
		width: 8px;
		height: 8px;
		background: var(--crimson, #dc143c);
		border-radius: 50%;
		box-shadow:
			0 0 8px rgba(220, 20, 60, 0.8),
			0 0 16px rgba(220, 20, 60, 0.5);
		animation: pulse-beat 1s ease-in-out infinite;
	}

	.opponent-cards {
		display: flex;
		gap: 0.15rem;
		justify-content: center;
		flex-wrap: wrap;
	}

	.opponent-card {
		transform: scale(0.9);
	}

	.opponent-card-overflow {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 35px;
		height: 50px;
		background: rgba(139, 0, 0, 0.3);
		border: 1px solid rgba(139, 0, 0, 0.5);
		border-radius: 4px;
		font-size: 0.7rem;
		font-weight: 700;
		color: var(--text-blood, #ff4444);
	}

	.opponent-info {
		text-align: center;
	}

	.card-count {
		font-size: 0.75rem;
		color: rgba(224, 224, 224, 0.5);
		font-weight: 500;
	}

	@keyframes pulse-beat {
		0%,
		100% {
			transform: scale(1);
			opacity: 1;
		}
		50% {
			transform: scale(1.3);
			opacity: 0.7;
		}
	}
</style>
