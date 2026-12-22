# The Apartment: No Way Out

Terror psicológico em pixel art, visto de cima. História completa em três capítulos e quatro finais, do Dia 60 ao Dia 62.

```
npm install
npm start        # abre no navegador
npm run build    # gera dist/
npm test         # um robô joga todos os caminhos até os quatro finais (precisa do Playwright)
```

| | Teclado | Celular |
| --- | --- | --- |
| Andar, correr | Setas ou WASD, Shift | Arraste o polegar em qualquer ponto do lado esquerdo; botão Correr |
| Agir, passar a fala | E, Espaço ou Enter | Botão Agir; toque na tela |
| Itens, diário, menu | Tab, J, Esc | Botões no alto |
| Trocar de irmão (esgoto) | Q | Botão Trocar |
| Prender o ar (armários) | Segure Shift | Segure Correr |

## Onde mexer na história

Todas as falas ficam em arquivos `.txt`, separadas do código:

| Arquivo | O que tem |
| --- | --- |
| `src/historia/capitulo1.txt`, `capitulo2.txt`, `capitulo3.txt` | **As falas de cada capítulo** (os finais estão no 3) |
| `src/historia/lembrancas.txt` | As lembranças do diário |
| `src/historia/config.ts` | Dia inicial, senha do baú, tempo das escolhas e troca de nomes no jogo inteiro |
| `src/historia/missoes.ts` | A lista de missões do diário, com as dicas |
| `src/historia/salas.ts`, `predio.ts` | Mapas: o apartamento e o resto do prédio |
| `src/historia/capitulo1.ts`, `2`, `3` | O que acontece em cada interação e quanto cada escolha pesa |

Formato das falas:

```
== nome_da_cena ==
Ashley (sorrindo): fala
* narração
- opção de escolha
[imagem: nome]                      ilustração de tela cheia; [imagem: fim] tira
[som: nome]                         toca junto com a próxima fala
[se: policia=verdade e não laco]    só aparece se a condição valer; fecha com [fim se]
```

As condições que existem estão em `src/historia/condicao.ts`. Se uma linha do roteiro estiver errada, o jogo aponta
o arquivo e o número dela no console.

## Sistemas

- **Fome** cai com o tempo; quase no zero, começam as alucinações.
- **Sanidade** cai com crueldade, mentira e correr. Abaixo de 25, a tela falha e outra voz entra nas falas.
- **Confiança** (oculta): alta, a Ashley ajuda e dá as respostas; baixa, ela esconde o remédio, se cala e solta a alavanca.
- **Rotas**: cada escolha pesa para Enterro, Apodrecimento ou Caos (`rotaAtual()` em `src/state/index.ts`). Para conseguir
  ir embora no fim, o Andrew precisa ter dito não pelo menos três vezes (`PARA_IR_EMBORA`). Caos exige só escolhas cruéis.
- **Finais**: Enterro, Amanhecer, Apodrecimento e Caos. O jogo guarda os que já foram vistos e deixa voltar ao portão.
- **Diário**: missões principais e extras, e 15 lembranças para achar. Duas delas são jogáveis.
- **Minijogos**: hora certa, quadro de luz, rádio, foto rasgada, cadeado, mala, móveis de empurrar, ronda e alavancas.
- **Save**: automático e três vagas, no navegador. No título dá para começar direto em qualquer capítulo.

## Trocar retratos e ilustrações

- Retratos: `public/assets/faces/<nome>_<expressão>.webp`. Substitua o arquivo mantendo o nome.
- Ilustrações de tela cheia: ponha o arquivo em `public/assets/cenas/` e chame no roteiro com `[imagem: meu_desenho.png]`.
- Refazer os que vêm prontos (cores, expressões, roupas): `node tools/tinta/gera.mjs`. Cada personagem
  é um arquivo em `tools/tinta/`; as ilustrações ficam em `tools/tinta/cenas.mjs`.

## Testes

`npm test` abre o jogo num navegador e aperta as mesmas teclas que uma pessoa. Dá para rodar só uma parte e guardar
capturas de tela: `npm test ./fotos cap3`. `npm test inteiro` joga a mesma partida do começo ao fim, sem pular capítulo.
As partes estão em `tests/partes.mjs`.

## Site e painel de quem joga

`npm run build:site` gera a versão do site, que pede um nick e envia o progresso ao Neon. O `npm run build` comum não envia nada.

- `.github/workflows/pages.yml` põe o site no ar no GitHub Pages a cada push na `main`, quando esta pasta é a raiz do repositório.
- `painel.html#CHAVE` mostra quem jogou, até onde foi, escolhas e finais. A chave não fica no projeto: o servidor guarda só o hash dela em `CHAVE_HASH`.
- `servidor/index.mjs` é a função do Neon (projeto `the-apartment`, função `jogo`) e `servidor/tabela.sql` é a tabela. Mudou a função, precisa enviar de novo ao Neon.

## Arte e som

Retratos e ilustrações foram desenhados para este jogo. Personagens do mapa, cenário e sons vêm de
pacotes livres, montados pelos scripts em `tools/`.
Autores e licenças em `public/creditos.txt`. **Mantenha esse arquivo e a tela de Créditos em qualquer
versão que publicar**: CC-BY, OGA-BY e CC-BY-SA exigem.
