import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  Vibration,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Audio } from 'expo-av';
import { LinearGradient } from 'expo-linear-gradient';
import cardsData from './data/cards.json';
import { SOUNDS } from './data/sounds';

async function playSound(name) {
  try {
    const { sound } = await Audio.Sound.createAsync({ uri: SOUNDS[name] });
    await sound.playAsync();
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.didJustFinish) sound.unloadAsync();
    });
  } catch (error) {
    // som é opcional; ignora falhas
  }
}

const MAX_PLAYERS = 8;
const MIN_PLAYERS = 2;

const CATEGORY_THEME = {
  Pessoa: { emoji: '🧑', color: '#f59e0b', dark: '#92400e', soft: '#fef3c7' },
  Lugar: { emoji: '🌍', color: '#06b6d4', dark: '#155e75', soft: '#cffafe' },
  Coisa: { emoji: '🧩', color: '#a855f7', dark: '#6b21a8', soft: '#f3e8ff' },
  Ano: { emoji: '📅', color: '#ec4899', dark: '#9d174d', soft: '#fce7f3' },
  Filme: { emoji: '🎬', color: '#ef4444', dark: '#991b1b', soft: '#fee2e2' },
  Jogo: { emoji: '🎮', color: '#22c55e', dark: '#166534', soft: '#dcfce7' },
  Anime: { emoji: '⛩️', color: '#f97316', dark: '#9a3412', soft: '#ffedd5' },
  Desenho: { emoji: '🎨', color: '#3b82f6', dark: '#1e40af', soft: '#dbeafe' },
  Geografia: { emoji: '🌍', color: '#0891b2', dark: '#155e75', soft: '#cffafe' },
  'Conhecimentos Gerais': { emoji: '🧠', color: '#7c3aed', dark: '#4c1d95', soft: '#ede9fe' },
  Esporte: { emoji: '⚽', color: '#16a34a', dark: '#14532d', soft: '#dcfce7' },
  Música: { emoji: '🎵', color: '#db2777', dark: '#831843', soft: '#fce7f3' },
  História: { emoji: '🏛️', color: '#b45309', dark: '#78350f', soft: '#fef3c7' },
  Ciência: { emoji: '🔬', color: '#0d9488', dark: '#134e4a', soft: '#ccfbf1' },
  Brasil: { emoji: '🇧🇷', color: '#65a30d', dark: '#365314', soft: '#ecfccb' },
  'Mundo Geek': { emoji: '🦸', color: '#9333ea', dark: '#581c87', soft: '#f3e8ff' },
  Natureza: { emoji: '🐾', color: '#059669', dark: '#064e3b', soft: '#d1fae5' },
  Comida: { emoji: '🍕', color: '#ea580c', dark: '#7c2d12', soft: '#ffedd5' },
};

const PLAYER_COLORS = [
  '#22c55e', '#3b82f6', '#f59e0b', '#ec4899',
  '#a855f7', '#06b6d4', '#ef4444', '#84cc16',
];

const APP_THEMES = {
  festa: {
    label: '🎉 Festa', bg: '#7c3aed', surface: 'rgba(255,255,255,0.16)', text: '#ffffff',
    muted: '#e9d5ff', cardBg: '#ffffff', cardText: '#1e1b4b', accent: '#22c55e',
    gradient: ['#7c3aed', '#db2777'],
  },
  escuro: {
    label: '🌙 Escuro', bg: '#0f172a', surface: '#1e293b', text: '#f8fafc',
    muted: '#94a3b8', cardBg: '#f8fafc', cardText: '#0f172a', accent: '#22c55e',
  },
  claro: {
    label: '☀️ Claro', bg: '#fef9ec', surface: '#ffffff', text: '#1e293b',
    muted: '#64748b', cardBg: '#ffffff', cardText: '#0f172a', accent: '#16a34a',
  },
  neon: {
    label: '🪩 Neon', bg: '#1a0533', surface: '#2d1065', text: '#fdf4ff',
    muted: '#c4b5fd', cardBg: '#fdf4ff', cardText: '#2d1065', accent: '#e879f9',
  },
};

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function Confetti({ active }) {
  const pieces = useRef(
    Array.from({ length: 28 }, (_, i) => ({
      x: (i * 37) % 100,
      delay: (i % 7) * 90,
      color: PLAYER_COLORS[i % PLAYER_COLORS.length],
      size: 7 + (i % 4) * 3,
      anim: new Animated.Value(0),
    })),
  ).current;

  useEffect(() => {
    if (!active) return;
    pieces.forEach((piece) => {
      piece.anim.setValue(0);
      Animated.timing(piece.anim, {
        toValue: 1,
        duration: 1600,
        delay: piece.delay,
        useNativeDriver: true,
      }).start();
    });
  }, [active, pieces]);

  if (!active) return null;
  return (
    <View pointerEvents="none" style={styles.confettiLayer}>
      {pieces.map((piece, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: `${piece.x}%`,
            top: -20,
            width: piece.size,
            height: piece.size * 0.5,
            backgroundColor: piece.color,
            borderRadius: 2,
            opacity: piece.anim.interpolate({
              inputRange: [0, 0.8, 1],
              outputRange: [1, 1, 0],
            }),
            transform: [
              {
                translateY: piece.anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 520],
                }),
              },
              {
                rotate: piece.anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '540deg'],
                }),
              },
            ],
          }}
        />
      ))}
    </View>
  );
}

