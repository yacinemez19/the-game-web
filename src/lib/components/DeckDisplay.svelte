<script lang="ts">
	export let remaining: number;
</script>

<div class="deck-display">
	<div class="deck-stack">
		<div class="deck-card deck-card-3"></div>
		<div class="deck-card deck-card-2"></div>
		<div class="deck-card deck-card-1"></div>
	</div>
	<div class="deck-info">
		<span class="deck-icon">🃏</span>
		<span class="deck-count">{remaining}</span>
		<span class="deck-label">cartes restantes</span>
	</div>
</div>

<style>
	.deck-display {
		display: flex;
		flex-direction: column;
		align-items: center;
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
		min-width: 180px;
	}

	.deck-display::before {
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

	.deck-stack {
		position: relative;
		width: 100px;
		height: 142px;
	}

	.deck-card {
		position: absolute;
		width: 100px;
		height: 142px;
		background-image: url('$lib/assets/background-cards/back.png');
		background-size: cover;
		background-position: center;
		border-radius: 8px;
		border: 2px solid rgba(139, 0, 0, 0.4);
		box-shadow:
			0 4px 10px rgba(0, 0, 0, 0.8),
			0 0 20px rgba(139, 0, 0, 0.3);
	}

	.deck-card-1 {
		top: 0;
		left: 0;
		z-index: 3;
	}

	.deck-card-2 {
		top: -4px;
		left: 4px;
		z-index: 2;
		opacity: 0.8;
	}

	.deck-card-3 {
		top: -8px;
		left: 8px;
		z-index: 1;
		opacity: 0.6;
	}

	.deck-info {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.25rem;
		position: relative;
		z-index: 2;
	}

	.deck-icon {
		font-size: 2rem;
		filter: drop-shadow(0 0 10px rgba(139, 0, 0, 0.5));
	}

	.deck-count {
		font-size: 2rem;
		font-weight: 900;
		color: var(--text-blood);
		text-shadow:
			0 0 10px rgba(139, 0, 0, 0.8),
			0 0 20px rgba(220, 20, 60, 0.6),
			0 2px 4px rgba(0, 0, 0, 0.9);
		letter-spacing: -1px;
	}

	.deck-label {
		font-size: 0.75rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 1px;
		color: rgba(224, 224, 224, 0.6);
	}
</style>
