import { useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import cardsData from './data/cards.json';

const MAX_PLAYERS = 8;
const MIN_PLAYERS = 2;

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function App() {
  const [screen, setScreen] = useState('setup'); // setup | game | ranking
  const [nameInput, setNameInput] = useState('');
  const [players, setPlayers] = useState([]);
  const [deck, setDeck] = useState([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState([]);
  const [turn, setTurn] = useState(0);
  const [answerShown, setAnswerShown] = useState(false);
  const [lastPoints, setLastPoints] = useState(null);

  const card = deck[cardIndex];
  const cluesRead = revealed.length;
  const pointsNow = card ? Math.max(1, card.clues.length + 1 - cluesRead) : 0;
  const ranking = useMemo(
    () => [...players].sort((a, b) => b.score - a.score),
    [players],
  );

  function addPlayer() {
    const name = nameInput.trim();
    if (!name || players.length >= MAX_PLAYERS) return;
    setPlayers((current) => [...current, { name, score: 0 }]);
    setNameInput('');
  }

  function removePlayer(index) {
    setPlayers((current) => current.filter((_, i) => i !== index));
  }

  function startGame() {
    setPlayers((current) => current.map((player) => ({ ...player, score: 0 })));
    setDeck(shuffle(cardsData));
    setCardIndex(0);
    setRevealed([]);
    setTurn(0);
    setAnswerShown(false);
    setLastPoints(null);
    setScreen('game');
  }

  function nextCard() {
    if (cardIndex + 1 >= deck.length) {
      setScreen('ranking');
      return;
    }
    setCardIndex((current) => current + 1);
    setRevealed([]);
    setAnswerShown(false);
    setLastPoints(null);
    setTurn((current) => (current + 1) % players.length);
  }

  function revealClue(index) {
    if (answerShown || revealed.includes(index)) return;
    setRevealed((current) => [...current, index]);
  }

  function guessRight() {
    if (answerShown || cluesRead === 0) return;
    setPlayers((current) =>
      current.map((player, index) =>
        index === turn ? { ...player, score: player.score + pointsNow } : player,
      ),
    );
    setLastPoints(pointsNow);
    setAnswerShown(true);
  }

  function guessWrong() {
    if (answerShown) return;
    setTurn((current) => (current + 1) % players.length);
  }

  function giveUpCard() {
    setLastPoints(0);
    setAnswerShown(true);
  }

  if (screen === 'setup') {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar style="light" />
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.title}>Quem Sou Eu?</Text>
          <Text style={styles.subtitle}>
            Um celular para a mesa. Puxe uma carta, escolha o número da dica e
            acerte com o menor número de dicas para ganhar mais pontos.
          </Text>

          <Text style={styles.sectionTitle}>Jogadores ({players.length}/{MAX_PLAYERS})</Text>
          {players.map((player, index) => (
            <View key={`${player.name}-${index}`} style={styles.playerRow}>
              <Text style={styles.playerName}>{index + 1}. {player.name}</Text>
              <Pressable onPress={() => removePlayer(index)}>
                <Text style={styles.remove}>remover</Text>
              </Pressable>
            </View>
          ))}

          <View style={styles.addRow}>
            <TextInput
              style={styles.input}
              value={nameInput}
              onChangeText={setNameInput}
              placeholder="Nome do jogador"
              placeholderTextColor="#8b93a7"
              onSubmitEditing={addPlayer}
              returnKeyType="done"
            />
            <Pressable style={styles.smallButton} onPress={addPlayer}>
              <Text style={styles.smallButtonText}>Adicionar</Text>
            </Pressable>
          </View>

          <Pressable
            style={[styles.bigButton, players.length < MIN_PLAYERS && styles.disabled]}
            onPress={startGame}
            disabled={players.length < MIN_PLAYERS}
          >
            <Text style={styles.bigButtonText}>Embaralhar e começar</Text>
          </Pressable>
          <Text style={styles.hint}>Mínimo de {MIN_PLAYERS} jogadores. O baralho tem {cardsData.length} cartas.</Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (screen === 'ranking') {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar style="light" />
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.title}>Fim de jogo</Text>
          <Text style={styles.subtitle}>O baralho acabou. Resultado final:</Text>
          {ranking.map((player, index) => (
            <View key={`${player.name}-${index}`} style={styles.scoreRow}>
              <Text style={styles.playerName}>{index + 1}º {player.name}</Text>
              <Text style={styles.score}>{player.score} pts</Text>
            </View>
          ))}
          <Pressable style={styles.bigButton} onPress={startGame}>
            <Text style={styles.bigButtonText}>Jogar de novo</Text>
          </Pressable>
          <Pressable style={styles.ghostButton} onPress={() => setScreen('setup')}>
            <Text style={styles.ghostButtonText}>Trocar jogadores</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.scoreboard}>
          {players.map((player, index) => (
            <View
              key={`${player.name}-${index}`}
              style={[styles.scoreChip, index === turn && !answerShown && styles.scoreChipActive]}
            >
              <Text style={styles.scoreChipName}>{player.name}</Text>
              <Text style={styles.scoreChipPoints}>{player.score}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.deckInfo}>
          Carta {cardIndex + 1} de {deck.length} · valendo {pointsNow} {pointsNow === 1 ? 'ponto' : 'pontos'}
        </Text>

        <View style={styles.card}>
          <Text style={styles.category}>{card.category}</Text>
          {answerShown ? (
            <>
              <Text style={styles.answer}>{card.answer}</Text>
              <Text style={styles.result}>
                {lastPoints > 0
                  ? `${players[turn].name} acertou e ganhou ${lastPoints} ${lastPoints === 1 ? 'ponto' : 'pontos'}!`
                  : 'Ninguém pontuou nesta carta.'}
              </Text>
            </>
          ) : (
            <Text style={styles.turnText}>Vez de {players[turn].name}</Text>
          )}

          <View style={styles.clueGrid}>
            {card.clues.map((clue, index) => {
              const isRead = revealed.includes(index);
              return (
                <Pressable
                  key={index}
                  style={[styles.clueNumber, isRead && styles.clueNumberRead]}
                  onPress={() => revealClue(index)}
                >
                  <Text style={styles.clueNumberText}>{isRead ? '✓' : index + 1}</Text>
                </Pressable>
              );
            })}
          </View>

          {revealed.length === 0 && !answerShown && (
            <Text style={styles.hint}>Escolha um número para revelar a primeira dica.</Text>
          )}
          {revealed.map((index) => (
            <Text key={index} style={styles.clueText}>
              {index + 1}. {card.clues[index]}
            </Text>
          ))}
        </View>

        {!answerShown ? (
          <>
            <Pressable
              style={[styles.bigButton, cluesRead === 0 && styles.disabled]}
              onPress={guessRight}
              disabled={cluesRead === 0}
            >
              <Text style={styles.bigButtonText}>Acertei! (+{pointsNow})</Text>
            </Pressable>
            <Pressable style={styles.ghostButton} onPress={guessWrong}>
              <Text style={styles.ghostButtonText}>Errei, passa a vez</Text>
            </Pressable>
            <Pressable style={styles.ghostButton} onPress={giveUpCard}>
              <Text style={styles.ghostButtonText}>Desistir da carta</Text>
            </Pressable>
          </>
        ) : (
          <Pressable style={styles.bigButton} onPress={nextCard}>
            <Text style={styles.bigButtonText}>
              {cardIndex + 1 >= deck.length ? 'Ver resultado final' : 'Puxar próxima carta'}
            </Text>
          </Pressable>
        )}

        <Pressable style={styles.endButton} onPress={() => setScreen('ranking')}>
          <Text style={styles.endButtonText}>Encerrar partida</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f172a' },
  container: { padding: 20, paddingBottom: 40, gap: 14 },
  title: { color: '#f8fafc', fontSize: 36, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: '#cbd5e1', fontSize: 16, lineHeight: 23, textAlign: 'center' },
  sectionTitle: { color: '#f8fafc', fontSize: 18, fontWeight: '700', marginTop: 8 },
  playerRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#1e293b', borderRadius: 12, padding: 14,
  },
  playerName: { color: '#f8fafc', fontSize: 16, fontWeight: '600' },
  remove: { color: '#f87171', fontSize: 14 },
  addRow: { flexDirection: 'row', gap: 10 },
  input: {
    flex: 1, backgroundColor: '#1e293b', color: '#f8fafc',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16,
  },
  smallButton: {
    backgroundColor: '#334155', borderRadius: 12,
    paddingHorizontal: 16, justifyContent: 'center',
  },
  smallButtonText: { color: '#f8fafc', fontWeight: '700' },
  bigButton: {
    backgroundColor: '#22c55e', borderRadius: 14, paddingVertical: 16,
    alignItems: 'center', marginTop: 8,
  },
  bigButtonText: { color: '#052e16', fontSize: 17, fontWeight: '800' },
  ghostButton: {
    borderColor: '#475569', borderWidth: 1, borderRadius: 14,
    paddingVertical: 14, alignItems: 'center',
  },
  ghostButtonText: { color: '#e2e8f0', fontSize: 16, fontWeight: '600' },
  disabled: { opacity: 0.4 },
  hint: { color: '#94a3b8', fontSize: 14, textAlign: 'center' },
  scoreboard: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  scoreChip: {
    backgroundColor: '#1e293b', borderRadius: 999, paddingHorizontal: 14,
    paddingVertical: 8, flexDirection: 'row', gap: 8, alignItems: 'center',
  },
  scoreChipActive: { backgroundColor: '#14532d', borderColor: '#22c55e', borderWidth: 1 },
  scoreChipName: { color: '#f8fafc', fontWeight: '600' },
  scoreChipPoints: { color: '#4ade80', fontWeight: '800' },
  deckInfo: { color: '#94a3b8', textAlign: 'center', fontSize: 14 },
  card: {
    backgroundColor: '#f8fafc', borderRadius: 20, padding: 20, gap: 14,
    minHeight: 320,
  },
  category: {
    color: '#16a34a', fontSize: 14, fontWeight: '800',
    textTransform: 'uppercase', letterSpacing: 2, textAlign: 'center',
  },
  turnText: { color: '#0f172a', fontSize: 20, fontWeight: '700', textAlign: 'center' },
  answer: { color: '#0f172a', fontSize: 30, fontWeight: '800', textAlign: 'center' },
  result: { color: '#334155', fontSize: 16, textAlign: 'center' },
  clueGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center',
  },
  clueNumber: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: '#0f172a',
    alignItems: 'center', justifyContent: 'center',
  },
  clueNumberRead: { backgroundColor: '#22c55e' },
  clueNumberText: { color: '#f8fafc', fontSize: 18, fontWeight: '800' },
  clueText: { color: '#1e293b', fontSize: 16, lineHeight: 23 },
  scoreRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    backgroundColor: '#1e293b', borderRadius: 12, padding: 16,
  },
  score: { color: '#4ade80', fontSize: 16, fontWeight: '800' },
  endButton: { alignItems: 'center', paddingVertical: 8 },
  endButtonText: { color: '#64748b', fontSize: 14 },
});
