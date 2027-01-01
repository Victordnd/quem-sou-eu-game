# Quem Sou Eu?

Jogo multiplayer local estilo Perfil, sem tabuleiro: um celular para a mesa,
baralho virtual de cartas com dicas e contagem de pontos por jogador.

## Como funciona

1. Cadastre de 2 a 8 jogadores.
2. O baralho é embaralhado e uma carta é puxada para a tela, com o tema
   (Pessoa, Lugar, Coisa ou Ano).
3. Na sua vez, escolha o número de uma dica para revelá-la. Dicas já lidas
   ganham um check (✓).
4. Acertou? Você ganha pontos conforme o número de dicas lidas: quanto
   menos dicas, mais pontos (de 10 até 1).
5. Errou? A vez passa para o próximo jogador, que escolhe outra dica.
6. No fim do baralho, aparece o ranking final.

## Rodando o projeto

```bash
npm install
npx expo start
```

Escaneie o QR code com o app Expo Go, ou rode em um emulador Android.

## Gerando o APK

Com uma conta gratuita no [Expo](https://expo.dev):

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

O perfil `preview` gera um APK instalável direto no celular.

## Cartas

O banco de cartas fica em `data/cards.json`. Para adicionar uma carta nova,
siga o mesmo formato: `id`, `category`, `answer` e 10 `clues`, da mais
difícil para a mais fácil.

## Roadmap

- [ ] Modo online com salas e código de entrada
- [ ] Mais cartas e categorias
- [ ] Timer por turno (opcional)
