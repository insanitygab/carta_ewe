window.CARTA = {
  // ---------- Geral ----------
  titulo: 'Para você',
  para: 'Ewelin',
  de: 'Gab',                           // aparece na tela de abertura: "de Gab para Ewelin"
  envelopeDica: 'Toque para abrir',
  senha: 'iphone',                         // senha para abrir o envelope ('' = sem senha; não diferencia maiúsculas nem acentos)
  senhaTitulo: 'Qual é a senha?',
  senhaDica: '',                       // texto de ajuda opcional abaixo do campo
  botaoProximo: 'Próximo',

  // ---------- Visual ----------
  data: 'Dezembro de 2026',            // carimbo no topo: 'auto' usa o mês atual, '' remove
  destaques: ['incrível', 'Gab'],             // palavras em outra cor (o nome em "para" já entra). Também vale *assim* no texto
  estrelasCadentes: true,
  solELua: true,                       // Sol e Lua flutuando no céu, pela música
  abertura: true,                      // tela "de ... para ..." antes do envelope (clique para pular)
  envelope3D: true,                    // envelope em 3D (se o PC não suportar, usa o envelope simples)
  ceuMuda: true,                       // o céu vai do pôr do sol à noite durante a leitura
  cursorEstrela: true,                 // estrelinha com rastro no lugar da seta
  tiragemInterativa: true,             // ela escolhe 3 cartas de um leque (false = cartas já na mesa)
  seloVeredito: 'Aprovado pelos astros', // carimbo ao fim do tarô ('' remove)
  easterEgg: true,                     // clicar no emblema (a estrela fica roxa ao passar por cima) solta fogos
  fogosTextos: ['Feliz Natal {para}', 'Feliz Ano Novo também'],
  somAbrir: true,
  volumeSom: 0.5,                      // 0 a 1

  // ---------- Música ----------
  musica: 'assets/musica.mp3',
  volumeMusica: 0.2,                   // 0 a 1

  // ---------- Texto ----------
  velocidadeDigitacao: 85,             // ms por letra
  pausaEntreBlocos: 700,

  // ---------- Carta ----------
  blocos: [
    { tipo: 'texto', conteudo: `Oioi Ewee, então parece que não deu pra enrolar mais a escrita dessa carta, né? aff só pressão pro meu lado tbm 🙄\nmas enfim, curta aí.` },
    { tipo: 'texto', conteudo: `Agora sim começa a carta, não se preocupe KAKAKAKA` },
    { tipo: 'texto', conteudo: `Eu não sei criar um começo e nem fim de cartas, mas consigo fazer o meio, porque é só adições. Mas eu vou me esforçar pra fazer algo que tá sendo cobrado de mim TODO DIAAAAA.\nApesar da minha memória ser bem ruim em uma grande parte do tempo, ainda tem coisas que eu me lembro, e aparentemente não vai desaparecer tão cedo assim da minha cabeça.` },
    { tipo: 'texto', conteudo: `Sendo honesto, eu não me lembro de como foi exatamente lá no começo do comecinho na nossa amizade, começou pelo tiktok, foi para o discord, e paramos de se falar tanto depois de alguns dias até que "recentemente" eu enviei uma mensagem pra você pela primeira vez depois de tanto tempo, e a minha mensagem ficou boiando no vazio, e assim ficou... até coincidentemente em um dia aleatório, você abriu o discord novamente, viu a minha mensagem do século e começamos a se falar novamente, durou pouco mas foi apenas o recomeço, até que migramos para o bom e velho Instagram. Lá inconscientemente nossa amizade ainda se continha, enviando reels bem de vez em quando só pra puxar algum assunto.\nAté que um dia, eu te enviei um reels e voltamos a se falar, e isso continua até hoje.` },
    { tipo: 'texto', conteudo: `Eu quis recitar aqui praticamente como eu me lembro desde o começo, porque eu acho que seria bom dizer que eu não me esqueci de tudo, apesar de sempre estar esquecer de quase tudo. Bom, e isso também é bom porque prova que eu valorizo bem a nossa amizade, já que não lembro nem mesmo como foi muitas partes da minha vida... mas que coisa bosta né KAKAKAKAKAK` },
    { tipo: 'texto', conteudo: `Enfim, cá estou retornando à escrever a carta, depois de enrolar, enrolar, enrolar e enrolar, estou escrevendo novamente.\nEu admiro nossa amizade, apesar de ser virtual. Por alguma razão imagino que não seria tão bom assim pessoalmente.\nEu quero levar essa amizade para o meu próximo ano, e se possível, para as próximas décadas também.` },

    // ---------- Tarô ----------
    // Cada posição sorteia uma de suas "opcoes" a cada leitura.
    // As imagens ficam em assets/cartas (00_fool.jpg até 21_world.jpg).
    {
      tipo: 'taro',
      titulo: 'Tiragem de tarô da nossa amizade',
      intro: 'Antes de continuar, deixa eu ler o nosso futuro. Embaralhei com muito cuidado, e as cartas vão contar três coisas: de onde viemos, onde estamos e para onde vamos.',
      dica: 'Toque nas cartas para virá-las',
      dicaEscolha: 'Escolha 3 cartas do leque',
      cartas: [
        {
          posicao: 'O começo',
          opcoes: [
            {
              nome: 'O Louco',
              imagem: 'assets/cartas/00_fool.jpg',
              texto: 'O Louco é a carta dos começos: alguém que dá o primeiro passo sem saber exatamente aonde vai, só confiando que vale a pena. Ela fala de abrir o coração para o novo, sem plano e sem medo. Foi assim que tudo começou entre nós, e olha só no que deu.',
            },
            {
              nome: 'O Mago',
              imagem: 'assets/cartas/01_magician.jpg',
              texto: 'O Mago é a carta da faísca: aquele momento em que duas pessoas percebem que têm tudo para dar certo juntas. Ela fala de afinidade, de talentos que se completam e de transformar uma ideia em algo real. Nossa história começou assim, com uma conexão que parecia mágica.',
            },
            {
              nome: 'Os Enamorados',
              imagem: 'assets/cartas/06_lovers.jpg',
              texto: 'Os Enamorados falam de conexão verdadeira e de escolher alguém de coração aberto. Aqui, mais do que paixão, ela representa a harmonia entre duas pessoas que se entendem e se escolhem. O que a gente tem nasceu de uma escolha certeira, dos dois lados.',
            },
          ],
        },
        {
          posicao: 'O agora',
          opcoes: [
            {
              nome: 'A Estrela',
              imagem: 'assets/cartas/17_star.jpg',
              texto: 'A Estrela é a carta da esperança, da sinceridade e da paz de estar ao lado de alguém. Ela fala de uma ligação verdadeira, daquelas em que a gente pode ser quem é, sem máscara. É exatamente o que existe entre nós hoje: leve, honesto e incrível.',
            },
            {
              nome: 'A Temperança',
              imagem: 'assets/cartas/14_temperance.jpg',
              texto: 'A Temperança é a carta do equilíbrio e da harmonia, de duas energias que se misturam e ficam melhores juntas. Ela fala de paciência, de entendimento e de uma relação que flui sem esforço. É assim entre nós hoje: tranquilo, equilibrado e muito bom de viver.',
            },
            {
              nome: 'A Força',
              imagem: 'assets/cartas/08_strength.jpg',
              texto: 'A Força não é sobre brutalidade, é sobre coragem gentil, apoio e confiança. Ela fala de quem está ao seu lado nos dias bons e nos difíceis, sem precisar de muitas palavras. Hoje, é isso que somos um para o outro: um lugar seguro, onde um dá força ao outro.',
            },
            {
              nome: 'A Imperatriz',
              imagem: 'assets/cartas/03_empress.jpg',
              texto: 'A Imperatriz é a carta do carinho, do acolhimento e da abundância. Ela fala de cuidar bem de quem a gente gosta e deixar a relação florescer. O que a gente tem hoje está exatamente assim: cheio de afeto, de cuidado e de coisas boas crescendo.',
            },
          ],
        },
        {
          posicao: 'O que vem',
          opcoes: [
            {
              nome: 'O Sol',
              imagem: 'assets/cartas/19_sun.jpg',
              texto: 'O Sol é considerada a melhor carta do baralho: alegria, vitalidade, sucesso e dias de céu aberto. Ela diz que o que já é bom ainda vai ficar melhor, com mais risadas, mais histórias e mais momentos juntos. O que temos já é incrível, e segundo as cartas, o melhor ainda está por vir.',
            },
            {
              nome: 'O Mundo',
              imagem: 'assets/cartas/21_world.jpg',
              texto: 'O Mundo é a carta da realização e da plenitude, a de quem chega num lugar bonito depois de uma boa caminhada. Ela diz que a gente ainda vai abrir portas, viver conquistas e percorrer muito chão juntos. E o melhor: vamos comemorar cada uma delas.',
            },
            {
              nome: 'A Roda da Fortuna',
              imagem: 'assets/cartas/10_wheel_of_fortune.jpg',
              texto: 'A Roda da Fortuna é a carta da boa sorte e das voltas que a vida dá a favor. Ela promete que a gente ainda vai encontrar novas oportunidades, boas surpresas e um monte de histórias para contar. Pelas cartas, a sorte está do nosso lado.',
            },
            {
              nome: 'O Carro',
              imagem: 'assets/cartas/07_chariot.jpg',
              texto: 'O Carro é a carta do avanço e da vitória de quem segue em frente com determinação. Ela diz que vamos continuar andando juntos, rumo a coisas cada vez maiores. Com a gente do mesmo lado, não tem estrada que não valha a pena.',
            },
          ],
        },
      ],
      fechamento: 'Veredito do tarô: uma amizade incrível que ainda vai melhorar mais. Eu nem precisava das cartas para saber disso, mas é bom ter os astros concordando comigo.',
    },

    { tipo: 'texto', conteudo: `Bom, eu tinha falado que iria colocar nessa carta a minha reação sobre o que você escreveu pra mim, então vou ter que dizer né, aff 🙄\nEu achei incrível a carta que você fez pra mim, essa foi a primeira carta que eu recebo de alguém. E eu achei muito lindo, e ainda foi no jeito de programação, que é uma coisa que eu gosto da área de tecnologia.` },
    { tipo: 'texto', conteudo: `Você sabia que na minha vida as coisas acontecem ou por sorte, ou por coincidência? eu não sei pensar, por exemplo agora, só estou escrevendo sem pensar.` },
    { tipo: 'texto', conteudo: `Mesmo que pareça uma merda essa carta porque metade da escrita é só reescrita do começo até agora da nossa amizade, eu me lembrar dessas coisas é um negócio bom. E sim, estou repetindo essa mensagem aqui só pra deixar claro.` },
  ],

  assinatura: 'Com carinho,\nGab',

  // ---------- Emblema ----------
  emblema: 'assets/emblema.png',    // aparece abaixo da assinatura; sem o arquivo, nada é exibido
  emblemaTamanho: 64,                  // altura em px
};
