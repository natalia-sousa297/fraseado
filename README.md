# Fraseado

Aplicativo web para contrabaixo, violão e guitarra.

- **Gerador:** frases para baixo de 4 ou 5 cordas, violão e guitarra, com som e tablatura.
- **Biblioteca:** 60 frases prontas para baixo em 4 coleções.
- **Acordes:** formas pelo braço, filtro sem pestana, CAGED e ritmos.
- **Músicas:** banda de acompanhamento, formas, capotraste, transposição e frase que segue os acordes.
- **Estudo:** treino do dia, treino de ouvido, afinador, progresso, mapa da escala e cópia de segurança.

Arquivos: `app.js` (base, som e frases), `acordes.js`, `banda.js` (ritmos e músicas), `estudo.js` e `frases.js` (biblioteca).
Os dados de cada pessoa ficam só no navegador dela.

Site estático, sem etapa de build. Para testar no computador:

```bash
python3 -m http.server 8000
```

Ao publicar uma mudança em `sw.js` ou incluir arquivos novos, atualize a lista e o número da versão do cache nesse arquivo.
