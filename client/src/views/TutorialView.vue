<script setup lang="ts">
import { TourGuideManager, type TourGuideManagerRef, type TourGuideStep } from 'v-tour-guide';
import 'v-tour-guide/style.css';
import { nextTick, onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue';
import { useRouter } from 'vue-router';

import GamePlayer from '@/components/GamePlayer.vue';
import { useGameStore } from '@/store/game';

const store = useGameStore();
const router = useRouter();
const tour = useTemplateRef<TourGuideManagerRef>('tour');
const tooltip = {
	headerClass: 'tooltip-header',
	contentClass: 'tooltip-body',
	actionsClass: 'tooltip-actions',
	backgroundColor: '#fff',
	textColor: '#000',
	buttonBackgroundColor: '#006b54',
};

// TODO: Flesh out step content.
const steps: TourGuideStep[] = [
	{
		id: 'plate',
		title: 'The plate',
		content:
			'Given a random license plate, list all the words that use its letters in order. For this plate, r<u>ing</u>, t<u>ing</u>e, sledd<u>ing</u>, and d<u>i</u>se<u>ng</u>age are examples.',
		target: 'plate',
		direction: 'bottom',
		showAction: true,
		allowHtml: true,
		tooltip,
	},
	{
		id: 'status',
		title: 'Score and time',
		content: 'For each valid word, you score one point per letter and get extra time on the clock.',
		target: 'status',
		direction: 'left',
		showAction: true,
		tooltip,
	},
	{
		id: 'wrap-up',
		title: 'Ready?',
		content: 'Feel free to try it out now with the timer disabled, or continue to a real game.',
		target: 'tutorial-exit',
		direction: 'top',
		// Match the button's pill shape; the tour applies this radius to the target inline.
		radius: 999,
		showAction: true,
		tooltip,
	},
];

// The tour targets only exist once the game has been created, so start it then.
watch(
	() => store.game?.id,
	async (id) => {
		if (!id) return;
		await nextTick();
		tour.value?.startTourGuide();
	},
);

onMounted(() => store.startTutorial());
onBeforeUnmount(() => store.endTutorial());
</script>

<template>
	<GamePlayer />

	<!-- The tour overwrites its target's inline position, so the fixed positioning lives on a wrapper. -->
	<div class="tutorial-exit">
		<button
			type="button"
			class="tutorial-exit-button"
			data-tour-guide="tutorial-exit"
			@click="router.push('/')"
		>
			Exit
		</button>
	</div>

	<TourGuideManager ref="tour" :steps="steps" allow-interactions />
</template>

<style lang="css">
.tutorial-exit {
	position: fixed;
	right: 24px;
	bottom: 24px;
	z-index: 10;
}

.tutorial-exit-button {
	padding: 0.5em 1.25em;
	border: solid 2px #ffffff;
	border-radius: 999px;
	background-color: #006b54;
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
	color: #ffffff;
	font-family: 'Overpass', sans-serif;
	font-size: 14pt;
	cursor: pointer;
	transition:
		transform 0.15s ease-out,
		box-shadow 0.15s ease-out;
}

.tutorial-exit-button:hover {
	transform: translateY(-2px);
	box-shadow: 0 6px 16px rgba(0, 0, 0, 0.35);
}

.tutorial-exit-button:focus-visible {
	outline: 3px solid #006b54;
	outline-offset: 3px;
}

.tooltip-header {
	font-family: 'Overpass', sans-serif;
	font-size: 16pt;
}

.tooltip-body {
	font-family: 'Overpass', sans-serif;
	font-weight: 300;
}

.tooltip-actions {
	button {
		font-family: 'Overpass', sans-serif !important; /* No better way to override default font. */
	}
}
</style>
