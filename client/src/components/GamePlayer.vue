<script setup lang="ts">
import { useGameStore } from '@/store/game';
import { computed, useTemplateRef, watch } from 'vue';
import GuessForm from './GuessForm.vue';
import LicensePlate from './LicensePlate.vue';
import ScoreCounter from './ScoreCounter.vue';
import GuessLogItem from './GuessLogItem.vue';
import { useScroll } from '@vueuse/core';

const gameStore = useGameStore();
const formattedTimer = computed(() => `${(gameStore.timer / 1000).toFixed(1)}s`);

const timerProgress = computed(() => Math.min((gameStore.timer / 60000) * 100, 100));

// Scroll to bottom when guessing.
const logEl = useTemplateRef<HTMLElement>('log');
const { y, arrivedState } = useScroll(logEl);

// Fade the topmost log items once the log has overflowed and been scrolled off the top.
// Without overflow, y stays 0 and arrivedState.top stays true.
const isLogFaded = computed(() => !arrivedState.top);

watch(
	() => gameStore.results.length,
	() => {
		y.value = logEl.value?.scrollHeight ?? 0;
	},
	{ flush: 'post' },
);
</script>

<template>
	<div v-if="gameStore.game" class="game-container">
		<div class="plate-container">
			<LicensePlate></LicensePlate>
		</div>

		<div
			class="status-container"
			data-tour-guide="status"
			:style="{ '--timer-progress': timerProgress }"
		>
			<div class="timer-ring"></div>

			<div class="status-inner">
				<ScoreCounter />
				<span class="score-units">pt</span>
			</div>

			<div v-if="gameStore.timer > 0" class="timer-label-wrap">
				<span class="timer-label">{{ formattedTimer }}</span>
			</div>
		</div>
	</div>

	<div class="lower-container">
		<div class="guess-container">
			<GuessForm />
		</div>

		<div class="log-wrapper">
			<span v-show="isLogFaded" class="log-caret" aria-hidden="true"></span>

			<div class="log-container" :class="{ faded: isLogFaded }" ref="log">
				<TransitionGroup name="log">
					<GuessLogItem
						v-for="(g, index) in gameStore.results"
						:guess="g"
						v-bind:key="index"
					></GuessLogItem>
				</TransitionGroup>
			</div>
		</div>
	</div>
</template>

<style lang="css">
.game-container {
	display: flex;
	flex-wrap: wrap;
	container-type: inline-size;
	width: 100%;
	padding: 50px;
	gap: 20px;

	.plate-container {
		flex: 1;
		padding-right: 40px;
	}

	.status-container {
		position: relative;
		flex: 0 0 30cqw;
		aspect-ratio: 1;
		border-radius: 50%;
		--timer-angle: calc(var(--timer-progress) * 3.6deg - 180deg);

		/* To prevent vertical stretching. */
		align-self: center;
		min-height: 0;

		.score-units {
			width: 100%;
			text-align: right;
			font-family: 'DSEG7 Modern';
		}

		.status-inner {
			width: 80%;
			height: 100%;
			margin: 0 auto;
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			container-type: inline-size;
			--score-font-size: 30cqi;
		}

		.timer-ring {
			position: absolute;
			inset: -10px;
			border-radius: 50%;
			filter: drop-shadow(rgba(255, 255, 255, 0.6) 0 0 24px);
			pointer-events: none;

			&::before {
				content: '';
				position: absolute;
				inset: 0;
				border-radius: 50%;
				background: conic-gradient(
					from -180deg,
					white calc(var(--timer-progress) * 1%),
					transparent 0
				);
				mask: radial-gradient(circle, transparent calc(70% - 10px), black calc(70% - 10px));
				-webkit-mask: radial-gradient(circle, transparent calc(70% - 10px), black calc(70% - 10px));
			}
		}

		.timer-label-wrap {
			position: absolute;
			inset: 0;
			transform: rotate(var(--timer-angle));
			pointer-events: none;
		}

		.timer-label {
			position: absolute;
			top: 0;
			left: 50%;
			--gap: 6px;
			--half-w: 24px;
			--half-h: 11px;
			--push: calc(
				10px + var(--gap) + var(--half-w) *
					max(sin(var(--timer-angle)), -1 * sin(var(--timer-angle))) + var(--half-h) *
					max(cos(var(--timer-angle)), -1 * cos(var(--timer-angle)))
			);
			transform: translateY(calc(-1 * var(--push))) translate(-50%, -50%)
				rotate(calc(-1 * var(--timer-angle)));
			display: inline-block;
			white-space: nowrap;
			font-size: 10pt;
			font-weight: 300;
		}
	}

	@container (width < 900px) {
		.plate-container,
		.status-container {
			flex: 0 0 100%;
			max-width: none;
			aspect-ratio: auto;
			border-radius: 22px;
		}

		.status-container .timer-ring,
		.status-container .timer-label-wrap {
			display: none;
		}
	}
}

.lower-container {
	width: 100%;
	display: flex;
	container-type: inline-size;

	.guess-container {
		flex: 0 0 75%;
		min-width: 0;
	}

	.log-wrapper {
		position: relative;
		flex: 0 0 25%;
		min-width: 0;
	}

	.log-caret {
		position: absolute;
		top: 4px;
		left: 50%;
		z-index: 1;
		width: 10px;
		height: 10px;
		border-top: 2px solid currentColor;
		border-left: 2px solid currentColor;
		transform: translateX(-50%) rotate(45deg);
		pointer-events: none;
	}

	.log-container {
		display: flex;
		flex-direction: column;
		overflow-y: scroll;
		height: 150px;

		/* Hide scrollbar. */
		overflow: auto;
		scrollbar-width: none;
		-ms-overflow-style: none;

		&::-webkit-scrollbar {
			display: none; /* Older Chrome, Safari, and Opera */
		}

		&.faded {
			mask-image: linear-gradient(to bottom, transparent, black 80px);
			-webkit-mask-image: linear-gradient(to bottom, transparent, black 80px);
		}

		/* Existing items slide up (FLIP via TransitionGroup); new items slide in from the right. */
		.log-move,
		.log-enter-active {
			transition: transform 250ms ease-out;
		}

		.log-enter-from {
			transform: translateX(100%);
		}

		@media (prefers-reduced-motion: reduce) {
			.log-move,
			.log-enter-active {
				transition: none;
			}
		}
	}

	@container (width < 900px) {
		.guess-container {
			flex-basis: 100%;
		}

		.log-wrapper {
			display: none;
		}
	}
}
</style>
