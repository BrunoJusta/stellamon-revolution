# Stellamon Battle Revolution

Jogo de batalhas 3D com os Stellamon dos dois jogos. Nome provisório.

## Jogar

Não há nada para compilar: é uma página estática. Serve a pasta e abre `index.html`.

```
python3 -m http.server 8000
```

No Vercel, importa o repositório como projeto estático, sem comando de build.

## O que tem

- 12 arenas. Em cada uma há 4 treinadores seguidos e depois o líder. Uma derrota recomeça a série.
- 109 Stellamon: as últimas evoluções, os lendários e o Lazitty. Máximo de um lendário por equipa.
- Equipa de 6. Antes de cada batalha escolhes quem entra e por que ordem: 3 em singles, 4 em doubles.
- 18 Stellar Forms, uma por batalha.
- 111 animações de golpes, as habilidades e os sons das criaturas de A Sky of Memories.
- 7 itens para segurar, um de cada por equipa.
- Importação do `stellamon-memory.json` de The Missing Note (Options, Export memory), com alcunhas, golpes e shinies.

O progresso fica guardado no browser (`localStorage`, chave `stm_battle`).

## Ficheiros

| Ficheiro | O que faz |
| --- | --- |
| `core.js` | Carregamento, imagem de cinema, céu e luz, câmara, som |
| `arenas.js` | As 12 arenas, a ilha do mapa e a sala da equipa. Equipas dos líderes e treinadores em `GM.ARENAS` |
| `battle.js` | Regras, itens, adversário, planos de câmara, Stellar Forms |
| `stellar.js` | Cutscene das Stellar Forms, a mesma de A Sky of Memories. Gerado |
| `menus.js` | Ecrãs, escolha de equipa, importação, séries, final |
| `stella.js` | Código da sequela (dados, modelos, golpes, habilidades, líderes). Gerado, não editar à mão |
| `roster.js`, `p/` | Plantel e modelos 3D. Gerados |
| `mus/` | Músicas dos dois jogos |
| `tools/` | Geram os ficheiros acima a partir do repositório `stellamon-sequel` |

Para atualizar depois de mudares criaturas ou golpes na sequela, com os dois repositórios lado a lado:

```
python3 tools/build.py
node tools/pack.js
```

`atlas.webp` (os desenhos pequenos) não é gerado por estas ferramentas. Se o plantel mudar, tem de ser refeito pela ordem de `ROSTER`.
