# Fraseado

Aplicativo web para contrabaixo, violão e guitarra.

- **Gerador:** cria frases de baixo por escala, tom, dificuldade e casa inicial, com som e tablatura.
- **Biblioteca:** 60 frases prontas em 4 coleções.
- **Acordes:** formas pelo braço, filtro sem pestana, CAGED e sequências.
- **Estudo:** mapa da escala, frases salvas e cópia de segurança.

Site estático, sem etapa de build. Para testar no computador:

```bash
python3 -m http.server 8000
```

Ao publicar uma mudança em `sw.js` ou incluir arquivos novos, atualize a lista e o número da versão do cache nesse arquivo.
