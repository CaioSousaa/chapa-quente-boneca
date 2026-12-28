# Movimento de câmera contínua: o gráfico em números

Guia para o Claude (ou outra IA) animar câmera e objetos sem cara de robô. Vale para C++, JavaScript, Blender, After Effects ou CSS. Para ver e editar as curvas: https://paullabs.github.io/historias-em-codigo/editor-de-curvas/

## A regra

    valor(t) = valor inicial + deriva × t + soma de cada movimento × curva((t − começo) ÷ duração)

Cada movimento soma o quanto ele muda. Por isso um pode começar **antes** de o outro acabar, e a câmera nunca para.

1. Nada anda em velocidade constante. Todo movimento sai devagar, acelera e freia longo.
2. O movimento seguinte começa de 0,3 a 1,3 s antes de o anterior terminar. Se começar no fim, a velocidade cai a zero e a imagem congela.
3. O movimento **chega** na palavra importante. Mantenha a hora de chegada e adiante só o começo.
4. Depois do último movimento, deixe uma deriva lenta (3 s ou mais, pequena).
5. Para conferir, calcule a menor velocidade entre dois picos e divida pelo menor dos dois picos. Entre 10 % e 85 % está contínuo. Abaixo de 10 %, quase para.
6. Zoom muda por multiplicação: some no logaritmo do zoom, não no zoom.

## As curvas

| Nome | cubic-bezier | Use em |
|---|---|---|
| **Pico** (padrão) | 0.825, 0, 0.15, 1 | câmera que muda de enquadramento, objeto que troca de lugar |
| Pico suave | 0.695, 0, 0.29, 1 | empurrão de câmera, movimentos emendados |
| Freio longo | 0.35, 0, 0, 1 | entrada de objeto, palavra, número |
| Arranque tardio | 1, 0, 0.75, 1 | saída de cena |
| Geo | 0.37, 0, 0.33, 0.98 | deriva longa, fundo |

**Bounce (mola):** passa do alvo, volta e assenta. Expressão e ícone passam de 8 a 14 %, com 2 ou 3 balanços; texto, de 4 a 6 %; câmera, no máximo 3 %, com 1 balanço.

## Em C++

```cpp
#include <cmath>
#include <vector>
// curva de tempo igual ao cubic-bezier(x1, y1, x2, y2)
float bezier(float x, float x1, float y1, float x2, float y2) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  float a = 0, b = 1;
  for (int i = 0; i < 24; i++) { float u = (a + b) / 2, q = 1 - u; (3*x1*u*q*q + 3*x2*u*u*q + u*u*u < x ? a : b) = u; }
  float u = (a + b) / 2, q = 1 - u; return 3*y1*u*q*q + 3*y2*u*u*q + u*u*u;
}
float pico(float x)      { return bezier(x, .825f, 0, .15f, 1); }
float picoSuave(float x) { return bezier(x, .695f, 0, .29f, 1); }
float bounce(float x, float passa = .12f, float voltas = 2) {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const float c = .42f; if (x < c) { float u = x / c; return (1 + passa) * u*u*(3 - 2*u); }
  float u = (x - c) / (1 - c); return 1 + passa * std::cos(u * 3.14159f * (voltas + .5f)) * std::pow(1 - u, 2.2f);
}
struct Movimento { float quando, dura, quanto; float (*curva)(float); };
struct Trilha { float comeca, deriva; std::vector<Movimento> m;
  float operator()(float t) const { float v = comeca + deriva * t; for (auto& k : m) v += k.quanto * k.curva((t - k.quando) / k.dura); return v; } };

// câmera: anda para a direita, aproxima antes de chegar, e segue derivando
Trilha camX   { 0, 4,    { { 0.0f, 2.0f, 300, pico }, { 1.3f, 2.2f, -120, picoSuave } } };
Trilha logZoom{ 0, .01f, { { 1.2f, 1.8f, .45f, pico } } };   // zoom = exp(logZoom(t))
```

## Não faça

- Não use velocidade constante nem um "ease-out" que já sai no máximo.
- Não encoste o começo de um movimento no fim do outro.
- Não mova duas coisas grandes ao mesmo tempo para lados opostos.
- Não deixe a câmera parada por mais de um segundo.
