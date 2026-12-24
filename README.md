# vaivem-dados

Lista de negociações do app Vaivém FC (uso pessoal). O app lê `negociacoes.json` do ramo `main`.
As informações vêm da imprensa: rumor não é confirmação do clube.

## Campos de cada item (um por linha)

| Campo | O que é |
|---|---|
| `p` | Nome do jogador. Técnico leva ` (técnico)` no fim |
| `de`, `para` | Id do clube em `clubes.json`, ou o nome escrito se o clube não estiver lá. Também valem `Sem clube`, `A definir` e `Não informado` |
| `st` | `rumor`, `negociacao`, `acertado` ou `oficial` |
| `nota` | Observação curta em português, com palavras próprias. Pode ficar vazia |
| `src`, `url` | Nome e endereço da fonte |
| `data` | Data da notícia (AAAA-MM-DD) |
| `hist` | Opcional. Mudanças de status: `[{"st":"rumor","data":"2026-12-24"}]` |

## Regras

- `rumor`: interesse noticiado. `negociacao`: proposta ou conversa. `acertado`: acordo entre as partes, sem anúncio. `oficial`: anunciado pelo clube.
- Não mudar `p`, `de` e `para` de um item que já existe: o app usa os três para reconhecer o item.
- Só futebol masculino profissional e jogadores com 18 anos ou mais.
- Ao mudar o status, acrescentar ao `hist` o status antigo (se ainda não houver histórico) e o novo.
- Negócio que caiu: remover o item. Rumor sem notícia nova há mais de 45 dias: remover.
- Rodar `python3 validar.py` antes de publicar. Se der ERRO, não publicar.

## Elencos e imagens

A rotina `.github/workflows/elencos.yml` roda quatro vezes por dia, lê a Wikipédia em inglês e grava o que mudou:

- `elencos/<id>.json`: jogadores, posição, país, empréstimos e o endereço da foto (`foto`).
- `escudos.json`: endereço do escudo de cada clube.

O repositório guarda só os endereços das imagens. O app baixa as imagens direto da Wikimedia.
Textos dos elencos: Wikipédia, licença CC BY-SA. Fotos: autor e licença na página de cada jogador (`w`). Escudos: marcas dos clubes.
Não editar esses arquivos à mão, porque a rotina escreve por cima.
