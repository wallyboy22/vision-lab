# vision-lab

Meus testes com visão computacional no navegador. Cada pasta é um experimento. As setas nos cantos de baixo passam de um para o outro (`nav.js`).

Site: https://wallyboy22.github.io/vision-lab/

## De onde veio

Comecei a ver no Instagram uns vídeos de gente controlando coisas na tela com a mão, usando só a câmera. Num deles a pessoa criava uma linha no ar e tocava nela com a mão, como se fosse uma corda. Quis fazer um igual para entender como funciona.

## Maestro

https://wallyboy22.github.io/vision-lab/maestro/

Com uma mão, junte os dedos em pinça, segure meio segundo e puxe: nasce uma corda. Ela fica muda até você passar os dedos por cima, aí vibra, solta faísca e soa. Corda curta é aguda, corda comprida é grave. Passar mais rápido toca mais forte.

O melhor é segurar uma ponta com uma mão e tocar com a outra: a nota vai mudando com o tamanho. São cinco notas (dó, ré, mi bemol, sol e lá bemol), cada uma com a sua cor.

A espera de meio segundo evita criar corda sem querer. Para apagar uma corda, encolha até sumir.

O painel no canto mostra o que o código está entendendo: distância entre os dedos, velocidade e nota.

Com as duas mãos em pinça, junte uma na outra e abra: nasce um tambor, do tamanho em que você soltar. O tamanho escolhe a peça: pequeno é chimbal, depois vêm caixa, tom e bumbo. Toca quando a ponta do dedo entra nele. Para mudar o tamanho, pegue pela borda ou com as duas mãos. Para mudar de lugar, pegue pelo meio.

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

Você mostra as duas mãos e as pontas dos polegares e dos indicadores viram os quatro cantos de uma moldura. O que estiver dentro dela aparece com outro filtro: raio-x, negativo, térmico (só as cores, não mede temperatura) ou contorno. Mexeu a mão, a moldura acompanha.

Com uma mão só em pinça, aparece uma janela pendurada nos dedos, para levar por cima do rosto.

No raio-x, só o pedaço do crânio que está dentro da moldura aparece.

É melhor ter as mãos livres, então apoie o celular em algum lugar.

## Scanner

https://wallyboy22.github.io/vision-lab/scanner/

Um raio-x de brincadeira. O crânio encaixa no seu rosto, gira junto com a cabeça e abre a boca quando você abre.

A página abre no raio-x, que é leve (uns 500 KB de crânio). No ícone da caveira tem a anatomia em cores, que é mais pesada (4 MB) e só é baixada se você escolher, e também as centopeias e os insetos.

Na anatomia, o controle da direita vai entrando: rosto, músculos da face, músculos da mastigação, crânio, cérebro e miolo. Os olhos seguem a sua íris. O botão de etiqueta mostra os nomes das estruturas. O de baixo corta de lado, para ficar metade rosto e metade scanner.

Os insetos e as centopeias andam por fora e por dentro: entram pela órbita, passam sobre o cérebro e saem pelo nariz ou pela boca. O caminho foi calculado na superfície dos ossos.

No miolo aparecem o corpo caloso, os ventrículos (azul), o tálamo (laranja), os núcleos da base (roxo), o hipocampo (verde), o cerebelo e o tronco.

É ilustração. Não mostra nada real de dentro de ninguém e não serve como exame.

Anatomia: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. O encaixe usa doze pontos do rosto. O código procura a posição, o giro, a distância e a altura que melhor explicam esses pontos, contando com a deformação que a câmera causa quando o rosto está perto (`scanner/raiox.js`).

Para o modelo, usei [esta cópia em STL](https://github.com/Kevin-Mattheus-Moerman/BodyParts3D), juntei as peças da cabeça e reduzi para uns 54 mil triângulos no raio-x (`scanner/raiox.bin`) e 400 mil na anatomia (`scanner/cabeca.bin`).

## Mapa

https://wallyboy22.github.io/vision-lab/mapa/

O MapBiomas controlado com as mãos no ar. Uma pinça arrasta, duas pinças dão zoom. Com a mão aberta e inclinada para o lado, o ano vai trocando. O nome da classe aparece onde a ponta do indicador está.

Também dá para usar pela tela, sem câmera.

Os anos vão de 2019 a 2024, que são os publicados num formato que o navegador consegue ler aos pedaços. Não tem servidor no meio: a página lê os arquivos direto e colore com a legenda oficial.

Dados: Projeto MapBiomas (CC-BY-SA 4.0), pelo espelho no [Source Cooperative](https://source.coop/tristangruppwri/mapbiomas). Satélite: Esri World Imagery.

## Detector

https://wallyboy22.github.io/vision-lab/detector/

Com a câmera da frente, mede o rosto: distância até a câmera, giro, inclinação, distância entre as pupilas e as sobrancelhas, tamanho do nariz e da boca, e um palpite da cor dos olhos.

Também diz se a pessoa está de óculos, de brinco e com que cara: feliz, surpresa, brava, com sono. Isso é a expressão do rosto, não o que a pessoa sente. Brinco pequeno costuma escapar, e fone de ouvido pode passar por brinco.

Também mede a mão: comprimento, largura, palmo e cada dedo.

Com a de trás, desenha caixas em volta dos objetos e diz o nome. Conhece 80 tipos, como copo, celular, cadeira e gato.

As medidas são aproximadas. A escala vem da íris, que tem uns 11,7 mm em quase todo adulto. A distância ainda depende da lente de cada celular, então pode errar bastante. A cor dos olhos muda com a luz. Na mão não há uma referência como a íris: o modelo estima o tamanho, então vale mais para comparar um dedo com o outro.

## Como funciona

- **MediaPipe Hand Landmarker**, do Google, acha 21 pontos em cada mão. A distância entre a ponta do polegar e a do indicador diz se a pinça está fechada.
- **MediaPipe Face Landmarker** acha 478 pontos no rosto. Deles saem a posição, o tamanho e o giro da cabeça.
- **MediaPipe Image Segmenter** separa pele, cabelo, roupa e acessórios, para achar óculos e brincos. Roda separado, de tempos em tempos, para não travar a câmera.
- **MediaPipe Object Detector**, com o modelo EfficientDet-Lite0, acha os objetos.
- **geotiff.js** lê só os pedaços do mapa que aparecem na tela, de arquivos de mais de 1 GB.
- **WebGL** desenha o scanner. Os ossos, o cérebro e as estruturas internas são de um modelo de anatomia real. O raio-x soma a luz das bordas do osso, e o brilho em volta é a mesma imagem reduzida e esticada de volta.
- **Canvas** desenha a câmera, o esqueleto da mão e as cordas.
- **Web Audio** toca as notas, em cinco notas que combinam entre si. O som de corda é sintetizado com o algoritmo de Karplus-Strong, e a bateria com osciladores e ruído. Não tem nenhum áudio gravado.
- **MediaRecorder** grava o que está na tela junto com o som.

É HTML e JavaScript puro, sem framework e sem build. A cara de computador dos anos 90 está toda em `retro.css`. O MediaPipe e o geotiff.js vêm de CDN, então a página precisa de internet para carregar.

## Rodar no computador

```
git clone https://github.com/wallyboy22/vision-lab
cd vision-lab
python3 -m http.server
```

Depois abra http://localhost:8000. Abrir o arquivo direto, sem servidor, pode bloquear a câmera.
