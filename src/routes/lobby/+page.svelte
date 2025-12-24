<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { gameState, currentRoomId, startGame, initSocket } from '$lib/stores/gameStore';
	import '$lib/styles.css';

	// Vérifier qu'on est bien dans une room
	$: if (!$currentRoomId || !$gameState) {
		goto('/');
	}

	// Redirection vers la partie quand elle démarre
	$: if ($gameState && $gameState.status === 'PLAYING') {
		goto(`/game/${$currentRoomId}`);
	}

	function handleStartGame() {
		startGame();
	}

	// Récupérer le socketId du client actuel
	let mySocketId = '';
	onMount(() => {
		const socket = initSocket();
		mySocketId = socket.id || '';
	});

	// Est-ce que l'utilisateur actuel est l'admin (premier joueur) ?
	$: isAdmin =
		$gameState &&
		mySocketId &&
		$gameState.players.length > 0 &&
		$gameState.players[0].socketId === mySocketId;
</script>

<svelte:head>
	<title>Lobby - The Game</title>
</svelte:head>

<div class="min-h-screen flex items-center justify-center p-4">
	<div class="w-full max-w-2xl">
		{#if $gameState}
			<!-- Code de la room -->
			<div class="text-center mb-8 animate-fade-in">
				<p style="font-size: 1rem; color: rgba(255, 255, 255, 0.6); margin-bottom: 0.5rem;">
					Code de la partie
				</p>
				<h1
					style="font-size: 5rem; letter-spacing: 1rem; font-weight: 800; background: var(--primary-gradient); background-clip: text; -webkit-background-clip: text; -webkit-text-fill-color: transparent;"
				>
					{$currentRoomId}
				</h1>
				<p style="font-size: 0.875rem; color: rgba(255, 255, 255, 0.5); margin-top: 0.5rem;">
					Partagez ce code avec vos amis
				</p>
			</div>

			<!-- Liste des joueurs -->
			<div class="glass-card p-8 mb-6">
				<h2 class="mb-6 text-center">
					Joueurs ({$gameState.players.length}/4)
				</h2>

				<div class="space-y-4">
					{#each $gameState.players as player, index}
						<div
							class="glass-card p-4 flex items-center justify-between"
							style="border-color: {index === 0
								? 'rgba(102, 126, 234, 0.5)'
								: 'var(--glass-border)'};"
						>
							<div class="flex items-center" style="gap: 1rem;">
								<!-- Avatar -->
								<div
									style="width: 48px; height: 48px; border-radius: 50%; background: var(--primary-gradient); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 1.25rem;"
								>
									{player.username.charAt(0).toUpperCase()}
								</div>

								<!-- Nom -->
								<div>
									<p style="font-weight: 600; font-size: 1.125rem;">
										{player.username}
									</p>
									{#if index === 0}
										<p style="font-size: 0.75rem; color: rgba(102, 126, 234, 0.8);">👑 Créateur</p>
									{/if}
								</div>
							</div>

							<!-- Statut -->
							<div
								style="width: 12px; height: 12px; border-radius: 50%; background: var(--success-color);"
								title="Connecté"
							></div>
						</div>
					{/each}
				</div>

				<!-- Message d'attente -->
				{#if $gameState.players.length < 2}
					<p
						style="text-align: center; margin-top: 1.5rem; color: rgba(255, 255, 255, 0.5); font-size: 0.875rem;"
					>
						En attente d'autres joueurs...
					</p>
				{/if}
			</div>

			<!-- Boutons d'action -->
			<div class="space-y-4">
				{#if isAdmin}
					<button
						on:click={handleStartGame}
						class="btn-primary w-full"
						style="font-size: 1.125rem; padding: 1rem 2rem;"
					>
						🎮 Lancer la Partie
					</button>
				{:else}
					<div class="glass-card p-4 text-center">
						<p style="color: rgba(255, 255, 255, 0.6);">
							En attente que le créateur lance la partie...
						</p>
					</div>
				{/if}

				<button on:click={() => goto('/')} class="btn-secondary w-full"> Quitter le Lobby </button>
			</div>
		{/if}
	</div>
</div>

<style>
	/* Animation pour les joueurs qui rejoignent */
	@keyframes slide-in {
		from {
			opacity: 0;
			transform: translateX(-20px);
		}
		to {
			opacity: 1;
			transform: translateX(0);
		}
	}
</style>