function PartyBackground({ ui, children }) {
  if (ui.gradient) {
    return (
      <LinearGradient colors={ui.gradient} style={styles.safe}>
        <SafeAreaView style={styles.safeInner}>{children}</SafeAreaView>
      </LinearGradient>
    );
  }
  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: ui.bg }]}>{children}</SafeAreaView>
  );
}


export default function App() {
  const [screen, setScreen] = useState('home');
  const [nameInput, setNameInput] = useState('');
  const [players, setPlayers] = useState([]);
  const [deck, setDeck] = useState([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState([]);
  const [turn, setTurn] = useState(1);
  const [reader, setReader] = useState(0);
  const [lastReaderPoints, setLastReaderPoints] = useState(0);
  const [answerShown, setAnswerShown] = useState(false);
  const [lastPoints, setLastPoints] = useState(null);
  const [readerPeeking, setReaderPeeking] = useState(false);
  const [clueOrder, setClueOrder] = useState([]);
  const [appTheme, setAppTheme] = useState('festa');
  const [matchLength, setMatchLength] = useState(20);
  const [timerOn, setTimerOn] = useState(false);
  const [scoreLimit, setScoreLimit] = useState(0);
  const [enabledCategories, setEnabledCategories] = useState(['Pessoa', 'Lugar', 'Coisa', 'Ano', 'Filme', 'Jogo', 'Anime', 'Desenho']);
  const [soundOn, setSoundOn] = useState(true);
  const [singleThemeMode, setSingleThemeMode] = useState(false);
  const [showPreviousClues, setShowPreviousClues] = useState(false);
  const sound = (name) => { if (soundOn) playSound(name); };
  const [timeLeft, setTimeLeft] = useState(60);
  const ui = APP_THEMES[appTheme];
  const deckAnim = useRef(new Animated.Value(0)).current;

  const cardAnim = useRef(new Animated.Value(0)).current;
  const clueAnim = useRef(new Animated.Value(1)).current;
  const pointsAnim = useRef(new Animated.Value(1)).current;

  const card = deck[cardIndex];
  const displayCategory = card
    ? enabledCategories.includes(card.category)
      ? card.category
      : (card.tags || []).find((tag) => enabledCategories.includes(tag)) || card.category
    : 'Pessoa';
  const theme = CATEGORY_THEME[displayCategory] || CATEGORY_THEME.Pessoa;
  const cluesRead = revealed.length;
  const pointsNow = card ? Math.max(1, card.clues.length + 1 - cluesRead) : 0;
  const lastClue = revealed.length ? revealed[revealed.length - 1] : null;
  const ranking = useMemo(
    () => [...players].sort((a, b) => b.score - a.score),
    [players],
  );

  useEffect(() => {
    if (deck[cardIndex]) {
      setClueOrder(shuffle(deck[cardIndex].clues.map((_, i) => i)));
    }
  }, [cardIndex, deck]);

  useEffect(() => {
    if (!timerOn || screen !== 'game' || answerShown) return undefined;
    setTimeLeft(60);
    const interval = setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 1) {
          clearInterval(interval);
          Vibration.vibrate([0, 200, 100, 200]);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerOn, screen, cardIndex, answerShown]);

  useEffect(() => {
    cardAnim.setValue(0);
    Animated.spring(cardAnim, {
      toValue: 1,
      friction: 6,
      tension: 60,
      useNativeDriver: true,
    }).start();
    setReaderPeeking(false);
  }, [cardIndex, screen, cardAnim]);

  useEffect(() => {
    clueAnim.setValue(0.6);
    Animated.spring(clueAnim, {
      toValue: 1,
      friction: 5,
      useNativeDriver: true,
    }).start();
    pointsAnim.setValue(1.35);
    Animated.spring(pointsAnim, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  }, [cluesRead, clueAnim, pointsAnim]);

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
    const pool = cardsData.filter(
      (card) =>
        enabledCategories.includes(card.category) ||
        (card.tags || []).some((tag) => enabledCategories.includes(tag)),
    );
    setDeck(shuffle(pool).slice(0, matchLength === 0 ? pool.length : matchLength));
    setCardIndex(0);
    setRevealed([]);
    setShowPreviousClues(false);
    setReader(0);
    setTurn(players.length > 1 ? 1 : 0);
    setAnswerShown(false);
    setLastPoints(null);
    setScreen('draw');
  }

  function drawCard() {
    sound('flip');
    Animated.sequence([
      Animated.timing(deckAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
    ]).start(() => {
      deckAnim.setValue(0);
      setScreen('game');
    });
  }

  function nextCard() {
    if (scoreLimit > 0 && players.some((player) => player.score >= scoreLimit)) {
      sound('win');
      setScreen('ranking');
      return;
    }
    if (cardIndex + 1 >= deck.length) {
      sound('win');
      setScreen('ranking');
      return;
    }
    setCardIndex((current) => current + 1);
    setRevealed([]);
    setShowPreviousClues(false);
    setAnswerShown(false);
    setLastPoints(null);
    setLastReaderPoints(0);
    const nextReader = (reader + 1) % players.length;
    setReader(nextReader);
    setTurn((nextReader + 1) % players.length);
    setScreen('draw');
  }

  function revealClue(index) {
    if (answerShown || revealed.includes(index)) return;
    sound('tick');
    setRevealed((current) => [...current, index]);
  }

  function guessRight() {
    if (answerShown || cluesRead === 0) return;
    setPlayers((current) =>
      current.map((player, index) => {
        if (index === turn) return { ...player, score: player.score + pointsNow };
        if (index === reader) return { ...player, score: player.score + cluesRead };
        return player;
      }),
    );
    setLastPoints(pointsNow);
    setLastReaderPoints(cluesRead);
    Vibration.vibrate([0, 80, 60, 140]);
    sound('correct');
    setAnswerShown(true);
  }

  function guessWrong() {
    if (answerShown) return;
    sound('wrong');
    setTurn((current) => {
      let next = (current + 1) % players.length;
      if (next === reader) next = (next + 1) % players.length;
      return next;
    });
  }

  function skipCard() {
    if (answerShown) return;
    sound('flip');
    setLastPoints(0);
    setLastReaderPoints(0);
    nextCard();
  }

  function giveUpCard() {
    setPlayers((current) =>
      current.map((player, index) =>
        index === reader ? { ...player, score: player.score + cluesRead } : player,
      ),
    );
    setLastPoints(0);
    setLastReaderPoints(cluesRead);
    setAnswerShown(true);
  }

  const themeSelector = (
    <View style={styles.themeRow}>
      {Object.entries(APP_THEMES).map(([key, item]) => (
        <Pressable
          key={key}
          onPress={() => setAppTheme(key)}
          style={[
            styles.themeChip,
            { backgroundColor: item.surface, borderColor: appTheme === key ? item.accent : 'transparent' },
          ]}
        >
          <Text style={[styles.themeChipText, { color: item.text }]}>{item.label}</Text>
        </Pressable>
      ))}
    </View>
  );

  if (screen === 'draw') {
    const remaining = deck.length - cardIndex;
    return (
      <PartyBackground ui={ui}>
        <StatusBar style={appTheme === 'claro' ? 'dark' : 'light'} />
        <View style={styles.drawContainer}>
          <Text style={[styles.title, { color: ui.text }]}>Baralho</Text>
          <Text style={[styles.subtitle, { color: ui.muted }]}>
            📖 Leitor: {players[reader]?.name} · 🎯 Começa: {players[turn]?.name} · {remaining} {remaining === 1 ? 'carta restante' : 'cartas restantes'}
          </Text>
          <Pressable onPress={drawCard} style={styles.deckPressable}>
            <Animated.View
              style={[
                styles.deckStack,
                {
                  transform: [
                    { translateY: deckAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -70] }) },
                    { rotate: deckAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-8deg'] }) },
                    { scale: deckAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) },
                  ],
                  opacity: deckAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 0.35] }),
                },
              ]}
            >
              <View style={[styles.deckCard, styles.deckCardBack3]} />
              <View style={[styles.deckCard, styles.deckCardBack2]} />
              <View style={[styles.deckCard, styles.deckCardTop, { backgroundColor: ui.accent }]}>
                <Text style={styles.deckCardMark}>?</Text>
                <Text style={styles.deckCardLabel}>QUEM SOU EU?</Text>
              </View>
            </Animated.View>
          </Pressable>
          <Text style={[styles.hint, { color: ui.muted }]}>👆 Toque no baralho para puxar uma carta</Text>
        </View>
      </PartyBackground>
    );
  }


  if (screen === 'home') {
    return (
      <PartyBackground ui={ui}>
        <StatusBar style="light" />
        <View style={[styles.container, styles.homeContainer]}>
          <View style={[styles.logoBadge, { backgroundColor: ui.accent }]}>
            <Text style={styles.logoMark}>?</Text>
          </View>
          <Text style={[styles.title, { color: ui.text }]}>▶️ Nova partida</Text>
          <Pressable style={[styles.bigButton, { backgroundColor: ui.accent }]} onPress={() => setScreen('setup')}>
            <Text style={styles.bigButtonText}>▶️ Iniciar</Text>
          </Pressable>
          <Pressable style={styles.ghostButton} onPress={() => setScreen('settings')}>
            <Text style={styles.ghostButtonText}>⚙️ Configurações</Text>
          </Pressable>
          <Text style={[styles.hint, { color: ui.muted }]}>
            {cardsData.length} cartas · {Object.keys(CATEGORY_THEME).length} temas
          </Text>
        </View>
      </PartyBackground>
    );
  }

  if (screen === 'settings') {
    return (
      <PartyBackground ui={ui}>
        <StatusBar style="light" />
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={[styles.title, { color: ui.text }]}>⚙️ Configurações</Text>

          <Text style={[styles.sectionTitle, { color: ui.text }]}>Tema visual</Text>
          {themeSelector}

          <Text style={[styles.sectionTitle, { color: ui.text }]}>Sons</Text>
          <View style={styles.themeRow}>
            <Pressable
              onPress={() => setSoundOn((current) => !current)}
              style={[
                styles.themeChip,
                { backgroundColor: ui.surface, borderColor: soundOn ? ui.accent : 'transparent' },
              ]}
            >
              <Text style={[styles.themeChipText, { color: ui.text }]}>
                🔊 Sons: {soundOn ? 'ligados' : 'desligados'}
              </Text>
            </Pressable>
          </View>

          <Pressable style={styles.ghostButton} onPress={() => setScreen('home')}>
            <Text style={styles.ghostButtonText}>⬅️ Voltar ao menu</Text>
          </Pressable>
        </ScrollView>
      </PartyBackground>
    );
  }

  if (screen === 'setup') {
    return (
      <PartyBackground ui={ui}>
        <StatusBar style="light" />
        <ScrollView contentContainerStyle={styles.container}>
          <View style={[styles.logoBadge, { backgroundColor: ui.accent }]}>
            <Text style={styles.logoMark}>?</Text>
          </View>
          <Text style={[styles.title, { color: ui.text }]}>▶️ Nova partida</Text>

          <View style={styles.categoryRow}>
            {Object.entries(CATEGORY_THEME).map(([name, item]) => (
              <View key={name} style={[styles.categoryPill, { backgroundColor: item.soft }]}>
                <Text style={[styles.categoryPillText, { color: item.dark }]}>
                  {item.emoji} {name}
                </Text>
              </View>
            ))}
          </View>

          <Text style={[styles.sectionTitle, { color: ui.text }]}>Jogadores ({players.length}/{MAX_PLAYERS})</Text>
          {players.map((player, index) => (
            <View key={`${player.name}-${index}`} style={[styles.playerRow, { backgroundColor: ui.surface }]}>
              <View style={[styles.avatar, { backgroundColor: PLAYER_COLORS[index] }]}>
                <Text style={styles.avatarText}>{player.name.charAt(0).toUpperCase()}</Text>
              </View>
              <Text style={styles.playerName}>{player.name}</Text>
              <Pressable onPress={() => removePlayer(index)} hitSlop={10}>
                <Text style={styles.remove}>✕</Text>
              </Pressable>
            </View>
          ))}

          <View style={styles.addRow}>
            <TextInput
              style={[styles.input, { backgroundColor: ui.surface, color: ui.text }]}
              value={nameInput}
              onChangeText={setNameInput}
              placeholder="Nome do jogador"
              placeholderTextColor="#8b93a7"
              onSubmitEditing={addPlayer}
              returnKeyType="done"
            />
            <Pressable style={styles.smallButton} onPress={addPlayer}>
              <Text style={styles.smallButtonText}>＋ Adicionar</Text>
            </Pressable>
          </View>

          <Text style={[styles.sectionTitle, { color: ui.text }]}>Temas das cartas</Text>
          <View style={styles.themeRow}>
            <Pressable
              onPress={() => setSingleThemeMode(true)}
              style={[styles.themeChip, { backgroundColor: ui.surface, borderColor: singleThemeMode ? ui.accent : 'transparent' }]}
            >
              <Text style={[styles.themeChipText, { color: ui.text }]}>🎯 Um tema só</Text>
            </Pressable>
            <Pressable
              onPress={() => setSingleThemeMode(false)}
              style={[styles.themeChip, { backgroundColor: ui.surface, borderColor: !singleThemeMode ? ui.accent : 'transparent' }]}
            >
              <Text style={[styles.themeChipText, { color: ui.text }]}>🧩 Vários temas</Text>
            </Pressable>
            <Pressable
              onPress={() => { setSingleThemeMode(false); setEnabledCategories(Object.keys(CATEGORY_THEME)); }}
              style={[styles.themeChip, { backgroundColor: ui.surface, borderColor: 'transparent' }]}
            >
              <Text style={[styles.themeChipText, { color: ui.text }]}>🌐 Todos</Text>
            </Pressable>
          </View>
          <Text style={[styles.hint, { color: ui.muted }]}>
            {singleThemeMode
              ? 'Toque em um tema para jogar só com ele.'
              : `${enabledCategories.length} tema(s) selecionado(s) — toque para ligar/desligar.`}
          </Text>
          <View style={styles.themeRow}>
            {Object.entries(CATEGORY_THEME).map(([category, theme]) => {
              const enabled = enabledCategories.includes(category);
              return (
                <Pressable
                  key={category}
                  onPress={() =>
                    singleThemeMode
                      ? setEnabledCategories([category])
                      : setEnabledCategories((current) =>
                          enabled
                            ? current.length > 1
                              ? current.filter((item) => item !== category)
                              : current
                            : [...current, category],
                        )
                  }
                  style={[
                    styles.themeChip,
                    {
                      backgroundColor: enabled ? theme.color : ui.surface,
                      borderColor: enabled ? theme.color : 'transparent',
                      opacity: enabled ? 1 : 0.55,
                    },
                  ]}
                >
                  <Text style={[styles.themeChipText, { color: enabled ? '#fff' : ui.text }]}>
                    {theme.emoji} {category}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionTitle, { color: ui.text }]}>Limite de pontuação</Text>
          <View style={styles.themeRow}>
            {[0, 30, 50, 100].map((value) => (
              <Pressable
                key={value}
                onPress={() => setScoreLimit(value)}
                style={[
                  styles.themeChip,
                  { backgroundColor: ui.surface, borderColor: scoreLimit === value ? ui.accent : 'transparent' },
                ]}
              >
                <Text style={[styles.themeChipText, { color: ui.text }]}>
                  {value === 0 ? 'Sem limite' : `${value} pontos`}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={[styles.sectionTitle, { color: ui.text }]}>Duração da partida</Text>
          <View style={styles.themeRow}>
            {[10, 20, 30, 0].map((value) => (
              <Pressable
                key={value}
                onPress={() => setMatchLength(value)}
                style={[
                  styles.themeChip,
                  { backgroundColor: ui.surface, borderColor: matchLength === value ? ui.accent : 'transparent' },
                ]}
              >
                <Text style={[styles.themeChipText, { color: ui.text }]}>
                  {value === 0 ? 'Baralho todo' : `${value} cartas`}
                </Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.themeRow}>
            <Pressable
              onPress={() => setTimerOn((current) => !current)}
              style={[
                styles.themeChip,
                { backgroundColor: ui.surface, borderColor: timerOn ? ui.accent : 'transparent' },
              ]}
            >
              <Text style={[styles.themeChipText, { color: ui.text }]}>
                ⏱️ Cronômetro de 60s por carta: {timerOn ? 'ligado' : 'desligado'}
              </Text>
            </Pressable>
          </View>

          <Pressable
            style={[styles.bigButton, { backgroundColor: ui.accent }, players.length < MIN_PLAYERS && styles.disabled]}
            onPress={startGame}
            disabled={players.length < MIN_PLAYERS}
          >
            <Text style={styles.bigButtonText}>🃏 Embaralhar e começar</Text>
          </Pressable>
          <Text style={[styles.hint, { color: ui.muted }]}>
            Mínimo de {MIN_PLAYERS} jogadores · baralho com {cardsData.length} cartas
          </Text>
          <Pressable style={styles.ghostButton} onPress={() => setScreen('home')}>
            <Text style={styles.ghostButtonText}>⬅️ Voltar ao menu</Text>
          </Pressable>
        </ScrollView>
      </PartyBackground>
    );
  }

  if (screen === 'ranking') {
    const medals = ['🥇', '🥈', '🥉'];
    return (
      <PartyBackground ui={ui}>
        <StatusBar style="light" />
        <Confetti active />
        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.trophy}>🏆</Text>
          <Text style={[styles.title, { color: ui.text }]}>Fim de jogo</Text>
          {ranking.length > 0 && (
            <Text style={styles.subtitle}>
              {ranking[0].name} levou essa com {ranking[0].score} pontos!
            </Text>
          )}
          {ranking.map((player, index) => (
            <View
              key={`${player.name}-${index}`}
              style={[styles.scoreRow, index === 0 && styles.scoreRowWinner]}
            >
              <Text style={styles.medal}>{medals[index] || `${index + 1}º`}</Text>
              <Text style={styles.playerName}>{player.name}</Text>
              <Text style={styles.score}>{player.score} pts</Text>
            </View>
          ))}
          <Pressable style={[styles.bigButton, { backgroundColor: ui.accent }]} onPress={startGame}>
            <Text style={styles.bigButtonText}>🔄 Jogar de novo</Text>
          </Pressable>
          <Pressable style={styles.ghostButton} onPress={() => setScreen('home')}>
            <Text style={styles.ghostButtonText}>Trocar jogadores</Text>
          </Pressable>
        </ScrollView>
      </PartyBackground>
    );
  }

  const cardTransform = {
    opacity: cardAnim,
    transform: [
      {
        translateY: cardAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [60, 0],
        }),
      },
      {
        rotate: cardAnim.interpolate({
          inputRange: [0, 1],
          outputRange: ['-4deg', '0deg'],
        }),
      },
      {
        scale: cardAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.92, 1],
        }),
      },
    ],
  };

  return (
    <PartyBackground ui={ui}>
      <StatusBar style="light" />
      <Confetti active={answerShown && lastPoints > 0} />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.scoreboard}>
          {players.map((player, index) => (
            <View
              key={`${player.name}-${index}`}
              style={[
                styles.scoreChip,
                { backgroundColor: ui.surface },
                index === turn && !answerShown && {
                  borderColor: PLAYER_COLORS[index],
                  borderWidth: 2,
                },
              ]}
            >
              <View style={[styles.avatarSmall, { backgroundColor: PLAYER_COLORS[index] }]}>
                <Text style={styles.avatarSmallText}>
                  {player.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <Text style={styles.scoreChipPoints}>{index === reader ? '📖' : index === turn && !answerShown ? '🎯' : ''} {player.score}</Text>
            </View>
          ))}
        </View>

        <Text style={[styles.deckInfo, { color: ui.muted }]}>
          {deck.length - cardIndex} cartas no baralho{timerOn && !answerShown ? ` · ⏱️ ${timeLeft}s` : ''}
        </Text>

        <Animated.View style={[styles.card, { backgroundColor: ui.cardBg }, cardTransform]}>
          <View style={[styles.cardHeader, { backgroundColor: theme.color }]}>
            <Text style={styles.cardHeaderEmoji}>{theme.emoji}</Text>
            <Text style={styles.cardHeaderText}>{displayCategory}</Text>
            <Animated.View
              style={[styles.pointsBadge, { transform: [{ scale: pointsAnim }] }]}
            >
              <Text style={styles.pointsBadgeText}>⭐ {pointsNow}</Text>
            </Animated.View>
          </View>

          <View style={styles.cardBody}>
            {answerShown ? (
              <>
                <Text style={[styles.answer, { color: ui.cardText }]}>{card.answer}</Text>
                <Text style={styles.result}>
                  {lastPoints > 0
                    ? `🎉 ${players[turn].name} acertou e ganhou ${lastPoints} ${lastPoints === 1 ? 'ponto' : 'pontos'}! 📖 ${players[reader].name} (leitor) ganhou ${lastReaderPoints} ${lastReaderPoints === 1 ? 'ponto' : 'pontos'} pelas dicas lidas.`
                    : `Ninguém acertou. 📖 ${players[reader].name} (leitor) ganhou ${lastReaderPoints} ${lastReaderPoints === 1 ? 'ponto' : 'pontos'} pelas dicas lidas.`}
                </Text>
              </>
            ) : (
              <Text style={[styles.turnText, { color: ui.cardText }]}>
                📖 <Text style={{ color: PLAYER_COLORS[reader] }}>{players[reader].name}</Text> lê · 🎯 vez de{' '}
                <Text style={{ color: PLAYER_COLORS[turn] }}>{players[turn].name}</Text>
              </Text>
            )}

            <View style={styles.clueGrid}>
              {(clueOrder.length ? clueOrder : card.clues.map((_, i) => i)).map((index, position) => {
                const isRead = revealed.includes(index);
                const isLast = index === lastClue;
                return (
                  <Pressable
                    key={index}
                    onPress={() => revealClue(index)}
                    style={({ pressed }) => [
                      styles.clueNumber,
                      { backgroundColor: theme.dark },
                      isRead && { backgroundColor: '#22c55e' },
                      isLast && styles.clueNumberLast,
                      pressed && !isRead && styles.clueNumberPressed,
                    ]}
                  >
                    <Text style={styles.clueNumberText}>{isRead ? '✓' : position + 1}</Text>
                  </Pressable>
                );
              })}
            </View>

            {revealed.length === 0 && !answerShown && (
              <Text style={styles.cardHint}>
                👆 {players[turn].name}, escolha um número para a primeira dica
              </Text>
            )}

            {lastClue !== null && !answerShown && (
              <Animated.View
                style={[
                  styles.latestClue,
                  { backgroundColor: theme.soft, transform: [{ scale: clueAnim }] },
                ]}
              >
                <Text style={[styles.latestClueLabel, { color: theme.dark }]}>
                  Nova dica
                </Text>
                <Text style={styles.latestClueText}>{card.clues[lastClue]}</Text>
              </Animated.View>
            )}

            {revealed.length > 1 && (
              <>
                <Pressable onPress={() => setShowPreviousClues((v) => !v)}>
                  <Text style={styles.previousToggle}>
                    {showPreviousClues ? '▾ Ocultar dicas anteriores' : `▸ Ver dicas anteriores (${revealed.length - 1})`}
                  </Text>
                </Pressable>
                {showPreviousClues && (
                  <View style={styles.clueList}>
                    {revealed.slice(0, -1).map((index) => (
                      <Text key={index} style={styles.clueText}>
                        ✓ {card.clues[index]}
                      </Text>
                    ))}
                  </View>
                )}
              </>
            )}
          </View>
        </Animated.View>

        {!answerShown && (
          <Pressable
            onPressIn={() => setReaderPeeking(true)}
            onPressOut={() => setReaderPeeking(false)}
            style={[styles.readerButton, readerPeeking && styles.readerButtonActive]}
          >
            <Text style={styles.readerButtonText}>
              {readerPeeking
                ? `👁️ Resposta: ${card.answer}`
                : `👁️ ${players[reader].name} (leitor): segure para ver a resposta`}
            </Text>
          </Pressable>
        )}

        {!answerShown ? (
          <>
            <Pressable
              style={[styles.bigButton, { backgroundColor: ui.accent }, cluesRead === 0 && styles.disabled]}
              onPress={guessRight}
              disabled={cluesRead === 0}
            >
              <Text style={styles.bigButtonText}>🎯 Acertei! (+{pointsNow})</Text>
            </Pressable>
            <View style={styles.actionRow}>
              <Pressable style={[styles.outlineButton, styles.actionHalf]} onPress={guessWrong}>
                <Text style={styles.outlineButtonText}>↪️ Errei</Text>
              </Pressable>
              <Pressable style={[styles.outlineButton, styles.actionHalf]} onPress={skipCard}>
                <Text style={styles.outlineButtonText}>⏭️ Pular</Text>
              </Pressable>
            </View>
            <Pressable onPress={giveUpCard}>
              <Text style={[styles.smallLink, { color: ui.muted }]}>🏳️ Desistir e revelar a resposta</Text>
            </Pressable>
          </>
        ) : (
          <Pressable style={[styles.bigButton, { backgroundColor: ui.accent }]} onPress={nextCard}>
            <Text style={styles.bigButtonText}>
              {cardIndex + 1 >= deck.length ? '🏆 Ver resultado final' : '🃏 Voltar ao baralho'}
            </Text>
          </Pressable>
        )}

        <Pressable style={styles.endButton} onPress={() => setScreen('ranking')}>
          <Text style={styles.endButtonText}>Encerrar partida</Text>
        </Pressable>
      </ScrollView>
    </PartyBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0f172a' },
  safeInner: { flex: 1 },
  homeContainer: { flex: 1, justifyContent: 'center' },
  container: { padding: 20, paddingBottom: 40, gap: 14 },
  logoBadge: {
    alignSelf: 'center', width: 84, height: 84, borderRadius: 24,
    backgroundColor: '#22c55e', alignItems: 'center', justifyContent: 'center',
    transform: [{ rotate: '-6deg' }], marginTop: 12,
  },
  logoMark: { color: '#052e16', fontSize: 52, fontWeight: '900' },
  title: { color: '#f8fafc', fontSize: 38, fontWeight: '900', textAlign: 'center' },
  subtitle: { color: '#cbd5e1', fontSize: 16, lineHeight: 23, textAlign: 'center' },
  trophy: { fontSize: 64, textAlign: 'center', marginTop: 16 },
  categoryRow: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center',
  },
  categoryPill: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 },
  categoryPillText: { fontWeight: '800', fontSize: 14 },
  sectionTitle: { color: '#f8fafc', fontSize: 18, fontWeight: '700', marginTop: 8 },
  playerRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#1e293b', borderRadius: 14, padding: 12,
  },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  playerName: { color: '#f8fafc', fontSize: 16, fontWeight: '600', flex: 1 },
  remove: { color: '#f87171', fontSize: 18, fontWeight: '700' },
  addRow: { flexDirection: 'row', gap: 10 },
  input: {
    flex: 1, backgroundColor: '#1e293b', color: '#f8fafc',
    borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16,
  },
  smallButton: {
    backgroundColor: '#334155', borderRadius: 14,
    paddingHorizontal: 16, justifyContent: 'center',
  },
  smallButtonText: { color: '#f8fafc', fontWeight: '700' },
  bigButton: {
    backgroundColor: '#22c55e', borderRadius: 16, paddingVertical: 17,
    alignItems: 'center', marginTop: 8,
  },
  bigButtonText: { color: '#052e16', fontSize: 17, fontWeight: '900' },
  ghostButton: {
    borderColor: '#475569', borderWidth: 1, borderRadius: 16,
    paddingVertical: 14, alignItems: 'center',
  },
  ghostButtonText: { color: '#e2e8f0', fontSize: 15, fontWeight: '600' },
  disabled: { opacity: 0.4 },
  hint: { color: '#94a3b8', fontSize: 14, textAlign: 'center' },
  scoreboard: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  scoreChip: {
    backgroundColor: '#1e293b', borderRadius: 999, paddingHorizontal: 12,
    paddingVertical: 6, flexDirection: 'row', gap: 7, alignItems: 'center',
    borderWidth: 2, borderColor: 'transparent',
  },
  avatarSmall: {
    width: 24, height: 24, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarSmallText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  scoreChipName: { color: '#f8fafc', fontWeight: '600' },
  scoreChipPoints: { color: '#4ade80', fontWeight: '900', fontSize: 16 },
  deckBar: {
    height: 8, borderRadius: 4, backgroundColor: '#1e293b', overflow: 'hidden',
  },
  deckBarFill: { height: '100%', borderRadius: 4 },
  deckInfo: { color: '#94a3b8', textAlign: 'center', fontSize: 13, marginTop: -6 },
  card: {
    backgroundColor: '#f8fafc', borderRadius: 28, overflow: 'hidden',
    minHeight: 380, elevation: 8,
    shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  cardHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 20, paddingVertical: 14,
  },
  cardHeaderEmoji: { fontSize: 26 },
  cardHeaderText: {
    color: '#fff', fontSize: 20, fontWeight: '900',
    textTransform: 'uppercase', letterSpacing: 2, flex: 1,
  },
  pointsBadge: {
    backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 999,
    paddingHorizontal: 12, paddingVertical: 5,
  },
  pointsBadgeText: { color: '#0f172a', fontWeight: '900', fontSize: 15 },
  cardBody: { padding: 20, gap: 16 },
  turnText: { color: '#0f172a', fontSize: 21, fontWeight: '800', textAlign: 'center' },
  answer: { color: '#0f172a', fontSize: 32, fontWeight: '900', textAlign: 'center' },
  result: { color: '#334155', fontSize: 16, textAlign: 'center', lineHeight: 23 },
  clueGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center',
  },
  clueNumber: {
    width: 56, height: 56, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  clueNumberLast: { borderWidth: 3, borderColor: '#14532d' },
  clueNumberPressed: { transform: [{ scale: 0.9 }], opacity: 0.85 },
  clueNumberText: { color: '#fff', fontSize: 19, fontWeight: '900' },
  cardHint: { color: '#64748b', fontSize: 15, textAlign: 'center' },
  latestClue: { borderRadius: 16, padding: 16, gap: 4 },
  latestClueLabel: { fontSize: 12, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1.5 },
  latestClueText: { color: '#0f172a', fontSize: 19, lineHeight: 26, fontWeight: '600' },
  clueList: { gap: 6 },
  clueText: { color: '#64748b', fontSize: 14, lineHeight: 20 },
  readerButton: {
    borderColor: '#f59e0b', borderWidth: 1.5, borderStyle: 'dashed',
    borderRadius: 16, paddingVertical: 15, alignItems: 'center',
    backgroundColor: 'rgba(245,158,11,0.08)',
  },
  readerButtonActive: { backgroundColor: 'rgba(245,158,11,0.25)', borderStyle: 'solid' },
  readerButtonText: { color: '#fbbf24', fontSize: 16, fontWeight: '800', textAlign: 'center', paddingHorizontal: 12 },
  actionRow: { flexDirection: 'row', gap: 10 },
  actionHalf: { flex: 1 },
  scoreRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: '#1e293b', borderRadius: 14, padding: 16,
  },
  scoreRowWinner: { backgroundColor: '#14532d', borderColor: '#22c55e', borderWidth: 1.5 },
  medal: { fontSize: 22 },
  score: { color: '#4ade80', fontSize: 16, fontWeight: '900' },
  endButton: { alignItems: 'center', paddingVertical: 8 },
  endButtonText: { color: '#64748b', fontSize: 14 },
  themeRow: { flexDirection: 'row', gap: 8, justifyContent: 'center', flexWrap: 'wrap' },
  themeChip: {
    borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9, borderWidth: 2,
  },
  themeChipText: { fontWeight: '800', fontSize: 14 },
  drawContainer: {
    flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 22,
  },
  deckPressable: { padding: 16 },
  deckStack: { width: 220, height: 310 },
  deckCard: {
    position: 'absolute', width: 220, height: 310, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 }, elevation: 10,
  },
  deckCardBack3: { backgroundColor: '#334155', transform: [{ rotate: '7deg' }, { translateX: 10 }] },
  deckCardBack2: { backgroundColor: '#475569', transform: [{ rotate: '-5deg' }, { translateX: -8 }] },
  deckCardTop: { borderWidth: 6, borderColor: 'rgba(255,255,255,0.85)' },
  deckCardMark: { color: '#fff', fontSize: 110, fontWeight: '900', lineHeight: 120 },
  deckCardLabel: {
    color: '#fff', fontSize: 22, fontWeight: '900',
    textAlign: 'center', letterSpacing: 3, lineHeight: 28,
  },
  confettiLayer: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 560, zIndex: 10,
  },
  outlineButton: {
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.85)', borderRadius: 999,
    paddingVertical: 14, alignItems: 'center',
  },
  outlineButtonText: { color: '#fff', fontSize: 17, fontWeight: '800' },
  smallLink: { textAlign: 'center', fontSize: 14, fontWeight: '600', paddingVertical: 4 },
  previousToggle: { color: '#64748b', fontSize: 14, fontWeight: '700', textAlign: 'center', paddingVertical: 6 },
});
