<script lang="ts">
	export let remaining: number;
</script>

<div class="deck-display">
	<!-- Stacked cards effect with pseudo-elements -->
	<div class="deck-stack">
		<div class="deck-card"></div>
	</div>

	<!-- Card count -->
	<div class="deck-info">
		<span class="deck-count">{remaining}</span>
		<span class="deck-label">cartes</span>
	</div>
</div>

<style>
	.deck-display {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
	}

	.deck-stack {
		position: relative;
		width: var(--card-width, 100px);
		height: var(--card-height, 140px);
	}

	.deck-card {
		position: absolute;
		width: 100%;
		height: 100%;
		background-image: url('/assets/card-back.png');
		background-size: cover;
		background-position: center;
		border-radius: 12px;
		border: 2px solid rgba(139, 0, 0, 0.4);
		box-shadow:
			2px 2px 5px rgba(0, 0, 0, 0.8),
			0 0 15px rgba(139, 0, 0, 0.3);
	}

	/* Stack effect with pseudo-elements */
	.deck-card::before,
	.deck-card::after {
		content: '';
		position: absolute;
		width: 100%;
		height: 100%;
		background-image: url('/assets/card-back.png');
		background-size: cover;
		background-position: center;
		border-radius: 12px;
		border: 2px solid rgba(139, 0, 0, 0.3);
		z-index: -1;
	}

	.deck-card::before {
		top: -4px;
		left: 4px;
		opacity: 0.7;
	}

	.deck-card::after {
		top: -8px;
		left: 8px;
		opacity: 0.4;
	}

	.deck-info {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
	}

	.deck-count {
		font-family: var(--font-ui, 'Oswald', sans-serif);
		font-size: 2rem;
		font-weight: 700;
		color: var(--text-blood, #ff4444);
		text-shadow:
			0 0 10px rgba(139, 0, 0, 0.8),
			0 0 20px rgba(220, 20, 60, 0.6),
			0 2px 4px rgba(0, 0, 0, 0.9);
	}

	.deck-label {
		font-family: var(--font-typewriter, 'Special Elite', monospace);
		font-size: 0.875rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 2px;
		color: rgba(224, 224, 224, 0.6);
	}
</style>
