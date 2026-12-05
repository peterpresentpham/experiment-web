import type { TCaroGuideMessages } from './type';

export const caroGuideEn: TCaroGuideMessages = {
  title: 'Learn caro (five in a row)',
  intro:
    "Caro is a game of two players and one goal: five of your marks in a row. The rules fit in one sentence, but the game is deep, and it has one rule that changes everything: a five blocked at both ends does not win. This guide goes from the rules to the shapes every player must recognise, then to the tactics that decide games, and ends with what this site's Hell level, a strong engine, has taught us about openings and about who wins.",
  levels: {
    beginner: { label: '1. Beginner', hint: 'Rules · blocked ends · shapes · defence' },
    intermediate: { label: '2. Intermediate', hint: 'Fake open fours · double threats · VCF' },
    advanced: { label: '3. From the Hell level', hint: 'First move · opening · how to beat it' },
  },
  howTo:
    'How to read the boards: X always moves first. Use the buttons to play the moves one by one; the latest move is shaded and every played stone carries its move number. Ringed cells are the points the text talks about, and a winning five is highlighted. Cells are named by column letter and row number, like h8.',
  board: {
    play: 'Play',
    pause: 'Pause',
    replay: 'Play again',
    toStart: 'To the start',
    toEnd: 'To the end',
    stepBack: 'Previous move',
    stepForward: 'Next move',
    position: (move, total) => `Move ${move} of ${total}`,
    start: 'Start position',
    x: 'X',
    o: 'O',
    cell: (name, stone, move) => `${name}: ${stone || 'empty'}${move ? `, move ${move}` : ''}`,
  },
  sections: {
    board: {
      title: 'The board and how to win',
      body: [
        'Two players take turns putting their mark, X or O, on an empty cell. X always starts. You cannot pass, and a mark never moves or leaves the board.',
        'The first player to get five marks in an unbroken line wins: across, down or along either diagonal. On this site the board is 15 by 15 or 20 by 20 (20 by 20 by default), big enough that the edges rarely matter.',
      ],
      bullets: [
        'Six or more in a row also wins here. Some variants (gomoku, renju) refuse an overline; Vietnamese caro does not.',
        'A full board with no five is a draw, but on a big board that almost never happens.',
      ],
    },
    blockRule: {
      title: 'The blocked-ends rule',
      body: [
        'Vietnamese caro is usually played with one extra rule, the default on this site: a five does not win when both of its ends are blocked by the opponent\'s marks. The five has to be "alive" at one end at least.',
        'Only opponent marks block. The edge of the board does not count as a block, so a five against the edge wins as long as the other end is not an opponent mark. With the rule switched off ("Free" in the game settings), any five wins.',
      ],
      tip: {
        title: 'Why it matters',
        text: 'The rule makes defending stronger: a line that is already capped at one end can be killed by a single mark at the other end, even after it grows to five. Many shapes that win in plain gomoku are only half as dangerous here. The intermediate level shows the trap it creates.',
      },
    },
    shapes: {
      title: 'The shapes: threes and fours',
      body: [
        'You do not need to read the whole board. Strong players look for a few shapes, because each one tells you who must answer and how fast.',
        'A three is three marks that can become an unstoppable open four with one more move. If both ends are free it is an open three (a live three) and must be answered at once. A three with a gap in it (a split three) is just as dangerous. A three blocked at one end is a closed three: it can still make a four, but that four can be stopped.',
        'A four needs one more mark to make five. It must be blocked immediately, at the one cell that completes it. An open four has two such cells: the opponent can only block one, so an open four wins.',
      ],
      bullets: [
        'Open three: answer it now, or it becomes an open four.',
        'Four: block it now, at the cell that makes five.',
        'Open four: the game is over; you can only make it not happen in the first place.',
      ],
    },
    defence: {
      title: 'Defending: the order of priorities',
      body: [
        'Most lost games are lost by a missed block, not by a brilliant attack. Before every move, go through this list from the top and stop at the first line that applies.',
      ],
      bullets: [
        'Can you make five? Play it.',
        'Does the opponent have a four? Block the cell that completes it.',
        'Can you make an open four, or a four that also makes an open three? Play it: it wins.',
        'Does the opponent have an open three? Block it, or answer with a four of your own first (a four must be answered, so it buys you a move).',
        "Otherwise build: put your mark where it extends your own lines and cuts the opponent's.",
      ],
      tip: {
        title: 'Blocking a split three',
        text: 'Block a split three (like g8 h8 _ j8) in the gap. A mark at either end leaves a four the opponent can still make; a mark in the gap breaks the shape for good.',
      },
    },
    blockedEnds: {
      title: 'Blocked ends: the fake open four',
      body: [
        'Under the blocked-ends rule, a four with two free completing cells is not always an open four. If an opponent mark sits one cell past one end (like _ X X X X _ O), the defender plays the other free cell: now one completion is taken, and the other would make a five with an opponent mark at both ends, which does not win.',
        'The same idea turns open threes into weak ones. Before you count a line as open, look one cell further than the free ends: an opponent mark there can close the whole line with a single move.',
      ],
      tip: {
        title: 'A lesson from building the engine',
        text: 'Even this site\'s machine got this wrong at first: its shape table counted "two free completing cells" as an open four, so it panicked or attacked at the wrong time under the blocked-ends rule. The fix was to ask, for every free cell, whether one opponent mark there would kill every five.',
      },
    },
    doubleThreats: {
      title: 'Double threats: four-three and three-three',
      body: [
        'A single threat can always be blocked. Games are won by a move that makes two threats at once, because the opponent only gets one move to answer both.',
        'A four-three makes a four (which must be blocked at once) and an open three on another line. After the forced block the three becomes an open four. A three-three makes two open threes: the opponent blocks one, the other becomes an open four. A four-four (two fours) wins even faster.',
      ],
      bullets: [
        'Unlike renju, Vietnamese caro allows every double threat for both players.',
        'When you see the opponent can make a double threat next move, block the shared cell now, before it is played.',
      ],
    },
    vcf: {
      title: 'Winning by continuous fours (VCF)',
      body: [
        'A VCF (victory by continuous fours) is a sequence in which every attacking move makes a four. The opponent has no choice: each four must be blocked in one exact cell, so you can calculate the whole line in your head. It ends with a double four or a four-three that cannot be stopped.',
        'Its big brother, the VCT (victory by continuous threats), also uses open threes. It is stronger but harder to calculate, because a three can be answered in more than one way.',
        'Engines are built around this idea. The Hard level of this site searches for VCF and VCT sequences before anything else, and the engines of the Hell level do the same thing deep inside their search.',
      ],
      tip: {
        title: 'Practise it',
        text: 'Before each move, count your own fours: could a chain of them end in a double threat? Then do the same for the opponent. Most games between good players are decided by the first player who finds a VCF.',
      },
    },
    firstMove: {
      title: 'Moving first is a huge advantage',
      body: [
        'Gomoku on a 15 by 15 board without restrictions has been solved: the first player wins with perfect play (L. Victor Allis, 1994). The blocked-ends rule makes defending easier, but our engine tests show the first move is still close to decisive.',
        'Measured while building the Hell level: the Tengen engine playing itself at one second a move, the first player won 80 games out of 80. Playing second against itself with four times the thinking time, it avoided defeat in only 3 games out of 40 on a 15 by 15 board, and 1 out of 40 on 20 by 20. Rapfi, the engine that plays the Hell level now, won all 36 games it played first in our book tests.',
      ],
      bullets: [
        'If you want to beat the machine, choose to move first. Every human win on the deployed site so far came from moving first.',
        'When the machine moves first it won its two recorded games in 11 and 13 moves.',
        'Playing second, aim to defend with marks that also build your own lines, so that your blocks turn into threats later.',
      ],
    },
    opening: {
      title: 'The opening: what the Hell level plays',
      body: [
        'Start near the middle: lines need room to grow in every direction. The Hell level uses an opening book: for the first moves it does not think, it plays replies that a long engine analysis chose in advance (2,489 positions).',
        'Its answer to a first move in the middle is always the diagonal neighbour. When X then makes a diagonal two, the book blocks the end farther from its own mark.',
      ],
      bullets: [
        'The book is built by asking the engine, for each position, which reply leaves the first player the least: among replies of equal value it picks one at random, so the machine does not repeat itself.',
        'It only covers the first few moves. After that the engine searches, which is when good players start to find chances.',
      ],
    },
    realGame: {
      title: 'A game the machine lost',
      body: [
        'Three players beat the Hell level on the deployed site in its first week, all moving first, and all with the same opening shape (two of them shifted by one column). This is one of those games, replayed move by move.',
        "Moves 4 (j12) and 6 (m12) are the machine's, from its old opening book. A long analysis later found that after m12 the player had a forced win. Then a VCF finished it: m7, p10 and o9 are all fours, and o9 makes two at once (l6 and q11), so the machine could block only one.",
      ],
      bullets: [
        'The book was rebuilt and deepened after these games: at move 4 it now plays m9, and positions that strong players reached are checked at depth. In a test where a strong player chose every move, the number of openings already lost when the book runs out went from 13 out of 60 to 0.',
        'The machine also remembers lost games in your browser: a move that lost is avoided next time. It now recognises a position by its shape, so the same opening shifted to another part of the board is caught too, as in the two shifted games.',
      ],
    },
    beatHell: {
      title: 'How to beat the Hell level',
      body: [
        'To find out, a stronger copy of Rapfi (4 seconds a move) played first against the Hell level 150 times, with the Hell level as the site plays it on a slow device: its opening book, then Rapfi at 2 seconds a move on one thread. For its first three moves the attacker picked at random among its near-best moves, so the games cover many openings. It won 130 games, the Hell level won 14, and 6 filled the board.',
        "The book covered the machine's first three moves in every game, and none of the 130 losses came from a book move: each time, the forced win appeared right after a move the engine had chosen by searching. So the opening's job is to leave the book with the initiative; the game is won in the middle.",
        'The lines below start with X at k11 in the middle, which the machine always answers with j10. Mirrored across the k11 to j10 diagonal they work the same (l10 becomes j12, m10 becomes j13).',
      ],
      bullets: [
        'l10, the best line: the book answers m9; play i12, and the book plays m11. Then the engine takes over, and in all 6 of these games the attacker had a forced win by its 5th or 6th move (first example).',
        'm10: the book answers l11; play n10. The attacker won all 8 of these games (second example).',
        'l11: the book answers m11; play k12. The attacker won 26 of 29.',
        'j8 won all 10 games, whatever the book answered. l9 was the weakest: after the reply m9, k10 won only 2 of 7.',
        'After the opening: half of the forced wins appeared between your 7th and 19th move, and most games ended with a run of 2 to 4 fours. Keep making threes and fours that force answers near your own stones, and before every move look for a four-three or a VCF.',
      ],
      tip: {
        title: 'It learns from you',
        text: 'The machine remembers in your browser the games it lost, and avoids the move that lost next time. Replaying a won game move for move rarely works twice: learn the openings and the ideas, not the moves. On a fast device it also thinks with up to 4 threads, so it is a little stronger than in these tests.',
      },
    },
    practice: {
      title: 'How to practise',
      body: [
        'Play the machine from the Easy level up. Move first while you learn, and after every loss step back to the move where the opponent got a four or an open three you did not see.',
        'Every level from Easy up plays the Tengen engine, limited in how far ahead it looks: Easy looks one move ahead and often picks a weaker move on purpose, Medium three moves, and Hard eight, with the opening book and the lessons from games it lost. Hell is Rapfi, a far stronger engine. Beating Hard consistently is a real achievement.',
      ],
    },
  },
  examples: {
    five: {
      title: 'Five in a row wins',
      caption: 'X plays j8 and makes f8 to j8: five in a row, across.',
    },
    overline: {
      title: 'Six in a row also wins',
      caption: 'X fills the gap at i8: six in a row, f8 to k8. Caro counts it as a win.',
    },
    blockedFive: {
      title: 'Blocked at both ends: no win',
      caption:
        'X makes f8 to j8, but O already stands at e8 and k8. Under the blocked-ends rule this five does not count and the game goes on.',
    },
    edgeFive: {
      title: 'The edge is not a block',
      caption:
        'X makes a8 to e8 against the left edge. O blocks the right end at f8, but the edge does not count, so X wins.',
    },
    openThree: {
      title: 'Open three',
      caption:
        'g8 h8 i8 with f8 and j8 free (and room beyond). If O does not answer, X plays f8 or j8 and gets an open four. O must block at f8 or j8.',
    },
    splitThree: {
      title: 'Split three',
      caption:
        'g8 h8 _ j8 is also an open three: X at i8 makes an open four. The ringed cells are the possible blocks; the gap i8 is the best one.',
    },
    closedThree: {
      title: 'Closed three',
      caption:
        'O already stands at f8. X can still make a four (j8), but O will block it at k8. Not urgent.',
    },
    four: {
      title: 'Four',
      caption: 'O at f8 caps one end. X wins at k8 next move unless O blocks it right now.',
    },
    openFour: {
      title: 'Open four',
      caption:
        'g8 to j8 with f8 and k8 both free: O can block only one of them, X plays the other and wins.',
    },
    blockGap: {
      title: 'Block a split three in the gap',
      caption:
        'O plays i8. The ends f8 or k8 would still let X make a four; the gap breaks the line completely.',
    },
    fakeOpenFour: {
      title: 'The fake open four',
      caption:
        'X has g8 to j8 with f8 and k8 free, but O stands at l8. O plays f8, and now X at k8 makes a five with O at both ends: no win. Without the blocked-ends rule this would be an open four.',
    },
    fourThree: {
      title: 'Four-three',
      caption:
        'X j8 makes a four across (O must block k8) and an open three down (j6 j7 j8). X j9 then makes an open four down the column, and j5 completes it.',
    },
    doubleThree: {
      title: 'Three-three',
      caption:
        'X i8 makes two open threes: across (g8 h8 i8) and down (i6 i7 i8). O blocks the column at i9, so X plays j8 for an open four across and wins at k8.',
    },
    vcf: {
      title: 'A VCF',
      caption:
        'Every X move is a four. i8 forces j8. i9 makes two fours at once (down the i column and along the diagonal h8 i9 j10 k11): O blocks i7, X wins at g7.',
    },
    bookOpening: {
      title: "The first moves from the Hell level's book (20x20)",
      caption:
        'X starts at k11 in the middle; the machine answers on the diagonal at j10. X makes a diagonal two with l10, and the book blocks its far end at m9.',
    },
    realGame: {
      title: 'A real game the machine lost (39 moves)',
      caption:
        "Ringed: the old book's moves 4 and 6. Step through to the end: from move 33 the player plays a VCF (m7, p10, o9) and wins on the diagonal l6 to p10.",
    },
    hellLineA: {
      title: 'Beating the Hell level: the l10 line (25 moves)',
      caption:
        "Moves 1 to 6 are the line above, the machine's from its book. Ringed: h14, its first move found by searching, after which X has a forced win. From move 19 every X move is a four (l12, l13), i10 makes two at once (h9 and m14), and h9 completes the diagonal h9 to l13.",
    },
    hellLineB: {
      title: 'Beating the Hell level: the m10 line (27 moves)',
      caption:
        "The book plays j10, l11 and j9. Ringed: j7, the machine's first searched move, which lets X win. X builds on the right side; l12 makes two fours at once (k12 and p12), and k12 wins along row 12.",
    },
  },
  playLink: 'Play caro against the machine',
  sourcesTitle: 'References',
  sources: [
    'Wikipedia: Gomoku (rules, variants, solved status)',
    'Wikipedia (Vietnamese): Cờ caro',
    'L. V. Allis, Searching for Solutions in Games and Artificial Intelligence (1994): gomoku is a first-player win',
    'Gomocup: the gomoku and renju engine tournament',
    'Rapfi: the engine behind the Hell level',
  ],
};
