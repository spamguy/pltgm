<script setup lang="ts">
import type { WordCheckSocketCallback } from '#common/types';
import { computed } from 'vue';

const { guess } = defineProps<{ guess: WordCheckSocketCallback }>();
const details = computed(() => {
	switch (guess.result) {
		case 'already_tried':
			return 'Already tried';
		case 'not_a_matching_word':
			return 'Not a word, or not usable here';
		case 'round_ended':
			return 'Game ended. Stop plz!';
		default:
			return `+${guess.score𝚫}`;
	}
});
</script>

<template>
	<div class="guess" :class="guess.result">
		<div class="word">{{ guess.guessWord }}</div>
		<div class="details">{{ details }}</div>
	</div>
</template>

<style lang="css" scoped>
.guess {
	display: flex;

	&.already_tried,
	&.not_a_matching_word {
		color: lightcoral;
	}

	.word {
		flex: 1;
	}

	.details {
		display: flex;
		align-items: center;
		font-size: 9pt;
		font-style: italic;
		font-weight: 300;
		padding-right: 10px;
	}
}
</style>
