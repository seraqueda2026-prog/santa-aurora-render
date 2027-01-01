# Plano — A Cidade Onde Ninguém Mente (10 min, horizontal 16:9)

Uma linha do tempo contínua de 606,9 s. Detalhe plano a plano em `shotlist.json`.

| Bloco | Tempo (s) | Planos | Takes |
|---|---|---|---|
| ABERTURA — o bolo e a regra | 0.0–41.7 | 18 | 4 |
| DAVI, A CASA E O PRAZO | 41.7–97.5 | 21 | 6 |
| A DESCOBERTA | 97.5–186.6 | 39 | 2 |
| A CIDADE DA VERDADE | 186.6–236.3 | 18 | 6 |
| O PREFEITO | 236.3–300.6 | 24 | 5 |
| O FREEZER | 300.6–349.0 | 24 | 5 |
| A PROPOSTA | 349.0–412.9 | 24 | 5 |
| A DECISÃO | 412.9–456.4 | 14 | 4 |
| A PRAÇA | 456.4–552.5 | 41 | 1 |
| DEPOIS | 552.5–592.8 | 16 | 11 |
| CHAMADA FINAL | 592.8–606.9 | 7 | 1 |

## Câmera (gramática do kit)
- 246 planos = chaves de câmera em 49 takes; há corte só quando muda o cenário. Dentro do take a câmera viaja (arc, pan, dolly, pullpush) e nunca para.
- Take médio: 12.4 s (referência do kit: 3,4–5 s). Chave média: 2.5 s.
- O kit usa dissolve curto na referência, mas o motor não tem; aqui é corte seco.

## Cenários
| Código | Ambiente do kit | Falta construir | Luz |
|---|---|---|---|
| FEIRA | kits/downtown (rua 1930) | barraca de feira com bolos | day |
| AEREA | kits/downtown (rua 1930) | câmera alta sobre o quarteirão, paleta colorida | day |
| RUA | kits/downtown (rua 1930) | casas nos lugares das lojas; placas 14 e 17, muro, portão | day |
| PREF | kits/downtown (rua 1930) | fachada PREFEITURA, fila, balcão | day |
| ESCOLA | kits/downtown (rua 1930) | pátio de escola, cavalete | day |
| ONIBUS | kits/downtown (Car) + NOVO | interior de ônibus | day |
| PRACA | kits/downtown (rua 1930) | coreto, microfone, relógio (StreetClock) | golden |
| PRACA_FIM | kits/downtown (rua 1930) | praça ao fim da tarde | golden |
| MERCADO | kits/grocery (interior) | balcão, freezer | day |
| MERCADO_N | kits/grocery (interior) | freezer, luz apagando | workshop |
| CASA | NOVO interior no estilo do kit (parede/piso/móveis da mercearia + canto de oficina) | sala-cozinha; parede com riscos e frase | workshop |
| CASA_N | NOVO interior no estilo do kit (parede/piso/móveis da mercearia + canto de oficina) | mesma casa à noite, máquina de costura | workshop |
| JANTAR | NOVO interior no estilo do kit (parede/piso/móveis da mercearia + canto de oficina) | mesa baixa de jantar | workshop |
| QUARTO | NOVO interior no estilo do kit (parede/piso/móveis da mercearia + canto de oficina) | quarto de Davi com espelho | workshop |
| QUARTO_NINA | NOVO interior no estilo do kit (parede/piso/móveis da mercearia + canto de oficina) | quarto de Nina | workshop |
| SALA_CELESTE | NOVO interior no estilo do kit (parede/piso/móveis da mercearia + canto de oficina) | sala com janela e retrato | workshop |
| GABINETE | NOVO interior no estilo do kit (parede/piso/móveis da mercearia + canto de oficina) | gabinete com mesa baixa e pasta | workshop |

## Som
- Uma narração; cama de ambiência por cenário, 10–15 dB abaixo da voz; efeitos só onde marcados; master −14 LUFS.
- O motor do kit só toca `voice` e `bed`: efeitos e troca de ambiência precisam de código novo ou mixagem à parte.

## Desvios das regras do kit (roteiro aprovado não foi mudado)
- Ritmo de fala 2.5 palavras/s (kit: 3,3–3,8). Duração 10 min (kit: 45–65 s). Termina com pedido de inscrição (kit desaconselha).
- Legendas no padrão do kit (1–3 palavras). O plano anterior usava uma palavra por vez: confirmar qual.
