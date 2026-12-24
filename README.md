# Fraseado

Aplicativo web para contrabaixo, violão e guitarra.

- **Gerador:** frases para baixo, violão e guitarra em 4/4, 3/4 e 6/8, com som, tablatura e editor de notas.
- **Biblioteca:** 60 frases para baixo e 60 para violão e guitarra.
- **Acordes:** formas pelo braço, CAGED, ritmos e busca do nome pelas casas marcadas.
- **Músicas:** partes, ordem, banda, capotraste, transposição, frase que segue os acordes, modo palco e repertórios.
- **Estudo:** trilha de aulas, treino do dia, treino de ouvido, afinador, gravações e progresso.
- **Compartilhar:** link com os dados depois do `#` (nada passa por servidor), PDF e MIDI.

Arquivos: `app.js` (base, som e frases), `acordes.js`, `banda.js` (ritmos e músicas), `pratica.js` (microfone, gravação, editor), `palco.js`, `compartilhar.js`, `aulas.js`, `estudo.js`, `frases.js` e `frases-violao.js` (bibliotecas).

## Créditos dos sons

Os arquivos em `sons/` vêm de [tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments), de Nicholaus Brosowsky, sob [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Baixo e guitarra: Karoryfer Samples. Violão: University of Iowa Electronic Music Studios. Foram cortados, tiveram o volume ajustado e foram convertidos para mono. A bateria é sintetizada.

Os dados de cada pessoa ficam só no navegador dela.

Site estático, sem etapa de build. Para testar no computador:

```bash
python3 -m http.server 8000
```

Ao publicar uma mudança em `sw.js` ou incluir arquivos novos, atualize a lista e o número da versão do cache nesse arquivo.
