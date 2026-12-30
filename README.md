# vision-lab

Meus testes com visão computacional no navegador. Cada pasta é um experimento.

Site: https://wallyboy22.github.io/vision-lab/

## De onde veio

Comecei a ver no Instagram uns vídeos de gente controlando coisas na tela com a mão, usando só a câmera. Num deles a pessoa criava uma linha no ar e tocava nela com a mão, como se fosse uma corda. Quis fazer um igual para entender como funciona.

## Maestro

https://wallyboy22.github.io/vision-lab/maestro/

Você faz uma pinça com o polegar e o indicador, segura meio segundo e puxa: nasce uma corda. A espera evita criar corda sem querer enquanto toca. Ela fica muda até você passar os dedos por cima, aí balança e soa como corda de violão. Corda curta é aguda, corda comprida é grave. Passar mais rápido toca mais forte.

Para mudar o tamanho, pegue uma das pontas com a pinça e estique ou encurte. Encolher até sumir apaga a corda.

Se em vez de puxar você fizer um círculo com a pinça, nasce um tambor. O tamanho escolhe a peça: pequeno é chimbal, depois vêm caixa, tom e bumbo. Toca quando a ponta do dedo entra nele. Para mudar o tamanho, pegue pela borda. Para mudar de lugar, pegue pelo meio.

Cabem dezesseis peças, entre cordas e tambores.

Também dá para:

- usar as duas mãos
- gravar um take de até um minuto, com som, e assistir na hora
- seguir um objeto pela cor, se o modelo da mão não carregar
- criar e tocar direto na tela, sem câmera

Abra no Chrome ou no Safari do celular e libere a câmera. O vídeo é processado no próprio aparelho e não é enviado para lugar nenhum.

É uma primeira versão. A sensibilidade da pinça ainda precisa de ajuste.

## Moldura

https://wallyboy22.github.io/vision-lab/moldura/

Você mostra as duas mãos e as pontas dos polegares e dos indicadores viram os quatro cantos de uma moldura. O que estiver dentro dela aparece com outro filtro: negativo, térmico (só as cores, não mede temperatura) ou contorno. Mexeu a mão, a moldura acompanha.

Precisa das duas mãos livres, então apoie o celular em algum lugar.

A ideia é evoluir para um raio-x de mentira dentro da moldura.

## Como funciona

- **MediaPipe Hand Landmarker**, do Google, acha 21 pontos em cada mão. A distância entre a ponta do polegar e a do indicador diz se a pinça está fechada.
- **Canvas** desenha a câmera, o esqueleto da mão e as cordas.
- **Web Audio** toca as notas, numa escala pentatônica. O som de corda é sintetizado com o algoritmo de Karplus-Strong, e a bateria com osciladores e ruído. Não tem nenhum áudio gravado.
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
