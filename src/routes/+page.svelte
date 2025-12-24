<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { createRoom, joinRoom, gameState, lastError, currentRoomId } from '$lib/stores/gameStore';
	import '$lib/styles.css';

	let username = '';
	let roomCode = '';
	let mode: 'menu' | 'create' | 'join' = 'menu';

	// Redirection automatique vers le lobby si une room est rejointe
	$: if ($currentRoomId && $gameState && $gameState.status === 'LOBBY') {
		goto('/lobby');
	}

	function handleCreateRoom() {
		if (!username.trim()) {
			alert('Veuillez entrer un pseudo !');
			return;
		}
		createRoom(username.trim());
	}

	function handleJoinRoom() {
		if (!username.trim()) {
			alert('Veuillez entrer un pseudo !');
			return;
		}
		if (!roomCode.trim() || roomCode.trim().length !== 4) {
			alert('Veuillez entrer un code de partie à 4 chiffres !');
			return;
		}
		joinRoom(roomCode.trim(), username.trim());
	}
</script>

<svelte:head>
	<title>The Game - Jeu de Cartes Coopératif</title>
</svelte:head>

<div class="min-h-screen flex items-center justify-center p-4">
	<div class="w-full max-w-md">
		<!-- Titre du jeu -->
		<div class="text-center mb-8 animate-fade-in">
			<h1 class="mb-4 bg-gradient-to-r from-purple-400 animate-pulse">THE GAME</h1>
			<p style="font-size: 1.25rem; color: rgba(255, 255, 255, 0.7);">Jeu de Cartes Coopératif</p>
		</div>

		<!-- Affichage des erreurs -->
		{#if $lastError}
			<div
				class="mb-6 p-4 glass-card animate-shake"
				style="border-color: var(--error-color); background: rgba(239, 68, 68, 0.1);"
			>
				<p style="color: #fca5a5;">{$lastError}</p>
			</div>
		{/if}

		<!-- Card principale -->
		<div class="glass-card p-8 space-y-6">
			{#if mode === 'menu'}
				<!-- Menu principal -->
				<div class="space-y-4">
					<input
						type="text"
						bind:value={username}
						placeholder="Entrez votre pseudo"
						class="input-field"
						maxlength="20"
					/>

					<button on:click={() => (mode = 'create')} class="btn-primary w-full">
						Créer une Partie
					</button>

					<button on:click={() => (mode = 'join')} class="btn-secondary w-full">
						Rejoindre une Partie
					</button>
				</div>
			{:else if mode === 'create'}
				<!-- Mode création -->
				<div class="space-y-4">
					<h2 class="text-center">Créer une Partie</h2>

					<input
						type="text"
						bind:value={username}
						placeholder="Votre pseudo"
						class="input-field"
						maxlength="20"
					/>

					<button
						on:click={handleCreateRoom}
						disabled={!username.trim()}
						class="btn-primary w-full"
					>
						Créer
					</button>

					<button on:click={() => (mode = 'menu')} class="btn-secondary w-full"> Retour </button>
				</div>
			{:else if mode === 'join'}
				<!-- Mode jonction -->
				<div class="space-y-4">
					<h2 class="text-center">Rejoindre une Partie</h2>

					<input
						type="text"
						bind:value={username}
						placeholder="Votre pseudo"
						class="input-field"
						maxlength="20"
					/>

					<input
						type="text"
						bind:value={roomCode}
						placeholder="Code de la partie (4 chiffres)"
						class="input-field"
						maxlength="4"
						pattern="[0-9]*"
					/>

					<button
						on:click={handleJoinRoom}
						disabled={!username.trim() || !roomCode.trim()}
						class="btn-primary w-full"
					>
						Rejoindre
					</button>

					<button on:click={() => (mode = 'menu')} class="btn-secondary w-full"> Retour </button>
				</div>
			{/if}
		</div>

		<!-- Footer -->
		<div class="text-center mt-8" style="color: rgba(255, 255, 255, 0.5); font-size: 0.875rem;">
			<p>1-4 joueurs • Temps réel • Coopératif</p>
		</div>
	</div>
</div>
