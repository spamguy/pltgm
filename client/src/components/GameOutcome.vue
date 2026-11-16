<script setup lang="ts">
import { useGameStore } from '@/store/game';
import { computed, reactive } from 'vue';
import HighScoreRow from './HighScoreRow.vue';
import ScoreOdometer from './ScoreCounter.vue';
import SignButton from './SignButton.vue';

const gameStore = useGameStore();
const editingHighScoreIds = reactive(new Set<string>());
const isEditingHighScore = computed(() => editingHighScoreIds.size > 0);

function onHighScoreEditing(id: string, isEditing: boolean) {
	if (isEditing) {
		editingHighScoreIds.add(id);
	} else {
		editingHighScoreIds.delete(id);
	}
}
</script>

<template>
	<div class="table-container">
		<table>
			<thead>
				<tr>
					<td><h2>Your score</h2></td>
					<td><h2>High scores</h2></td>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td class="score-container">
						<ScoreOdometer />
					</td>

					<td class="high-score-container">
						<table>
							<tbody>
								<HighScoreRow
									v-for="(hs, i) in gameStore.highScores"
									v-bind:key="hs.id"
									:high-score="hs"
									:style="{ '--row-index': i }"
									@editing="onHighScoreEditing(hs.id, $event)"
								/>
							</tbody>
						</table>
					</td>
				</tr>

				<tr v-if="!isEditingHighScore">
					<td colspan="2" class="continue">
						<SignButton @click="gameStore.$reset()">Continue</SignButton>
					</td>
				</tr>
			</tbody>
		</table>
	</div>
</template>

<style scoped>
h2 {
	font-family: 'DSEG14 Modern';
	text-transform: uppercase;
	margin: 15px 0;

	thead td:first-child & {
		text-align: right;
		padding-right: 40px;
	}
}

.table-container {
	display: flex;
	align-items: center;
	justify-content: center;
	margin-top: 50px;

	& > table {
		width: 600px;
	}
}

.score-container {
	padding-right: 40px;
	vertical-align: top;
}

.high-score-container {
	tbody:has(tr.editing) tr:not(.editing) {
		opacity: 0.4;
	}
	vertical-align: top;

	table {
		width: 100%;
	}
}

.continue {
	padding-top: 40px;
	text-align: center;
}
</style>
