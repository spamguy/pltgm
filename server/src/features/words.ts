import { getLogger } from '@logtape/logtape';
import type { Socket } from 'socket.io';

import { SOCKETS } from '#common/constants';
import type {
	SocketCallback,
	WordCheckParams,
	WordCheckResult,
	WordCheckSocketCallback,
} from '#common/types';
import DictionaryService from '#services/dictionary.service';
import { GameService } from '#services/game.service';
import TimerService from '#services/timer.service';

const logger = getLogger('pltgm');

function registerWordHandlers(socket: Socket): Socket {
	socket.on(SOCKETS.WORD_CHECK, (params: WordCheckParams) => checkWord(socket, params));

	return socket;
}

async function checkWord(socket: Socket, { gameId, word }: WordCheckParams): Promise<void> {
	const decasedWord = word.toLocaleLowerCase();
	const game = GameService.getGame(gameId);

	try {
		if (!game) {
			throw new Error('This game does not exist.');
		}

		const isWord = DictionaryService.checkWord(decasedWord, game.triplet);
		let wordStatus: WordCheckResult = 'ok';
		let score𝚫 = 0;

		if (game.endedAt) {
			logger.warn(`Attempt to guess ${decasedWord} for game ${gameId} after round ended`);
			socket.emit(SOCKETS.WORD_CHECK_RESULT, {
				guessWord: decasedWord,
				result: 'round_ended',
			} as WordCheckSocketCallback);
			return;
		}

		if (!isWord) {
			wordStatus = 'not_a_matching_word';
			logger.debug(`{word} for {text}: Not a word or does not match text`, {
				word: decasedWord,
				text: game.plateText,
			});
		} else if (!GameService.isWordGuessed(game.id, decasedWord)) {
			logger.debug('{word} for {text}: OK!', { word: decasedWord, text: game.plateText });

			score𝚫 = decasedWord.length; // TODO: Fun ways to augment word score.
			GameService.addGuess(gameId, decasedWord);
			GameService.updateScore(gameId, game.score + score𝚫);
			socket.emit(SOCKETS.GAME_SCORE, game.score + score𝚫);

			// TODO: Reconsider or make dynamic based on triplet word count.
			const bonusSeconds = 4;
			const remaining = TimerService.addTime(gameId, bonusSeconds);
			if (remaining !== null) {
				socket.emit(SOCKETS.GAME_PING, remaining);
			}
		} else {
			logger.debug(`{word} for {text}: Already tried`, { word: decasedWord, text: game.plateText });
			wordStatus = 'already_tried';
		}

		socket.emit(SOCKETS.WORD_CHECK_RESULT, {
			guessWord: decasedWord,
			result: wordStatus,
			score𝚫,
		} as WordCheckSocketCallback);
	} catch (ex) {
		if (!(ex instanceof Error)) {
			return;
		}

		socket.emit(SOCKETS.GAME_ERROR, {
			status: 'error',
			error: (ex as Error).message,
		} as SocketCallback);
	}
}

export { registerWordHandlers };
