/* Textos, notas e objetos = RASCUNHO. A confirmar com cada artista. */
const ARTISTAS={
prince:{faixas:["rockstar","sombras","consequencias"],id:"prince",nome:"Prince",sub:"The Rich",curto:"prince.",arq:"O Louco",frase:"Doido por música.",turno:"Noite",marca:"Olhos brancos",
 corpo:"ficha/corpo2.webp",retrato:"ficha/retrato2.webp",
 notas:[["Rima",8],["Presença",9],["Estilo",10],["Visão",8],["Rua",9]],
 hist:"Vive a música como quem vive um filme. Transforma o próprio guarda-roupa em obra, pinta a jaqueta à mão e leva o caos para dentro da batida. Se a ideia é doida, é por aqui que ela começa.",
 itens:[
  {id:"fone",f:"ficha/fone.webp",nome:"Fone grande",desc:"Nunca sai do pescoço. A batida vem primeiro."},
  {id:"corrente",f:"ficha/corrente.webp",nome:"Corrente fina",desc:"Prata fina, sempre à mostra."},
  {id:"jaqueta",f:"ficha/jaqueta.webp",nome:"Jaqueta customizada",desc:"Pintada e costurada por ele. Cada remendo é uma história."},
  {id:"isqueiro",f:"ficha/isqueiro.webp",nome:"Isqueiro",desc:"Faísca de ideia."},
  {id:"maco",f:"ficha/maco.webp",nome:"Maço de cigarro",desc:"Companhia das madrugadas."},
  {id:"tinta",f:"ficha/tinta.webp",nome:"Pincel e tinta",desc:"Customiza tudo o que veste."},
  {id:"maca",f:"ficha/maca.webp",nome:"Maçã vermelha",desc:"Uma mordida, outra ideia."},
  {id:"aneis",f:"ficha/aneis.webp",nome:"Anéis de prata",desc:"Prata nos dedos, sempre."}],
 lig:[["fone","fone",.44,.21],["isqueiro","isqueiro",.37,.29],["jaqueta","jaqueta",.20,.39],["corrente","corrente",.49,.26],["aneis","anéis",.89,.29],["maco","maço",.75,.45]]},
torres:{faixas:["rockstar","festa","sombras"],id:"torres",nome:"Torres",sub:"",curto:"torres.",arq:"O Menino Rei",frase:"Fez da igreja da rua uma catedral.",turno:"Madrugada",marca:"Coroa no peito",
 corpo:"ficha/torres_corpo.webp",retrato:"ficha/torres_retrato.webp",
 notas:[["Rima",10],["Presença",8],["Estilo",8],["Visão",9],["Rua",9]],
 hist:"Comunicativo e extrovertido, rei por dentro e por fora. Cresceu na frente de uma igreja e decidiu que a rua também podia ter a sua catedral. Escreve de madrugada e entra no palco como quem já nasceu com a coroa.",
 itens:[
  {id:"coroa",f:"ficha/torres_coroa.webp",nome:"Coroa dourada",desc:"Pequena, bordada no peito. Quem é rei não precisa avisar."},
  {id:"relogio",f:"ficha/torres_relogio.webp",nome:"Relógio de prata",desc:"Cada minuto de estúdio conta."},
  {id:"moletom",f:"ficha/torres_jaqueta.webp",nome:"Jaqueta preta",desc:"O uniforme de quem trabalha de madrugada."},
  {id:"colar",f:"ficha/torres_colar.webp",nome:"Colar da catedral",desc:"A miniatura da igreja da rua dele."},
  {id:"caderno",f:"ficha/torres_caderno.webp",nome:"Caderno de letras",desc:"Onde cada verso nasce antes de virar música."},
  {id:"tenis",f:"ficha/torres_tenis.webp",nome:"Tênis branco",desc:"Impecável, até o último degrau."},
  {id:"microfone",f:"ficha/torres_microfone.webp",nome:"Microfone",desc:"O cetro do reinado."},
  {id:"vela",f:"ficha/torres_vela.webp",nome:"Vela acesa",desc:"Luz de igreja. A calma antes do show."}],
 lig:[["colar","colar",.56,.30],["moletom","jaqueta",.20,.45],["caderno","caderno",.27,.57],["coroa","coroa",.75,.31],["relogio","relógio",.88,.58],["tenis","tênis",.84,.92]]},
lipeh:{faixas:["rockstar","festa","consequencias"],id:"lipeh",nome:"MC",sub:"Lipeh",curto:"o L.",arq:"O Cara da Vibe",frase:"É o L que traz a vibe.",turno:"Noite",marca:"Braço pro alto",
 corpo:"ficha/lipeh_corpo.webp",retrato:"ficha/lipeh_retrato.webp",
 notas:[["Rima",8],["Presença",10],["Estilo",9],["Visão",9],["Rua",8]],
 hist:"Quando ele chega, o lugar muda de clima. Levanta o braço, puxa o coro e transforma qualquer cantinho em festa. Se a noite esfria, é o L que traz a vibe de volta.",
 itens:[
  {id:"bone",f:"ficha/lipeh_bone.webp",nome:"Boné desbotado",desc:"Aba curva, quase sempre por baixo do capuz."},
  {id:"oculos",f:"ficha/lipeh_oculos.webp",nome:"Óculos de grau",desc:"Armação fina de metal. Enxerga a festa antes de ela começar."},
  {id:"moletom",f:"ficha/lipeh_jaqueta.webp",nome:"Jaqueta jeans",desc:"Lavada, larga e com capuz. Quando ele tira o capuz, é hora do jogo."},
  {id:"pochete",f:"ficha/lipeh_pochete.webp",nome:"Pochete preta",desc:"Cabe o essencial: letra, isqueiro e a chave do estúdio."},
  {id:"corrente",f:"ficha/lipeh_corrente.webp",nome:"Corrente dourada",desc:"Pesada no peito, com o pingente sempre à mostra."},
  {id:"relogio",f:"ficha/lipeh_relogio.webp",nome:"Relógio preto",desc:"Nunca atrasa pro palco."},
  {id:"pulseira",f:"ficha/lipeh_pulseira.webp",nome:"Pulseira dourada",desc:"Brilha quando ele levanta o braço."},
  {id:"caixa",f:"ficha/lipeh_caixa.webp",nome:"Caixinha de som",desc:"Onde ele está, tem música."}],
 lig:[["bone","boné",.57,.08],["moletom","jaqueta",.28,.38],["pochete","pochete",.40,.58],["oculos","óculos",.65,.135],["corrente","corrente",.50,.235],["relogio","relógio",.93,.52]]},
lazzaro:{faixas:["festa","sombras","consequencias"],id:"lazzaro",nome:"Lazzaro",sub:"",curto:"lz.",arq:"O Malandro Rebelde",frase:"Zona Ouro de SP.",turno:"Madrugada",marca:"LZ no peito",
 corpo:"ficha/lazzaro_corpo.webp",retrato:"ficha/lazzaro_retrato.webp",
 notas:[["Rima",9],["Presença",8],["Estilo",9],["Visão",8],["Rua",10]],
 hist:"Não pede licença: entra. Sempre um passo à frente, de corrente no pescoço e a mente sempre acesa, carrega a Zona Oeste no peito. Para ele, regra é só um convite pra quebrar com estilo.",
 itens:[
  {id:"oculos",f:"ficha/lazzaro_jaqueta.webp",nome:"Corta-vento LZ",desc:"As iniciais no peito. A noite pode esfriar."},
  {id:"bone",f:"ficha/lazzaro_bone.webp",nome:"Boné branco",desc:"Quase nunca na cabeça. Sempre na mão."},
  {id:"dichavador",f:"ficha/lazzaro_dichavador.webp",nome:"Dichavador",desc:"Sempre no bolso. A pausa antes de a ideia vir."},
  {id:"corrente",f:"ficha/lazzaro_corrente.webp",nome:"Corrente dourada",desc:"Zona Ouro de SP."},
  {id:"baseado",f:"ficha/lazzaro_baseado.webp",nome:"Baseado",desc:"Guardado pro depois do corre. A mente fica acesa."},
  {id:"moeda",f:"ficha/lazzaro_moeda.webp",nome:"Moeda dourada",desc:"Cara ou coroa? Ele já virou o jogo."},
  {id:"baralho",f:"ficha/lazzaro_baralho.webp",nome:"Baralho e coringa",desc:"Sempre tem uma carta na manga."},
  {id:"spray",f:"ficha/lazzaro_spray.webp",nome:"Spray amarelo",desc:"Assina o muro antes de assinar o contrato."}],
 lig:[["oculos","jaqueta",.45,.105],["dichavador","dichavador",.20,.50],["moeda","moeda",.27,.58],["baseado","baseado",.68,.30],["corrente","corrente",.60,.25],["bone","boné",.90,.70]]},
mosca:{faixas:["rockstar","festa","sombras","consequencias"],id:"mosca",nome:"m0sca",sub:"Produtor",curto:"m0.",arq:"O Arquiteto do Som",frase:"Fez a batida de tudo.",turno:"Madrugada",marca:"Braços fechados em tinta",
 corpo:"ficha/mosca_corpo.webp",retrato:"ficha/mosca_retrato.webp",
 notas:[["Beat",10],["Mix",9],["Ouvido",10],["Visão",9],["Rua",8]],
 hist:"Zona Oeste, boné baixo e a cabeça sempre numa batida. Produziu a mixtape inteira e prefere o estúdio ao palco: primeiro vem o som, depois o nome. Quando a cabeça cansa, pega o skate e deixa a ideia chegar sozinha.",
 itens:[
  {id:"fone",f:"ficha/mosca_fone.webp",nome:"Fone de estúdio",desc:"No pescoço o dia todo. É onde a mixtape nasceu."},
  {id:"notebook",f:"ficha/mosca_notebook.webp",nome:"Notebook",desc:"Cada faixa começou aqui, numa sessão aberta."},
  {id:"controlador",f:"ficha/mosca_controlador.webp",nome:"Controlador de pads",desc:"Onde a batida ganha mão."},
  {id:"monitor",f:"ficha/mosca_monitor.webp",nome:"Monitor de áudio",desc:"Se soa bem aqui, soa bem em qualquer lugar."},
  {id:"skate",f:"ficha/mosca_skate.webp",nome:"Skate",desc:"Pra limpar a cabeça entre um beat e outro."},
  {id:"guitarra",f:"ficha/mosca_guitarra.webp",nome:"Guitarra",desc:"A cordinha escondida em meio ao trap."},
  {id:"bone",f:"ficha/mosca_bone.webp",nome:"Boné desbotado",desc:"Já viu mais madrugadas que muita gente."},
  {id:"caderno",f:"ficha/mosca_caderno.webp",nome:"Caderno de beats",desc:"Ideias de batida que ainda não viraram nada. Ainda."}],
 lig:[["bone","boné",.52,.05],["guitarra","guitarra",.10,.38],["skate","skate",.20,.95],["fone","fone",.50,.19],["notebook","notebook",.58,.32],["controlador","pads",.84,.55]]}
};

