# vision-lab

Meus testes com visão computacional no navegador. Cada pasta é um experimento.

Site: https://wallyboy22.github.io/vision-lab/

## De onde veio

Comecei a ver no Instagram uns vídeos de gente controlando coisas na tela com a mão, usando só a câmera. Num deles a pessoa desenhava uma linha no ar e a linha tocava música. Quis fazer um igual para entender como funciona.

## Maestro

https://wallyboy22.github.io/vision-lab/maestro/

Você junta o polegar e o indicador e desenha no ar. Quando abre os dedos, a linha começa a tocar em loop. Quanto mais alto o traço na tela, mais agudo o som. Cada linha nova entra com outro timbre, até oito ao mesmo tempo.

Também dá para:

- usar as duas mãos
- gravar um take de até um minuto, com som, e assistir na hora
- seguir um objeto pela cor, se o modelo da mão não carregar
- desenhar com o dedo na tela, sem câmera

Abra no Chrome ou no Safari do celular e libere a câmera. O vídeo é processado no próprio aparelho e não é enviado para lugar nenhum.

É uma primeira versão. A sensibilidade da pinça ainda precisa de ajuste.

## Como funciona

- **MediaPipe Hand Landmarker**, do Google, acha 21 pontos em cada mão. A distância entre a ponta do polegar e a do indicador diz se a pinça está fechada.
- **Canvas** desenha a câmera, o esqueleto da mão e as linhas.
- **Web Audio** gera as notas, numa escala pentatônica.
- **MediaRecorder** grava o que está na tela junto com o som.

É HTML e JavaScript puro, sem framework e sem build. O MediaPipe vem de CDN, então precisa de internet para carregar.

## Rodar no computador

```
git clone https://github.com/wallyboy22/vision-lab
cd vision-lab
python3 -m http.server
```

Depois abra http://localhost:8000. Abrir o arquivo direto, sem servidor, pode bloquear a câmera.

## Próximo

Um scanner de cabeça, que encaixa um crânio 3D por cima do rosto e parece um raio-x.