/* versão das imagens (evita cache antigo) */
Object.values(ARTISTAS).forEach(a=>{const v=s=>s+"?v=2215";a.corpo=v(a.corpo);a.retrato=v(a.retrato);a.itens.forEach(i=>i.f=v(i.f))});
/* personagens em render: selecao, fichas e porao */
Object.keys(ARTISTAS).forEach(k=>{const a=ARTISTAS[k];a.palco=a.corpo="palco/"+k+".webp?v=3";a.retrato="palco/"+k+"_retrato.webp?v=3"});
/* video girando na selecao: caixa do corpo no primeiro quadro (cx, topo e base em pixels de 512x1120) */
const GIRA={mosca:{cx:.5059,topo:64,base:1080},torres:{cx:0.4922,topo:136,base:1076},prince:{cx:.4941,topo:114,base:1072},lipeh:{cx:.4668,topo:56,base:1064},lazzaro:{cx:.5117,topo:134,base:1076}};
Object.keys(GIRA).forEach(k=>{ARTISTAS[k].palco="palco/"+k+"_sel.webp?v=4";GIRA[k].v="palco/"+k+"_gira.mp4?v=4"});
/* pontos do corpo (pose nova) onde cada fio da ficha prende */
const PONTOS={
 torres:{colar:[.5,.28],moletom:[.2,.4],caderno:[.3,.58],coroa:[.62,.275],relogio:[.92,.5],tenis:[.8,.97]},
 prince:{fone:[.42,.2],isqueiro:[.06,.55],jaqueta:[.2,.4],corrente:[.5,.26],aneis:[.95,.56],maco:[.7,.6]},
 lipeh:{bone:[.5,.05],moletom:[.2,.34],pochete:[.32,.56],oculos:[.57,.092],corrente:[.5,.265],relogio:[.91,.49]},
 lazzaro:{oculos:[.24,.36],dichavador:[.3,.58],moeda:[.05,.57],baseado:[.68,.42],corrente:[.54,.25],bone:[.95,.58]},
 mosca:{bone:[.52,.05],guitarra:[.05,.56],skate:[.2,.97],fone:[.5,.19],notebook:[.58,.32],controlador:[.95,.56]}};
Object.keys(PONTOS).forEach(k=>ARTISTAS[k].lig.forEach(l=>{const p=PONTOS[k][l[0]];if(p){l[2]=p[0];l[3]=p[1]}}));
