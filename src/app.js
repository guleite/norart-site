(function(){
'use strict';

/* ================= utilidades ================= */
const $=(s,el=document)=>el.querySelector(s);
const $$=(s,el=document)=>Array.from(el.querySelectorAll(s));
const ZAP='5561981532529';
const zap=m=>'https://wa.me/'+ZAP+'?text='+encodeURIComponent(m);
const virg=n=>String(Math.round(n*10)/10).replace('.',',');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const memo={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const REDUZ=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const SETA='<svg aria-hidden="true"><use href="#i-seta"/></svg>';
let toastT;
function avisar(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),2600)}
function copiar(texto){
  const ok=()=>avisar('Copiado');
  const alt=()=>{const ta=document.createElement('textarea');ta.value=texto;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();let feito=false;try{feito=document.execCommand('copy')}catch(e){}ta.remove();feito?ok():avisar('Não deu para copiar. Selecione o texto e copie manualmente.')};
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(texto).then(ok,alt)}else alt()}catch(e){alt()}
}
if(!REDUZ)document.documentElement.classList.add('anima');

/* ================= dados ================= */
/* Molduras do catálogo. As fotos ficam em img/catalogo/molduras/<id>-1.jpg (fundo branco),
   -2.jpg (detalhe) e -3.jpg (ambientada); -1p.jpg é a miniatura dos cartões.
   img/molduras/<id>.jpg é a textura usada pelo provador (border-image), e "slice" diz onde a
   moldura termina nessa textura. "perfil" é a largura aproximada em cm, usada só na escala
   da simulação. */
const MOLDURAS=[
  {id:'folhagem',nome:'Dourada Folhagem Patinada',grupo:'classicas',perfil:8,slice:159,tom:'Dourado com pátina escura',desc:'Perfil largo com folhagens em relevo e acabamento dourado patinado. A pátina escurece o fundo dos entalhes e deixa o ouro aparecer só nos relevos, com o ar das molduras de museu.',indicacao:'Pinturas a óleo, retratos e paisagens clássicas'},
  {id:'barroca',nome:'Dourada Barroca Envelhecida',grupo:'classicas',perfil:9,slice:157,tom:'Ouro envelhecido sobre fundo escuro',desc:'Volutas e ornamentos barrocos sobre fundo escurecido, com a douração gasta de propósito nos pontos altos. É a moldura de aparência mais antiga da coleção.',indicacao:'Naturezas-mortas, obras sacras e espelhos de destaque'},
  {id:'dourada-larga',nome:'Dourada Lisa Larga',grupo:'classicas',perfil:8,slice:150,tom:'Dourado brilhante',desc:'Perfil largo e côncavo em dourado luminoso, sem ornamentos. Tem a nobreza da folha de ouro com linhas limpas, que também funcionam em ambientes contemporâneos.',indicacao:'Telas abstratas, gravuras e obras de grande formato'},
  {id:'espelho-dourado',nome:'Espelho Dourado Ornamentado',grupo:'classicas',perfil:7,slice:122,tom:'Dourado envelhecido',espelho:true,desc:'Moldura ornamentada com arabescos e fileira de contas, montada com espelho. Amplia o ambiente e vira peça de destaque sobre aparadores e lareiras.',indicacao:'Halls, salas de jantar e lavabos'},
  {id:'caixa-freijo',nome:'Caixa Freijó com Paspatur',grupo:'madeiras',perfil:1.5,slice:56,tom:'Madeira clara em tom freijó',desc:'Caixa fina em tom freijó, madeira amazônica clara e estável, com paspatur branco que afasta a imagem do vidro e dá respiro à composição.',indicacao:'Fotografias, ampliações e gravuras'},
  {id:'verde-oliva',nome:'Verde Oliva',grupo:'cores',perfil:5,slice:96,tom:'Verde oliva fosco',desc:'Perfil escalonado em verde oliva fosco, um tom terroso que conversa com plantas, linho e madeira. Traz cor sem pesar na parede.',indicacao:'Gravuras botânicas, desenhos e quartos'},
  {id:'terracota',nome:'Terracota',grupo:'cores',perfil:4,slice:76,tom:'Terracota acetinado',desc:'Perfil com degraus suaves na cor do barro cozido. Aquece a parede e combina com obras de tons terrosos.',indicacao:'Ilustrações, abstratos quentes e salas com madeira e palha'},
  {id:'pinus',nome:'Pinus Natural',grupo:'madeiras',perfil:4.5,slice:86,tom:'Madeira crua clara',desc:'Pinus em tom cru, uma madeira clara e leve de veios aparentes, com frisos no perfil. Deixa a obra como protagonista e combina com ambientes de estilo escandinavo.',indicacao:'Desenhos, fotografias e pôsteres'},
  {id:'rosa',nome:'Rosa',grupo:'cores',perfil:4,slice:80,tom:'Rosa acetinado',desc:'Perfil reto e liso em rosa acetinado. Delicada e atual, dá um toque de cor sem disputar atenção com a imagem.',indicacao:'Quartos infantis, ilustrações e fotos de família'},
  {id:'vermelha',nome:'Vermelha',grupo:'cores',perfil:3.5,slice:67,tom:'Vermelho laqueado',desc:'Laca vermelha de brilho intenso em perfil reto. Uma moldura de personalidade, que transforma o quadro no ponto focal da parede.',indicacao:'Pôsteres, arte pop e obras gráficas'},
  {id:'jacaranda',nome:'Jacarandá Escuro',grupo:'madeiras',perfil:5,slice:101,tom:'Madeira escura em tom jacarandá',desc:'Acabamento inspirado no jacarandá, madeira brasileira de cerne escuro e veios pretos marcantes, uma das mais valorizadas da marcenaria tradicional. Sóbria e elegante.',indicacao:'Escritórios, gravuras em preto e branco e fotos de arquitetura'},
  {id:'branca-patinada',nome:'Branca Patinada',grupo:'madeiras',perfil:3.5,slice:69,tom:'Branco com pátina',desc:'Branco com pátina leve, que deixa os veios da madeira aparecerem por baixo da pintura, no estilo decapê. Clara, rústica e acolhedora.',indicacao:'Fotografias de praia, aquarelas e ambientes claros'}
];
const MOLD={};MOLDURAS.forEach(m=>MOLD[m.id]=m);
const GRUPOS_MOLD={classicas:'Clássica dourada',madeiras:'Madeira',cores:'Cor'};
const fotoMold=(id,n)=>'img/catalogo/molduras/'+id+'-'+n+'.jpg';
const largura=M=>M.perfil>=6.5?'Perfil largo':M.perfil>=4?'Perfil médio':'Perfil fino';

/* Porta-retratos e bandejas: catálogo para consulta. Não há venda online; cada peça
   termina num pedido pelo WhatsApp. */
const CATALOGO={
  'porta-retratos':{
    singular:'Porta-retrato',artigo:'o porta-retrato',pasta:'img/catalogo/porta-retratos/',extra:['Mais opções','Outros modelos, tamanhos e cores na loja'],
    grupos:{texturas:'Texturas',cores:'Cores',classicos:'Clássicos'},
    itens:[
      {id:'tweed',nome:'Tweed Preto e Branco',grupo:'texturas',material:'Tecido tweed com fios dourados',desc:'Revestido em tecido tipo tweed, com trama preta e branca e fios dourados. Lembra a alfaiataria clássica e traz textura para estantes e mesas.',uso:'Estantes, escritórios e closets'},
      {id:'palhinha-marinho',nome:'Palhinha Azul Marinho',grupo:'texturas',material:'Trama de palhinha em azul marinho',desc:'A trama da palhinha indiana, presente no mobiliário brasileiro desde os anos 1950, em versão azul marinho. Une o desenho artesanal a uma cor sóbria.',uso:'Quartos, mesas de cabeceira e escritórios'},
      {id:'madreperola',nome:'Madrepérola',grupo:'texturas',material:'Mosaico de madrepérola com filete prateado',desc:'Mosaico de madrepérola com reflexos perolados e filete interno prateado. Uma peça luminosa e delicada, que valoriza fotos de casamento e de família.',uso:'Penteadeiras, aparadores e presentes'},
      {id:'vidro-borda-preta',nome:'Vidro com Borda Preta',grupo:'classicos',material:'Vidro transparente com faixa preta',desc:'Placa de vidro transparente com uma faixa preta emoldurando a foto. A imagem parece flutuar, num visual leve e contemporâneo.',uso:'Escritórios, mesas de trabalho e ambientes modernos'},
      {id:'couro-caramelo',nome:'Couro Caramelo',grupo:'texturas',material:'Revestimento em couro caramelo',desc:'Revestido em couro liso caramelo, com cantos bem marcados. Clássico e sóbrio, combina com madeira escura e com livros.',uso:'Escritórios, bibliotecas e presentes'},
      {id:'juta',nome:'Juta Natural',grupo:'texturas',material:'Trama de fibra de juta',desc:'Trama em fibra natural de juta, em tom areia. Traz o aconchego das fibras naturais e valoriza o trabalho feito à mão.',uso:'Salas, varandas e casas de praia'},
      {id:'vinho',nome:'Vinho Laqueado',grupo:'cores',material:'Laca vinho com filete dourado',desc:'Laca vinho de alto brilho com filete dourado por dentro. Elegante e tradicional, lembra os móveis clássicos de madeira nobre.',uso:'Escritórios, salas de estar e retratos de família'},
      {id:'amarelo',nome:'Amarelo',grupo:'cores',material:'Perfil arredondado em amarelo',desc:'Perfil arredondado em amarelo vibrante. Alegre e luminoso, é ótimo para fotos de viagem, de crianças e de momentos felizes.',uso:'Quartos infantis, cozinhas e escritórios criativos'},
      {id:'azul-royal',nome:'Azul Royal',grupo:'cores',material:'Perfil reto em azul royal',desc:'Perfil reto em azul royal intenso, de acabamento acetinado. Uma cor marcante, que se destaca em estantes claras.',uso:'Quartos, escritórios e decoração náutica'},
      {id:'dourado-ornamentado',nome:'Dourado Ornamentado',grupo:'classicos',material:'Dourado envelhecido com relevos',desc:'Relevos ornamentados e fileira de contas em dourado envelhecido. A moldura clássica em escala de porta-retrato.',uso:'Retratos, fotos antigas e aparadores clássicos'}
    ]
  },
  bandejas:{
    singular:'Bandeja',artigo:'a bandeja',pasta:'img/catalogo/bandejas/',extra:['Mais opções','Outros modelos na loja e também sob medida'],
    grupos:{espelhadas:'Espelho e vidro',pes:'Com pés',madeira:'Madeira'},
    itens:[
      {id:'espelhada',nome:'Espelhada',grupo:'espelhadas',material:'Espelho com bordas de vidro',desc:'Fundo e laterais retas em espelho, com bordas de vidro aparentes. Multiplica a luz e organiza perfumes, cremes e sabonetes no banheiro ou na penteadeira.',uso:'Banheiros, lavabos e penteadeiras'},
      {id:'vidro-branco',nome:'Vidro Branco',grupo:'espelhadas',material:'Vidro pintado de branco',desc:'Vidro pintado de branco por baixo, com bordas transparentes. Clara e versátil, serve taças e drinks e também organiza o aparador.',uso:'Aparadores, bares e mesas postas'},
      {id:'madeira-pes-dourados',nome:'Madeira com Espelho e Pés Dourados',grupo:'pes',material:'Madeira, espelho bisotado e pés dourados',desc:'Moldura de madeira com fundo de espelho bisotado, apoiada em quatro pés dourados trabalhados. Estilo clássico para perfumes e joias.',uso:'Penteadeiras, closets e mesas de cabeceira'},
      {id:'branca-pes-dourados',nome:'Branca com Pés Dourados',grupo:'pes',material:'Laca branca, filete espelhado e pés dourados',desc:'Laca branca brilhante, filete espelhado e pés quadrados dourados. Limpa e sofisticada, valoriza velas, vasos e livros na mesa de centro.',uso:'Mesas de centro, aparadores e lavabos'},
      {id:'preta-fume',nome:'Preta com Espelho Fumê',grupo:'pes',material:'Vidro preto, espelho fumê e pés dourados',desc:'Laterais em vidro preto com filetes dourados, fundo de espelho fumê e pés dourados. Elegante e noturna, combina com salas de madeira escura.',uso:'Mesas de centro, bares e escritórios'},
      {id:'fume-alcas',nome:'Espelho Fumê com Alças Pretas',grupo:'espelhadas',material:'Espelho fumê e vidro preto',desc:'Placa de espelho fumê sobre base de vidro preto, com alças em degrau nas laterais. Plana e minimalista, apoia velas e objetos sem esconder o desenho da mesa.',uso:'Mesas de centro e aparadores'},
      {id:'espelhada-inclinada',nome:'Espelhada com Laterais Inclinadas',grupo:'espelhadas',material:'Espelho com bordas de vidro',desc:'Laterais espelhadas abertas em ângulo, que refletem o que está dentro e deixam a peça mais leve. Perfeita para taças, decanters e cristais.',uso:'Bares, aparadores e salas de jantar'},
      {id:'madeira-escura',nome:'Madeira Escura com Espelho',grupo:'madeira',material:'Madeira escura e espelho',desc:'Caixa alongada de madeira escura com fundo e paredes internas espelhadas. O espelho duplica velas e difusores e ilumina o canto do aparador.',uso:'Aparadores, halls de entrada e banheiros'},
      {id:'madeira-mel',nome:'Madeira Mel com Espelho',grupo:'madeira',material:'Madeira em tom mel e espelho',desc:'O mesmo desenho alongado em madeira tom mel, de veios aparentes, com interior espelhado. Calorosa e natural.',uso:'Salas, aparadores e escritórios'},
      {id:'madeira-clara',nome:'Madeira Clara com Espelho',grupo:'madeira',material:'Madeira clara e espelho',desc:'Versão em madeira clara natural, com interior espelhado. Leve e luminosa, funciona como centro de mesa com velas e vasos.',uso:'Mesas de jantar, aparadores e quartos'}
    ]
  }
};
Object.values(CATALOGO).forEach(C=>{C.porId={};C.itens.forEach(it=>C.porId[it.id]=it)});
const fotoItem=(cat,id,n)=>CATALOGO[cat].pasta+id+'-'+n+'.jpg';
const msgItem=(cat,it)=>'Olá, Norart! Vi '+CATALOGO[cat].artigo+' "'+it.nome+'" no catálogo do site e gostaria de saber valores e disponibilidade.';
const PASSES={
  nenhum:{nome:'Sem'},
  branco:{nome:'Branco',cor:'#F8F6F1'},
  marfim:{nome:'Marfim',cor:'#EFE7D7'},
  preto:{nome:'Preto',cor:'#24211F',escuro:true},
  duplo:{nome:'Duplo com filete',cor:'#F4EEE3',filete:true}
};
const VIDROS={
  nenhum:{nome:'Sem vidro',info:'Para telas e obras com verniz, que precisam respirar.'},
  comum:{nome:'Comum',info:'Protege contra poeira e toque, mas reflete a luz do ambiente.'},
  ar:{nome:'Antirreflexo',info:'Leitura nítida mesmo com janela ou luminária ao lado.'},
  museu:{nome:'Museu',info:'Antirreflexo com filtro UV, para obras e fotografias de valor.'}
};
const OBRAS={abstrata:{src:'img/obra-abstrata.jpg',r:1128/1400},ipe:{src:'img/obra-ipe.jpg',r:1400/939},sua:{src:'',r:1}};
const R_CENA=1920/1434;
const CENAS={
  sala:{img:'img/cena-sala.jpg',largura:432,cx:.505,base:.69,folga:22,py:.7,nota:'Escala real: o sofá tem 2,5 m de largura.'},
  quarto:{img:'img/cena-quarto.jpg',largura:356,cx:.498,base:.566,folga:18,py:.55,nota:'Escala real: a cabeceira tem 2 m de largura.'},
  aparador:{img:'img/cena-aparador.jpg',largura:294,cx:.502,base:.666,folga:24,py:.7,nota:'Escala real: o aparador tem 1,8 m de largura.'},
  detalhe:{fit:true,nota:'Vista aproximada para conferir moldura, passe-partout e vidro.'}
};
const VIDROS_SERV=[
  ['Espelhos sob medida','Lapidados, bisotados, orgânicos ou com moldura, na medida da parede.'],
  ['Box para banheiro','Projeto, vidro temperado e instalação com acabamento de alto padrão.'],
  ['Vidros para mesas e móveis','Tampos, prateleiras e portas de armário com borda polida.'],
  ['Portas e divisórias de vidro','Ambientes integrados com segurança e leveza.'],
  ['Reposição de vidros','Troca de vidros quebrados ou riscados em quadros e móveis.'],
  ['Manutenção','Portas, molas hidráulicas, janelas e box.']
];
const PROJETOS=[
  {img:'img/real/proj-exposicao.jpg',r:1.2432,titulo:'Exposição artística',tags:'molduras corporativo',cls:'obra--larga',cat:'Molduras · Exposição',texto:'Obras de uma mostra emolduradas e montadas com alinhamento e espaçamento planejados para o percurso do visitante.',produto:'Molduras e montagem de exposição',acab:'Molduras em madeira, alinhamento',amb:'Galeria'},
  {img:'img/real/obj-colecao.jpg',r:0.6717,titulo:'Coleção de lembranças',tags:'molduras residencial',cls:'',cat:'Molduras · Colecionáveis',texto:'Ingressos, broches e miniaturas de viagem organizados em uma caixa preta profunda com vidro.',produto:'Caixa preta profunda',acab:'Fundo preto, vidro',amb:'Residencial'},
  {img:'img/real/proj-colecionador.jpg',r:0.7222,titulo:'Camisa olímpica entre vidros',tags:'molduras residencial',cls:'',cat:'Molduras · Colecionador',texto:'Peça de coleção montada entre vidros em moldura branca, para preservar e destacar a camisa.',produto:'Moldura com vidro duplo',acab:'Moldura branca, vidro',amb:'Residencial'},
  {img:'img/real/proj-residencial.jpg',r:1.2451,titulo:'Pintura na sala',tags:'molduras residencial',cls:'',cat:'Molduras · Residencial',texto:'Pintura de cores intensas em caixa preta, que dá contorno à obra sem disputar atenção.',produto:'Caixa preta',acab:'Moldura caixa, sem vidro',amb:'Residencial'},
  {img:'img/real/obj-cocar.jpg',r:0.5469,titulo:'Objeto afetivo',tags:'molduras residencial',cls:'',cat:'Molduras · Objetos',texto:'Peças artesanais fixadas sobre fundo claro em caixa de madeira, com profundidade para o volume.',produto:'Caixa em madeira',acab:'Fundo off-white',amb:'Residencial'},
  {img:'img/real/proj-fotografia.jpg',r:1.2382,titulo:'Obra autoral',tags:'molduras',cls:'',cat:'Molduras · Obra autoral',texto:'Obra recebendo moldura clara na loja, conferida peça por peça antes da entrega.',produto:'Moldura em madeira clara',acab:'Acabamento natural',amb:'Loja Norart'},
  {img:'img/real/proj-corporativo.jpg',r:1.2403,titulo:'Díptico no escritório',tags:'molduras corporativo',cls:'obra--larga',cat:'Molduras · Corporativo',texto:'Duas fotografias de árvores em molduras de madeira clara, alinhadas como um único painel.',produto:'Molduras em madeira clara',acab:'Passe-partout branco, vidro',amb:'Ambiente corporativo'},
  {img:'img/proj-quarto.jpg',r:1.3273,titulo:'Fotografia do ipê no quarto',tags:'molduras residencial',cls:'obra--larga',cat:'Molduras · Residencial',texto:'Fotografia de paisagem do cerrado em moldura fina de madeira clara, sobre a cabeceira.',produto:'Moldura em madeira clara',acab:'Madeira natural, vidro antirreflexo',amb:'Residencial'},
  {img:'img/real/obj-gravura-preta.jpg',r:0.8019,titulo:'Gravura em relevo',tags:'molduras residencial',cls:'',cat:'Molduras · Gravura',texto:'Gravura com relevo em moldura preta e passe-partout branco, que valoriza sombras e recortes.',produto:'Moldura preta com passe-partout',acab:'Passe-partout branco',amb:'Residencial'},
  {img:'img/proj-espelho-arco.jpg',r:0.8,titulo:'Espelho em arco',tags:'vidros residencial',cls:'',cat:'Espelhos · Residencial',texto:'Espelho de chão em arco com moldura metálica fina, apoiado na parede para ampliar a sala.',produto:'Espelho com moldura',acab:'Moldura metálica preta',amb:'Residencial'},
  {img:'img/real/obj-gravura-ave.jpg',r:0.9619,titulo:'Gravura minimalista',tags:'molduras residencial',cls:'',cat:'Molduras · Gravura',texto:'Gravura delicada com muito respiro, em moldura fina de madeira.',produto:'Moldura fina em madeira',acab:'Fundo branco amplo',amb:'Residencial'},
  {img:'img/cat-espelhos.jpg',r:0.8,titulo:'Espelho orgânico no lavabo',tags:'vidros residencial',cls:'',cat:'Espelhos · Residencial',texto:'Espelho de formato livre com iluminação de LED por trás, desenhado para a bancada.',produto:'Espelho orgânico',acab:'LED embutido',amb:'Residencial'},
  {img:'img/proj-escritorio.jpg',r:1.3273,titulo:'Trio botânico',tags:'molduras residencial corporativo',cls:'obra--larga',cat:'Molduras · Escritório',texto:'Três gravuras botânicas em caixa preta com passe-partout branco largo, alinhadas sobre a mesa.',produto:'Caixa preta',acab:'Passe-partout branco 6 cm',amb:'Escritório'},
  {img:'img/proj-tampo.jpg',r:1.34,titulo:'Tampo de vidro',tags:'vidros residencial',cls:'',cat:'Vidros · Residencial',texto:'Vidro temperado com borda lapidada, cortado na medida do tampo para proteger a madeira.',produto:'Tampo de vidro temperado',acab:'Borda lapidada e polida',amb:'Sala de jantar'}
];

/* ================= moldura real (border-image) ================= */
function medidas(c){const M=MOLD[c.mold],P=PASSES[c.passe]||PASSES.nenhum;const p=(!M.semPasse&&P.cor)?(+c.passeW||0):0;return{W:c.w+2*p+2*M.perfil,H:c.h+2*p+2*M.perfil,p}}
function criarQuadro(){const q=document.createElement('div');q.className='quadro';q.innerHTML='<img class="quadro__obra" alt=""><span class="quadro__vidro"></span>';return q}
function aplicarQuadro(q,c,s,pos){
  const M=MOLD[c.mold],md=medidas(c),P=PASSES[c.passe]||PASSES.nenhum;
  if(q.dataset.m!==M.id){
    q.style.borderImageSource='url("img/molduras/'+M.id+'.jpg")';q.style.borderImageSlice=String(M.slice);
    if(q.dataset.m&&!REDUZ){q.classList.remove('troca');void q.offsetWidth;q.classList.add('troca')}
    q.dataset.m=M.id;
  }
  q.style.borderWidth=Math.max(2,M.perfil*s)+'px';
  q.style.padding=(md.p*s)+'px';
  q.style.backgroundColor=md.p?P.cor:'#1d1a17';
  q.classList.toggle('com-passe',!!md.p&&!P.escuro&&!P.filete);
  q.classList.toggle('passe-preto',!!md.p&&!!P.escuro);
  q.classList.toggle('passe-duplo',!!md.p&&!!P.filete);
  q.style.setProperty('--fil',Math.max(4,.8*s)+'px');
  q.style.setProperty('--sy',Math.max(6,1.1*s)+'px');q.style.setProperty('--sb',Math.max(14,2.8*s)+'px');
  q.dataset.vidro=c.vidro||'nenhum';
  q.style.width=(md.W*s)+'px';q.style.height=(md.H*s)+'px';
  if(pos){q.style.left=pos.x+'px';q.style.top=pos.y+'px'}
  const img=q.querySelector('img');if(img.getAttribute('src')!==c.src)img.src=c.src;
  return md;
}
function layoutCena(key,Ws,Hs,Wc,Hc){
  const C=CENAS[key];
  if(C.fit){const s=Math.min(Ws*.62/Wc,Hs*.72/Hc);return{s,x:(Ws-Wc*s)/2,y:(Hs-Hc*s)/2}}
  const iw=Math.max(Ws,Hs*R_CENA),ih=iw/R_CENA,ox=(Ws-iw)/2,oy=(Hs-ih)*C.py,s=iw/C.largura;
  const bottom=oy+C.base*ih-C.folga*s;let top=bottom-Hc*s;if(top<16)top=16;
  return{s,x:ox+C.cx*iw-Wc*s/2,y:top};
}
function montarCena(el,key){
  const C=CENAS[key];el.dataset.cena=key;
  el.classList.toggle('cena--lisa',!!C.fit);
  el.innerHTML=C.fit?'':'<img class="cena__foto" src="'+C.img+'" alt="" style="object-position:50% '+(C.py*100)+'%">';
  const q=criarQuadro();el.appendChild(q);return q;
}
function encaixar(box,q,c,margem){
  const md=medidas(c),W=box.clientWidth,H=box.clientHeight;if(!W||!H)return;
  const s=Math.min(W*(margem||.7)/md.W,H*(margem||.7)/md.H);
  aplicarQuadro(q,c,s,{x:(W-md.W*s)/2,y:(H-md.H*s)/2});q.style.position='absolute';
}

/* ================= revelações e contadores ================= */
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;const el=e.target;el.classList.add('visto');io.unobserve(el);
  $$('[data-conta]',el).concat(el.matches('[data-conta]')?[el]:[]).forEach(contar);
}),{rootMargin:'0px 0px -8% 0px',threshold:.1}):null;
function observar(root){if(!io){$$('.rv,.rv-img,.rv-linha',root).forEach(e=>e.classList.add('visto'));return}$$('.rv,.rv-img,.rv-linha',root).forEach(e=>{if(!e.classList.contains('visto'))io.observe(e)})}
function contar(el){
  if(el.dataset.contado)return;el.dataset.contado='1';const alvo=+el.dataset.conta;if(REDUZ){el.textContent=alvo;return}
  const t0=performance.now(),d=1600;const passo=t=>{const k=Math.min(1,(t-t0)/d),e=1-Math.pow(1-k,3);el.textContent=Math.round(alvo*e);if(k<1)requestAnimationFrame(passo)};requestAnimationFrame(passo);
}

/* ================= cartões ================= */
function cardMoldura(M,d){
  return '<a class="produto produto--foto rv" style="--d:'+(d||0)+'s" href="#produto-'+M.id+'" data-linha="'+M.grupo+'"><div class="produto__img"><img src="'+fotoMold(M.id,'1p')+'" alt="Moldura '+esc(M.nome)+'" loading="lazy"><img class="produto__alt" src="'+fotoMold(M.id,'3p')+'" alt="" loading="lazy"><span class="produto__selo">'+esc(GRUPOS_MOLD[M.grupo])+'</span></div><div class="produto__corpo"><small>Moldura</small><b>'+esc(M.nome)+'</b><span>'+esc(M.tom)+'</span><span class="produto__acao" aria-hidden="true">'+SETA+'</span></div></a>';
}
function cardItem(cat,it,d){
  const C=CATALOGO[cat];
  return '<article class="produto produto--foto produto--'+cat+' item rv" style="--d:'+(d||0)+'s" data-tipo="'+it.grupo+'"><div class="produto__img"><img src="'+fotoItem(cat,it.id,'1p')+'" alt="'+esc(C.singular+' '+it.nome)+'" loading="lazy"><img class="produto__alt" src="'+fotoItem(cat,it.id,'3p')+'" alt="" loading="lazy"><span class="produto__selo">'+esc(C.grupos[it.grupo])+'</span></div><div class="produto__corpo"><small>'+esc(C.singular)+'</small><b><button class="item__abrir" type="button" data-cat="'+cat+'" data-id="'+it.id+'">'+esc(it.nome)+'</button></b><span>'+esc(it.material)+'</span><a class="produto__acao produto__zap" href="'+esc(zap(msgItem(cat,it)))+'" target="_blank" rel="noopener" aria-label="Pedir '+esc(it.nome)+' pelo WhatsApp" title="Pedir pelo WhatsApp"><svg aria-hidden="true"><use href="#i-zap"/></svg></a></div></article>';
}
function renderCartoes(){
  $('#selecaoHome').innerHTML=['folhagem','dourada-larga','verde-oliva','jacaranda'].map((id,i)=>cardMoldura(MOLD[id],i*.08)).join('');
  $('#gradeMolduras').innerHTML=MOLDURAS.map((M,i)=>cardMoldura(M,(i%4)*.08)).join('');
  Object.keys(CATALOGO).forEach(cat=>{const g=$('#grade-'+cat);if(g)g.innerHTML=CATALOGO[cat].itens.map((it,i)=>cardItem(cat,it,(i%4)*.08)).join('')});
  $$('[data-vitrine]').forEach(el=>{const cat=el.dataset.vitrine;el.innerHTML=el.dataset.ids.split(',').map(id=>{const it=CATALOGO[cat].porId[id];return'<button class="mini-item" type="button" data-cat="'+cat+'" data-id="'+id+'"><img src="'+fotoItem(cat,id,'1p')+'" alt="" loading="lazy"><span>'+esc(it.nome)+'</span></button>'}).join('')});
  $('#listaVidros').innerHTML=VIDROS_SERV.map(([n,t],i)=>'<li class="rv" style="--d:'+(i*.05)+'s"><small>0'+(i+1)+'</small><div><b>'+n+'</b><span>'+t+'</span></div><a class="link" href="'+esc(zap('Olá, Norart! Vim pelo site e gostaria de um orçamento de '+n.toLowerCase()+'.'))+'" target="_blank" rel="noopener">Orçar '+SETA+'</a></li>').join('');
  $('#gradeProj').innerHTML=PROJETOS.map((p,i)=>'<figure class="obra rv '+p.cls+'" tabindex="0" role="button" data-i="'+i+'" data-tags="'+p.tags+'" style="--d:'+((i%3)*.06)+'s"><img src="'+p.img+'" alt="'+esc(p.titulo)+'" loading="lazy"><figcaption><span>'+esc(p.cat)+'</span><b>'+esc(p.titulo)+'</b></figcaption></figure>').join('');
  observar(document);
}

/* ================= navegação entre páginas ================= */
const VISTAS=['inicio','produtos','produto','porta-retratos','bandejas','provador','projetos','sobre','contato'];
let vistaAtual='',filtroProdutos='todos';
function rota(){
  let h=decodeURIComponent((location.hash||'#inicio').slice(1)),vista=h,arg=null;
  if(h.indexOf('produto-')===0){vista='produto';arg=h.slice(8);if(!MOLD[arg]){vista='produtos';arg=null}}
  if(VISTAS.indexOf(vista)<0)vista='inicio';
  const mudou=vista!==vistaAtual||arg;
  $$('.vista').forEach(v=>{const on=v.dataset.vista===vista;v.hidden=!on;if(on&&mudou&&!REDUZ){v.classList.remove('entrando');void v.offsetWidth;v.classList.add('entrando')}});
  vistaAtual=vista;
  moverProvador(vista);
  if(mudou)window.scrollTo({top:0,behavior:'instant'});
  $$('.menu a').forEach(a=>a.classList.toggle('ativo',a.dataset.nav===(vista==='produto'?'produtos':vista)));
  const titulos={inicio:'Norart Vidros e Molduras',produtos:'Molduras e vidros · Norart',produto:(MOLD[arg]?MOLD[arg].nome:'Moldura')+' · Norart','porta-retratos':'Porta-retratos · Norart',bandejas:'Bandejas · Norart',provador:'Provador de molduras · Norart',projetos:'Projetos · Norart',sobre:'Sobre a Norart',contato:'Contato · Norart'};
  document.title=titulos[vista];
  if(vista==='produtos')aplicarFiltroProdutos();
  if(vista==='produto')renderProduto(arg);
  requestAnimationFrame(()=>{redesenhar();rolar()});
  atualizarZap(true);
}
function aplicarFiltroProdutos(){
  $$('[data-vista="produtos"] .filtro[data-cat]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===filtroProdutos?'true':'false'));
  $$('[data-grupo]').forEach(s=>{s.hidden=!(filtroProdutos==='todos'||s.dataset.grupo===filtroProdutos)});
}

/* ================= topo e menu ================= */
let ultimoY=0,menuAberto=false;
function rolar(){
  const y=window.scrollY,topo=$('#topo');
  topo.classList.toggle('solido',y>20||vistaAtual!=='inicio'||menuAberto);
  if(!menuAberto&&y>ultimoY+6&&y>400)topo.classList.add('some');else if(y<ultimoY-6||y<200)topo.classList.remove('some');
  ultimoY=y;
}
function ligarTopo(){
  addEventListener('scroll',rolar,{passive:true});
  const btn=$('#menuBtn'),mm=$('#menuMobile');
  const menu=abrir=>{menuAberto=abrir;mm.hidden=!abrir;btn.setAttribute('aria-expanded',abrir?'true':'false');btn.setAttribute('aria-label',abrir?'Fechar menu':'Abrir menu');btn.classList.toggle('x',abrir);document.body.classList.toggle('trava',abrir);rolar()};
  btn.addEventListener('click',()=>menu(mm.hidden));
  mm.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuAberto){menu(false);btn.focus()}});
  document.addEventListener('click',e=>{
    const f=e.target.closest('[data-filtro]');if(f)filtroProdutos=f.dataset.filtro;
    const ir=e.target.closest('[data-ir]');if(ir)location.hash=ir.dataset.ir;
    const orc=e.target.closest('[data-orcar]');
    if(orc){setTimeout(()=>{
      const d=$('#orcDesc');if(d&&!d.value){d.value='Gostaria de um orçamento de '+orc.dataset.orcar.toLowerCase()+'.';d.dispatchEvent(new Event('input',{bubbles:true}))}
      const s=$('input[name=servico][value="Emoldurar obra ou fotografia"]');if(s&&!s.checked){s.checked=true;s.dispatchEvent(new Event('change',{bubbles:true}))}
    },80)}
    const rl=e.target.closest('[data-rolar]');
    if(rl&&vistaAtual==='inicio'){const alvo=$('#'+rl.dataset.rolar);if(alvo){e.preventDefault();window.scrollTo({top:alvo.getBoundingClientRect().top+window.scrollY-20,behavior:REDUZ?'auto':'smooth'})}}
  });
  $$('[data-vista="produtos"] .filtro[data-cat]').forEach(b=>b.addEventListener('click',()=>{filtroProdutos=b.dataset.cat;aplicarFiltroProdutos();observar(document)}));
  /* filtros internos dos catálogos (estilo da moldura, tipo de porta-retrato ou de bandeja) */
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-subfiltro]');if(!b)return;
    const grupo=b.closest('[data-alvo]'),alvo=$('#'+grupo.dataset.alvo),v=b.dataset.subfiltro,attr=grupo.dataset.attr;
    $$('[data-subfiltro]',grupo).forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));
    $$('.produto',alvo).forEach(c=>{c.hidden=!(v==='todos'||c.dataset[attr]===v)});
    observar(alvo);
  });
}

/* ================= hero ================= */
function ligarHero(){
  const ids=['dourada-larga','folhagem','verde-oliva'];let i=0;const card=$('#destaque');
  const trocar=()=>{
    i=(i+1)%ids.length;const M=MOLD[ids[i]];card.classList.add('troca');
    setTimeout(()=>{$('#destaqueImg').src=fotoMold(M.id,'1p');$('#destaqueNome').textContent=M.nome;$('#destaqueInfo').textContent=largura(M)+' · '+GRUPOS_MOLD[M.grupo];card.href='#produto-'+M.id;$$('.destaque__pontos i').forEach((p,k)=>p.classList.toggle('on',k===i));card.classList.remove('troca')},450);
  };
  if(!REDUZ)setInterval(()=>{if(vistaAtual==='inicio'&&!document.hidden&&window.scrollY<window.innerHeight)trocar()},4800);
  ids.forEach(id=>{const im=new Image();im.src=fotoMold(id,'1p')});
}

/* ================= antes e depois ================= */
let qAD=null;
function pintarAD(){
  const el=$('#adDepois');if(!el||!el.clientWidth)return;
  if(!qAD){qAD=criarQuadro();qAD.style.transition='none';el.appendChild(qAD)}
  const c={mold:'caixa-freijo',src:OBRAS.ipe.src,w:90,h:60,passe:'branco',passeW:6,vidro:'ar'};const md=medidas(c);
  const L=layoutCena('sala',el.clientWidth,el.clientHeight,md.W,md.H);aplicarQuadro(qAD,c,L.s,L);
}

/* ================= provador ================= */
const TAMS=[[20,30],[30,40],[40,50],[50,70],[60,90],[70,100]];
const st=Object.assign({arte:'abstrata',moldura:'dourada-larga',passe:'marfim',passeW:7,vidro:'ar',tam:'50x70',w:50,h:70,orient:'auto',cena:'sala'},memo.get('norart-provador2',{}));
if(st.arte==='sua'||!OBRAS[st.arte])st.arte='abstrata';
if(!MOLD[st.moldura])st.moldura='dourada-larga';if(!PASSES[st.passe])st.passe='marfim';if(!VIDROS[st.vidro])st.vidro='ar';if(!CENAS[st.cena])st.cena='sala';
function dimsObra(){
  if(st.tam==='outro')return[clamp(Math.round(+st.w)||50,10,200),clamp(Math.round(+st.h)||70,10,200)];
  const [a,b]=st.tam.split('x').map(Number);let o=st.orient;
  if(o==='auto')o=OBRAS[st.arte].r>1.05?'h':'v';
  return o==='h'?[b,a]:[a,b];
}
function cfgAtual(){const [w,h]=dimsObra();return{mold:st.moldura,src:OBRAS[st.arte].src,w,h,passe:st.passe,passeW:+st.passeW,vidro:st.vidro}}
function descrever(c){
  const md=medidas(c),M=MOLD[c.mold];
  return{titulo:'Quadro '+c.w+' × '+c.h+' cm',linhas:['Moldura: '+M.nome,md.p?'Passe-partout: '+PASSES[c.passe].nome.toLowerCase()+', '+md.p+' cm':'Sem passe-partout','Vidro: '+VIDROS[c.vidro].nome.toLowerCase(),'Medida final aproximada: '+virg(md.W)+' × '+virg(md.H)+' cm']};
}
function textoSimulacao(){
  const d=descrever(cfgAtual());
  return'Olá, Norart! Montei esta combinação no provador do site e gostaria de um orçamento:\n\n*'+d.titulo+'*\n'+d.linhas.map(l=>'   '+l).join('\n')+'\n\n'+(st.arte==='sua'?'Vou enviar a foto da obra aqui na conversa.':'Usei uma imagem de exemplo na simulação. Vou enviar a foto da minha obra aqui na conversa.');
}
function resumoFicha(){
  const c=cfgAtual(),md=medidas(c),M=MOLD[c.mold];
  return'Simulei no provador: moldura '+M.nome+(md.p?', passe-partout '+PASSES[c.passe].nome.toLowerCase()+' de '+md.p+' cm':', sem passe-partout')+', vidro '+VIDROS[c.vidro].nome.toLowerCase()+'. Medida final aproximada de '+virg(md.W)+' × '+virg(md.H)+' cm.';
}
function construirProvador(){
  $('#moldGrid').innerHTML=MOLDURAS.map(M=>'<label class="mold"><input type="radio" name="moldura" value="'+M.id+'"'+(M.id===st.moldura?' checked':'')+'><span class="m-img"><img src="img/molduras/'+M.id+'.jpg" alt="" loading="lazy"></span><small>'+M.nome+'</small></label>').join('');
  $('#passeOps').innerHTML=Object.entries(PASSES).map(([k,P])=>'<label class="op"><input type="radio" name="passe" value="'+k+'"'+(k===st.passe?' checked':'')+'><span>'+(P.cor?'<i class="bolinha" style="background:'+P.cor+(P.filete?';box-shadow:inset 0 0 0 3px '+P.cor+',inset 0 0 0 4px #B4935F':'')+'"></i>':'')+P.nome+'</span></label>').join('');
  $('#vidroOps').innerHTML=Object.entries(VIDROS).map(([k,V])=>'<label class="op"><input type="radio" name="vidro" value="'+k+'"'+(k===st.vidro?' checked':'')+'><span>'+V.nome+'</span></label>').join('');
  $('#tamOps').innerHTML=TAMS.map(([a,b])=>{const v=a+'x'+b;return'<label class="op"><input type="radio" name="tam" value="'+v+'"'+(v===st.tam?' checked':'')+'><span>'+a+' × '+b+'</span></label>'}).join('')+'<label class="op"><input type="radio" name="tam" value="outro"'+(st.tam==='outro'?' checked':'')+'><span>Outra medida</span></label>';
  $$('input[name=cena]').forEach(i=>i.checked=i.value===st.cena);
  $$('input[name=orient]').forEach(i=>i.checked=i.value===st.orient);
  $$('input[name=arte]').forEach(i=>i.checked=i.value===st.arte);
  $('#passeW').value=st.passeW;$('#passeWOut').textContent=st.passeW+' cm';
  $('#tamW').value=st.w;$('#tamH').value=st.h;$('#tamCustom').hidden=st.tam!=='outro';
}
function sincronizarProvador(){
  $$('input[name=moldura]').forEach(i=>i.checked=i.value===st.moldura);
  $$('input[name=vidro]').forEach(i=>i.checked=i.value===st.vidro);
}
let qProv=null,qLupa=null,rafP=0;
function atualizarProvador(){
  cancelAnimationFrame(rafP);
  rafP=requestAnimationFrame(()=>{
    const cena=$('#cenaProv');if(!cena||!cena.clientWidth)return;
    if(cena.dataset.cena!==st.cena)qProv=montarCena(cena,st.cena);
    const c=cfgAtual(),md=medidas(c),M=MOLD[c.mold];
    const L=layoutCena(st.cena,cena.clientWidth,cena.clientHeight,md.W,md.H);
    aplicarQuadro(qProv,c,L.s,L);
    const lupa=$('#lupa');if(!qLupa){qLupa=criarQuadro();lupa.appendChild(qLupa)}
    const S=lupa.clientWidth||110,alvo=M.perfil+Math.min(md.p,6)+6,s2=Math.max(3,S*.7/alvo);
    aplicarQuadro(qLupa,c,s2,{x:S*.2,y:S*.2});
    $('#medidaFinal').textContent=virg(md.W)+' × '+virg(md.H)+' cm';
    $('#palcoNota').textContent=CENAS[st.cena].nota;
    const linhas=[['Obra',c.w+' × '+c.h+' cm'],['Moldura',M.nome],['Passe-partout',md.p?PASSES[c.passe].nome+' · '+md.p+' cm':'Sem'],['Vidro',VIDROS[c.vidro].nome],['Medida final',virg(md.W)+' × '+virg(md.H)+' cm']];
    $('#resumoLista').innerHTML=linhas.map(([a,b])=>'<dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd>').join('');
    $('#resumoPrazo').textContent='Produção em '+(M.prazo||'5 a 7 dias úteis');
    $('#provZap').href=zap(textoSimulacao());
    $$('input[name=passe]').forEach(i=>i.disabled=!!M.semPasse);
    $('#passeW').disabled=!!M.semPasse||st.passe==='nenhum';
    $('#moldInfo').textContent=M.nome+' · '+GRUPOS_MOLD[M.grupo].toLowerCase()+'. '+M.desc;
    $('#vidroInfo').textContent=VIDROS[st.vidro].info;
    if(vistaAtual==='provador'||provNaTela)atualizarZap(false);
    memo.set('norart-provador2',Object.assign({},st,{arte:st.arte==='sua'?'abstrata':st.arte}));
  });
}
function ligarProvador(){
  const form=$('#provForm');
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('change',e=>{
    const t=e.target;
    if(t.name==='moldura'){st.moldura=t.value;if(MOLD[t.value].semPasse){st.vidro='nenhum';sincronizarProvador()}}
    else if(t.name==='passe')st.passe=t.value;
    else if(t.name==='vidro')st.vidro=t.value;
    else if(t.name==='tam'){st.tam=t.value;$('#tamCustom').hidden=t.value!=='outro'}
    else if(t.name==='orient')st.orient=t.value;
    else if(t.name==='arte')st.arte=t.value;
    else return;
    atualizarProvador();
  });
  $('#passeW').addEventListener('input',e=>{st.passeW=+e.target.value;$('#passeWOut').textContent=st.passeW+' cm';atualizarProvador()});
  ['tamW','tamH'].forEach(id=>$('#'+id).addEventListener('input',e=>{st[id==='tamW'?'w':'h']=e.target.value;if(st.tam==='outro')atualizarProvador()}));
  $$('input[name=cena]').forEach(i=>i.addEventListener('change',()=>{st.cena=i.value;atualizarProvador()}));
  const arq=$('#arquivo'),drop=$('#drop');
  arq.addEventListener('change',()=>{carregarFoto(arq.files[0]);arq.value=''});
  ['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('sobre')}));
  ['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('sobre')}));
  drop.addEventListener('drop',e=>carregarFoto(e.dataTransfer&&e.dataTransfer.files[0]));
  $('#provFicha').addEventListener('click',()=>{
    const c=cfgAtual();
    setTimeout(()=>{if(preencherFicha)preencherFicha({w:c.w,h:c.h,desc:resumoFicha(),foto:st.arte==='sua'?fotoSua:null})},80);
  });
}
let fotoSua=null;
function carregarFoto(f){
  if(!f)return;if(!/^image\//.test(f.type)){avisar('Envie um arquivo de imagem, como JPG ou PNG.');return}
  const url=URL.createObjectURL(f),img=new Image();
  img.onload=()=>{fotoSua=f;OBRAS.sua={src:url,r:img.naturalWidth/img.naturalHeight};$('#amostraSuaImg').src=url;const lab=$('#amostraSua');lab.hidden=false;lab.querySelector('input').checked=true;st.arte='sua';st.orient='auto';$$('input[name=orient]').forEach(i=>i.checked=i.value==='auto');atualizarProvador();avisar('Sua foto entrou na simulação')};
  img.onerror=()=>avisar('Não foi possível abrir esta imagem. Tente um JPG ou PNG.');img.src=url;
}

/* ================= teste do olhar e demos de vidro ================= */
const TESTE=[
  {letra:'A',nome:'Dourada barroca envelhecida, sem passe-partout',c:{mold:'barroca',passe:'nenhum',passeW:0,vidro:'nenhum'},certa:false,rot:'Compete com a obra',txt:'Os entalhes e o ouro pesado disputam atenção com as formas da pintura. O olhar se perde na moldura.'},
  {letra:'B',nome:'Pinus natural com passe-partout marfim',c:{mold:'pinus',passe:'marfim',passeW:7,vidro:'nenhum'},certa:true,rot:'Valoriza a peça',txt:'A madeira clara conversa com os tons quentes e o passe-partout dá respiro. A pintura continua sendo a protagonista.'},
  {letra:'C',nome:'Jacarandá escuro com passe-partout preto',c:{mold:'jacaranda',passe:'preto',passeW:6,vidro:'nenhum'},certa:false,rot:'Tira o destaque',txt:'A madeira escura e o passe-partout preto fecham o conjunto e apagam a luz das cores da obra.'}
];
function ligarTeste(){
  const box=$('#teste'),ops=$('#testeOps'),fim=$('#testeFim');
  ops.innerHTML=TESTE.map((t,i)=>'<button class="op-teste rv" style="--d:'+(i*.1)+'s" type="button" data-i="'+i+'"><span class="op-teste__vis"></span><span class="op-teste__txt"><span class="op-teste__letra">'+t.letra+'</span><span class="op-teste__nome">'+t.nome+'</span><span class="veredito"><b>'+t.rot+'</b><p>'+t.txt+'</p></span></span></button>').join('');
  $$('.op-teste__vis',ops).forEach((v,i)=>{const q=criarQuadro();q.style.transition='none';v.style.position='relative';v.appendChild(q)});
  ops.addEventListener('click',e=>{
    const b=e.target.closest('.op-teste');if(!b||box.classList.contains('respondido'))return;
    const i=+b.dataset.i;box.classList.add('respondido');
    $$('.op-teste',ops).forEach((x,k)=>{x.classList.add(TESTE[k].certa?'certa':'errada');x.setAttribute('aria-disabled','true')});
    b.classList.add('escolhida');const ok=TESTE[i].certa;
    fim.innerHTML='<strong>'+(ok?'Olho treinado.':'Quase.')+'</strong><span>'+(ok?'Você escolheu a moldura que valoriza a obra.':'A opção B é a que valoriza esta obra.')+'</span><a class="link" href="'+esc(zap('Olá, Norart! Fiz o teste no site e gostaria de ajuda para escolher a moldura da minha obra.'))+'" target="_blank" rel="noopener">Pedir uma segunda opinião '+SETA+'</a><button class="link" type="button" id="testeDeNovo">Refazer</button>';
    fim.hidden=false;
  });
  fim.addEventListener('click',e=>{if(e.target.id!=='testeDeNovo')return;box.classList.remove('respondido');fim.hidden=true;$$('.op-teste',ops).forEach(x=>{x.classList.remove('certa','errada','escolhida');x.removeAttribute('aria-disabled')})});
}
function pintarTeste(){
  $$('#testeOps .op-teste__vis').forEach((v,i)=>{const t=TESTE[i].c;encaixar(v,v.querySelector('.quadro'),{mold:t.mold,src:OBRAS.abstrata.src,w:40,h:50,passe:t.passe,passeW:t.passeW,vidro:t.vidro},.72)});
}
function pintarDemosVidro(){
  $$('[data-vidro-demo]').forEach(v=>{
    let q=v.querySelector('.quadro');if(!q){q=criarQuadro();q.style.transition='none';v.appendChild(q)}
    encaixar(v,q,{mold:'jacaranda',src:OBRAS.ipe.src,w:36,h:24,passe:'branco',passeW:4,vidro:v.dataset.vidroDemo},.78);
  });
}

/* ================= detalhe de produto ================= */
let prodAtual=null,modoProd='foto';
const MODOS_PROD=[['foto','Foto',1],['detalhe','Detalhe',2],['ambiente','Ambiente',3],['parede','Simulação'],['quadro','Com obra']];
function renderProduto(id){
  const M=MOLD[id];if(!M)return;
  if(prodAtual!==id)modoProd='foto';prodAtual=id;
  $('#prodMiga').textContent=M.nome;$('#prodLinha').textContent='Moldura · '+GRUPOS_MOLD[M.grupo];$('#prodNome').textContent=M.nome;$('#prodDesc').textContent=M.desc;
  const ficha=[['Perfil',largura(M).replace('Perfil ','').replace(/^./,c=>c.toUpperCase())],['Acabamento',M.tom],['Estilo',GRUPOS_MOLD[M.grupo]],['Indicação',M.indicacao],['Vidro',M.espelho?'Montada com espelho cristal':'Comum, antirreflexo ou museu'],['Medidas','Sob medida para a sua obra']];
  $('#prodFicha').innerHTML=ficha.map(([a,b])=>'<dt>'+a+'</dt><dd>'+esc(b)+'</dd>').join('');
  $('#prodZap').href=zap('Olá, Norart! Vi a moldura "'+M.nome+'" no catálogo do site e gostaria de um orçamento.');
  $('#prodProvar').onclick=()=>{st.moldura=id;sincronizarProvador()};
  $('#prodMinis').innerHTML=MODOS_PROD.map(([k,n,f])=>'<button class="miniatura" type="button" data-modo="'+k+'" aria-pressed="'+(k===modoProd)+'">'+(f?'<img src="'+fotoMold(id,f+'p')+'" alt="" loading="lazy">':k==='parede'?'<img src="img/cena-sala.jpg" alt="">':'<img class="contem" src="'+OBRAS.abstrata.src+'" alt="">')+'<span>'+n+'</span></button>').join('');
  const mesmo=MOLDURAS.filter(m=>m.id!==id&&m.grupo===M.grupo),outros=MOLDURAS.filter(m=>m.id!==id&&m.grupo!==M.grupo);
  $('#prodOutras').innerHTML=mesmo.concat(outros).slice(0,4).map((m,i)=>cardMoldura(m,i*.06)).join('');
  observar($('[data-vista="produto"]'));
  pintarProduto();
}
function pintarProduto(){
  const palco=$('#prodPalco');if(!palco||!prodAtual||!palco.clientWidth)return;const M=MOLD[prodAtual];
  $$('#prodMinis .miniatura').forEach(b=>b.setAttribute('aria-pressed',b.dataset.modo===modoProd?'true':'false'));
  const foto=MODOS_PROD.find(m=>m[0]===modoProd)[2];
  palco.classList.toggle('palco--foto',!!foto);
  if(foto){
    const atual=palco.querySelector('img.foto-prod'),src=fotoMold(M.id,foto);
    if(atual&&atual.getAttribute('src')===src)return;
    palco.innerHTML='<img class="foto-prod" src="'+src+'" alt="Moldura '+esc(M.nome)+', '+esc(MODOS_PROD.find(m=>m[0]===modoProd)[1].toLowerCase())+'">';return;
  }
  palco.innerHTML='';
  const c={mold:M.id,src:OBRAS.abstrata.src,w:40,h:50,passe:'branco',passeW:6,vidro:'nenhum'};
  if(modoProd==='parede'){const cena=document.createElement('div');cena.className='cena';palco.appendChild(cena);const q=montarCena(cena,'sala');q.style.transition='none';const md=medidas(c);const L=layoutCena('sala',palco.clientWidth,palco.clientHeight,md.W,md.H);aplicarQuadro(q,c,L.s,L);return}
  const q=criarQuadro();q.style.transition='none';palco.appendChild(q);encaixar(palco,q,c,.66);
}

/* ================= ficha de porta-retratos e bandejas ================= */
function ligarItens(){
  const dlg=$('#itemDlg');let cat=null,lista=[],k=0,foto=1;
  const pintar=()=>{
    const C=CATALOGO[cat],it=lista[k];
    $('#itemImg').style.visibility='';$('#itemImg').src=fotoItem(cat,it.id,foto);$('#itemImg').alt=C.singular+' '+it.nome;
    $$('#itemMinis button').forEach((b,i)=>{b.setAttribute('aria-pressed',i+1===foto?'true':'false');const im=b.querySelector('img');im.style.visibility='';im.src=fotoItem(cat,it.id,(i+1)+'p')});
    $('#itemCat').textContent=C.singular+' · '+C.grupos[it.grupo];$('#itemNome').textContent=it.nome;$('#itemDesc').textContent=it.desc;
    $('#itemMat').textContent=it.material;$('#itemUso').textContent=it.uso;$('#itemExtraT').textContent=C.extra[0];$('#itemExtra').textContent=C.extra[1];
    $('#itemZap').href=zap(msgItem(cat,it));
    $('#itemPos').textContent=(k+1)+' de '+lista.length;
  };
  const abrir=(c,id)=>{
    cat=c;const vis=$$('#grade-'+c+' .produto').filter(x=>!x.hidden).map(x=>x.querySelector('[data-id]').dataset.id);
    lista=(vis.length&&vis.includes(id)?vis:CATALOGO[c].itens.map(i=>i.id)).map(i=>CATALOGO[c].porId[i]);
    k=lista.findIndex(i=>i.id===id);foto=1;pintar();
    if(!dlg.open){if(dlg.showModal)dlg.showModal();else dlg.setAttribute('open','')}
  };
  const nav=d=>{k=(k+d+lista.length)%lista.length;foto=1;pintar()};
  document.addEventListener('click',e=>{
    const b=e.target.closest('.item__abrir,.mini-item');if(!b)return;
    if(b.classList.contains('mini-item')){location.hash=b.dataset.cat;setTimeout(()=>abrir(b.dataset.cat,b.dataset.id),60);return}
    abrir(b.dataset.cat,b.dataset.id);
  });
  $('#itemMinis').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;foto=+b.dataset.foto;pintar()});
  $('#itemFechar').addEventListener('click',()=>dlg.close());
  $('#itemAnt').addEventListener('click',()=>nav(-1));$('#itemProx').addEventListener('click',()=>nav(1));
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')nav(-1);if(e.key==='ArrowRight')nav(1)});
  addEventListener('hashchange',()=>{if(dlg.open&&location.hash.slice(1)!==cat)dlg.close()});
}

/* ================= projetos ================= */
function ligarProjetos(){
  const lb=$('#lightbox');let atual=null;
  const obras=()=>$$('#gradeProj .obra');
  /* Linhas justificadas: cada foto mantém a proporção original (nada é cortado) e cada linha
     preenche a largura inteira. As quebras de linha são escolhidas para que todas as linhas
     fiquem o mais perto possível da altura-alvo. */
  const proporcao=o=>{const im=o.querySelector('img');return im.naturalWidth?im.naturalWidth/im.naturalHeight:(PROJETOS[+o.dataset.i].r||1)};
  const arrumarGrade=()=>{
    const g=$('#gradeProj'),cs=getComputedStyle(g);
    const W=g.getBoundingClientRect().width-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-1;if(W<=0)return;
    const gap=parseFloat(cs.columnGap)||0,alvo=W<700?Math.max(190,W*.62):clamp(W*.27,260,360);
    const vis=obras().filter(o=>!o.hidden),a=vis.map(proporcao),n=a.length,custo=[0],corte=[0];
    for(let j=1;j<=n;j++){
      custo[j]=Infinity;let soma=0;
      for(let i=j-1;i>=0;i--){
        soma+=a[i];const h=(W-gap*(j-i-1))/soma;
        if(h<alvo*.5&&i<j-1)break;
        const c=custo[i]+Math.pow(Math.log(h/alvo),2);
        if(c<custo[j]){custo[j]=c;corte[j]=i}
      }
    }
    for(let j=n;j>0;j=corte[j]){
      const i=corte[j];let soma=0;for(let k=i;k<j;k++)soma+=a[k];
      const h=(W-gap*(j-i-1))/soma;
      for(let k=i;k<j;k++){const o=vis[k];o.style.height=h+'px';o.style.width=Math.floor(a[k]*h*100)/100-.02+'px';o.style.flexGrow=a[k]}
    }
  };
  arrumarGrade();
  if('ResizeObserver' in window)new ResizeObserver(arrumarGrade).observe($('#gradeProj'));else addEventListener('resize',arrumarGrade);
  $('#gradeProj').addEventListener('load',e=>{if(e.target.tagName!=='IMG')return;const o=e.target.closest('.obra'),r=PROJETOS[+o.dataset.i].r;if(r&&Math.abs(proporcao(o)/r-1)>.01)arrumarGrade()},true);
  $$('[data-vista="projetos"] .filtro').forEach(b=>b.addEventListener('click',()=>{
    $$('[data-vista="projetos"] .filtro').forEach(x=>x.setAttribute('aria-pressed',x===b?'true':'false'));
    const f=b.dataset.f;obras().forEach(o=>{o.hidden=!(f==='todos'||o.dataset.tags.split(' ').includes(f))});
    arrumarGrade();
  }));
  const preencher=o=>{
    atual=o;const p=PROJETOS[+o.dataset.i],li=$('#lbImg');
    li.style.visibility='';li.src=p.img;li.alt=p.titulo;
    $('#lbTags').textContent=p.cat;$('#lbTitulo').textContent=p.titulo;$('#lbTexto').textContent=p.texto;
    $('#lbProd').textContent=p.produto;$('#lbAcab').textContent=p.acab;$('#lbAmb').textContent=p.amb;
    $('#lbZap').href=zap('Olá, Norart! Vi o projeto "'+p.titulo+'" no site e gostaria de algo parecido.');
  };
  const abrir=o=>{preencher(o);if(!lb.open){if(lb.showModal)lb.showModal();else lb.setAttribute('open','')}};
  const nav=d=>{const vis=obras().filter(o=>!o.hidden);let k=vis.indexOf(atual);k=(k+d+vis.length)%vis.length;preencher(vis[k])};
  $('#gradeProj').addEventListener('click',e=>{const o=e.target.closest('.obra');if(o)abrir(o)});
  $('#gradeProj').addEventListener('keydown',e=>{const o=e.target.closest('.obra');if(o&&(e.key==='Enter'||e.key===' ')){e.preventDefault();abrir(o)}});
  $('#lbFechar').addEventListener('click',()=>lb.close());
  $('#lbAnt').addEventListener('click',()=>nav(-1));$('#lbProx').addEventListener('click',()=>nav(1));
  lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});
  lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')nav(-1);if(e.key==='ArrowRight')nav(1)});
  lb.addEventListener('close',()=>{if(atual)atual.focus({preventScroll:true})});
  $('#prodMinis').addEventListener('click',e=>{const b=e.target.closest('.miniatura');if(!b)return;modoProd=b.dataset.modo;pintarProduto()});
  $('#adRange').addEventListener('input',e=>$('#ad').style.setProperty('--pos',e.target.value+'%'));
}

/* ================= utilidades de formulário ================= */
function mascaraTel(v){const d=v.replace(/\D/g,'').slice(0,11);if(!d)return'';if(d.length<=2)return'('+d;if(d.length<=6)return'('+d.slice(0,2)+') '+d.slice(2);if(d.length<=10)return'('+d.slice(0,2)+') '+d.slice(2,6)+'-'+d.slice(6);return'('+d.slice(0,2)+') '+d.slice(2,7)+'-'+d.slice(7)}
function validar(campos){let ok=true,primeiro=null;campos.forEach(([el,er,teste,msg])=>{const ruim=!teste(el.value.trim());el.setAttribute('aria-invalid',ruim?'true':'false');el.setAttribute('aria-describedby',er.id);er.textContent=ruim?msg:'';if(ruim){ok=false;primeiro=primeiro||el}});if(primeiro)primeiro.focus();return ok}
const telOk=v=>v.replace(/\D/g,'').length>=10;

/* ================= ficha de orçamento (formulário em etapas) ================= */
const OBRA_VAZIA='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500"><defs><pattern id="l" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="14" stroke="#E4DCD0" stroke-width="2"/></pattern></defs><rect width="400" height="500" fill="#F3EEE7"/><rect width="400" height="500" fill="url(#l)"/><text x="200" y="258" text-anchor="middle" font-family="Jost,Arial,sans-serif" font-size="22" letter-spacing="8" fill="#A39788">SUA OBRA</text></svg>');
let pintarFicha=null,preencherFicha=null;
function ligarFicha(){
  const form=$('#orcForm'),ok=$('#orcOk'),trilho=$('#etapaTrilho'),etapas=$$('.etapa',form),total=etapas.length;
  const btnAv=$('#etapaAvancar'),btnVolta=$('#etapaVoltar'),barra=$('.etapas'),ficha=$('#ficha'),anexos=[];
  const nome=$('#orcNome'),tel=$('#orcTel'),desc=$('#orcDesc'),inW=$('#orcW'),inH=$('#orcH'),semMed=$('#orcSemMedida');
  let atual=1,feito=false,texto='';
  const num=String(1000+Math.floor(Math.random()*9000));
  $('#fichaNum').textContent='Nº '+num;$('#okNum').textContent=num;
  try{$('#fichaData').textContent=new Date().toLocaleDateString('pt-BR',{day:'2-digit',month:'short',year:'numeric'})}catch(e){}
  const qVis=criarQuadro(),qFicha=criarQuadro();$('#visQuadro').appendChild(qVis);$('#fichaQuadro').appendChild(qFicha);
  const dados=()=>({servico:($('input[name=servico]:checked',form)||{}).value||'',w:clamp(+inW.value||0,0,400),h:clamp(+inH.value||0,0,400),sem:semMed.checked,desc:desc.value.trim(),nome:nome.value.trim(),tel:tel.value.trim(),retorno:($('input[name=retorno]:checked',form)||{}).value||'WhatsApp',periodo:($('input[name=periodo]:checked',form)||{}).value||''});
  const tremer=el=>{if(!el||REDUZ)return;el.classList.remove('treme');void el.offsetWidth;el.classList.add('treme')};

  function proporcao(box,q,cotas){
    const W=box.clientWidth,H=box.clientHeight;if(!W||!H)return;const d=dados();
    const w=d.sem||!d.w?40:Math.max(5,d.w),h=d.sem||!d.h?50:Math.max(5,d.h);
    const c={mold:'caixa-freijo',src:(anexos[0]&&anexos[0].url)||OBRA_VAZIA,w,h,passe:'branco',passeW:Math.max(1.5,Math.min(w,h)*.08),vidro:'nenhum'};
    const md=medidas(c),fr=cotas?.7:.82,s=Math.min(W*fr/md.W,H*fr/md.H),x=(W-md.W*s)/2-(cotas?12:0),y=(H-md.H*s)/2-(cotas?12:0);
    aplicarQuadro(q,c,s,{x,y});q.style.position='absolute';
    if(cotas){
      const fw=md.W*s,fh=md.H*s,ch=$('#cotaH'),cv=$('#cotaV');
      Object.assign(ch.style,{left:x+'px',top:(y+fh+14)+'px',width:fw+'px'});Object.assign(cv.style,{left:(x+fw+14)+'px',top:y+'px',height:fh+'px'});
      $('#cotaW').textContent=d.sem?'? cm':(w+' cm');$('#cotaHtxt').textContent=d.sem?'? cm':(h+' cm');
    }
  }
  pintarFicha=()=>{proporcao($('#visQuadro'),qVis,true);proporcao($('#fichaQuadro'),qFicha,false);posicionarPilulas()};

  function setF(campo,valor){
    const dd=$('[data-f="'+campo+'"] dd');const v=valor||'—';if(dd.textContent===v)return;
    dd.textContent=v;dd.classList.toggle('vazio',!valor);
    if(valor&&!REDUZ){dd.classList.remove('flash');void dd.offsetWidth;dd.classList.add('flash')}
  }
  function atualizarFicha(){
    const d=dados();
    setF('servico',d.servico);
    setF('medidas',d.sem?'A medir na loja':(d.w&&d.h?d.w+' × '+d.h+' cm':''));
    setF('detalhes',d.desc?(d.desc.length>80?d.desc.slice(0,80)+'…':d.desc):'');
    setF('refs',anexos.length?(anexos.length===1?'1 imagem':anexos.length+' imagens'):'');
    setF('cliente',d.nome?d.nome+(d.tel?' · '+d.tel:''):'');
    setF('retorno',d.retorno+(d.periodo?' · '+d.periodo.toLowerCase():''));
    const preenchidos=[d.servico,d.desc,d.nome&&telOk(d.tel)].filter(Boolean).length+(anexos.length||d.w?1:0);
    $('#fichaProg').style.width=Math.min(100,preenchidos/4*100)+'%';
    pintarFicha();
  }
  function atualizarEtapas(){
    $$('.etapas__lista button').forEach(b=>{const k=+b.dataset.et;b.classList.toggle('feita',k<atual||feito);b.classList.toggle('atual',k===atual&&!feito);b.disabled=k>atual||feito;b.setAttribute('aria-current',k===atual?'step':'false')});
    $$('.etapas__moldura .c').forEach((c,i)=>{c.classList.toggle('on',i<atual-1||feito);c.classList.toggle('pulsa',i===atual-1&&!feito)});
    $('.etapas__barra i').style.width=(feito?100:((atual-1)/total)*100)+'%';
    barra.classList.toggle('completa',feito);
    $('#etapaTxt').textContent=feito?'Ficha concluída':'Etapa '+atual+' de '+total;
    btnVolta.hidden=atual===1;
    btnAv.innerHTML=(atual===total?'Preparar orçamento ':'Continuar ')+SETA;
    $('#etapaDica').textContent=atual===3?'Etapa opcional':atual===1?'Escolha uma opção':'Enter para continuar';
  }
  function irPara(n,dir){
    n=clamp(n,1,total);if(n===atual)return;
    const ant=etapas[atual-1],nova=etapas[n-1],h0=trilho.offsetHeight;
    ant.hidden=true;nova.hidden=false;
    if(!REDUZ){
      const h1=trilho.offsetHeight;trilho.style.height=h0+'px';void trilho.offsetHeight;trilho.style.height=h1+'px';setTimeout(()=>{trilho.style.height=''},620);
      nova.classList.remove('entra-d','entra-e');void nova.offsetWidth;nova.classList.add(dir<0?'entra-e':'entra-d');
    }
    atual=n;atualizarEtapas();
    const f=$('input:not(.sr):not([type=radio]):not([type=checkbox]),textarea',nova);if(f&&n>1)setTimeout(()=>f.focus({preventScroll:true}),60);
    const topo=form.getBoundingClientRect().top;if(topo<90)window.scrollTo({top:window.scrollY+topo-140,behavior:REDUZ?'auto':'smooth'});
    if(n===2)requestAnimationFrame(pintarFicha);
  }
  function validarEtapa(n){
    if(n===1){const okS=!!$('input[name=servico]:checked',form);$('#erroServico').textContent=okS?'':'Escolha uma opção para continuar.';if(!okS)tremer($('.servicos-op'));return okS}
    if(n===2){const okD=desc.value.trim().length>4;$('#erroDesc').textContent=okD?'':'Conte em poucas palavras o que você precisa.';desc.setAttribute('aria-invalid',okD?'false':'true');if(!okD){tremer(desc.closest('.flutua'));desc.focus()}return okD}
    if(n===4){const okC=validar([[nome,$('#orcNomeErro'),v=>v.length>1,'Informe seu nome.'],[tel,$('#orcTelErro'),telOk,'Informe um WhatsApp com DDD.']]);if(!okC)tremer($('.campos-2'));return okC}
    return true;
  }
  function concluir(){
    const d=dados(),med=d.sem?'A medir na loja':(d.w&&d.h?d.w+' × '+d.h+' cm':'Não informado');
    texto='Olá, Norart! Gostaria de um orçamento (ficha nº '+num+').\n\n*Serviço:* '+d.servico+'\n*Medidas:* '+med+'\n*Detalhes:* '+d.desc+'\n*Nome:* '+d.nome+'\n*WhatsApp:* '+d.tel+'\n*Retorno por:* '+d.retorno+(d.periodo?' ('+d.periodo.toLowerCase()+')':'')+(anexos.length?'\n\nVou enviar '+(anexos.length===1?'1 imagem':anexos.length+' imagens')+' de referência nesta conversa.':'');
    $('#orcResumo').textContent=texto;$('#orcZap').href=zap(texto);
    $('#orcOkTxt').textContent=anexos.length?'Toque em “Enviar pelo WhatsApp” para abrir a conversa com a mensagem pronta e anexe lá '+(anexos.length===1?'a imagem escolhida':'as '+anexos.length+' imagens escolhidas')+'.':'Toque em “Enviar pelo WhatsApp” para abrir a conversa com a mensagem pronta.';
    feito=true;atualizarEtapas();ficha.classList.add('pronta');
    form.hidden=true;ok.hidden=false;if(!REDUZ){ok.classList.remove('entra-d');void ok.offsetWidth;ok.classList.add('entra-d')}ok.focus({preventScroll:true});
  }

  form.addEventListener('submit',e=>{e.preventDefault();if(!validarEtapa(atual))return;if(atual<total){irPara(atual+1,1);return}concluir()});
  btnVolta.addEventListener('click',()=>irPara(atual-1,-1));
  $$('.etapas__lista button').forEach(b=>b.addEventListener('click',()=>{const k=+b.dataset.et;if(k<atual)irPara(k,-1)}));
  form.addEventListener('change',e=>{
    const t=e.target;
    if(t.name==='servico'){$('#erroServico').textContent='';if(atual===1)setTimeout(()=>{if(atual===1&&!feito)irPara(2,1)},480)}
    if(t.name==='retorno'||t.name==='periodo')posicionarPilulas();
    atualizarFicha();
  });
  form.addEventListener('input',e=>{
    const t=e.target;
    if(t===tel&&(e.inputType||'').indexOf('delete')!==0)tel.value=mascaraTel(tel.value);
    if(t===desc){$('#descCont').textContent=desc.value.length+'/600';if(desc.value.trim().length>4)$('#erroDesc').textContent=''}
    atualizarFicha();
  });
  semMed.addEventListener('change',()=>{$('.medidas').classList.toggle('sem',semMed.checked);inW.disabled=inH.disabled=semMed.checked;$$('[data-passo]').forEach(b=>b.disabled=semMed.checked)});
  $$('[data-passo]').forEach(b=>b.addEventListener('click',()=>{
    const inp=b.dataset.passo==='w'?inW:inH;inp.value=clamp((+inp.value||0)+(+b.dataset.d),5,400);
    const num=inp.closest('.num');num.classList.remove('bump');void num.offsetWidth;num.classList.add('bump');atualizarFicha();
  }));
  $$('.sug').forEach(b=>b.addEventListener('click',()=>{
    const frase=b.dataset.sug,on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on?'true':'false');
    let v=desc.value;if(on){if(v.indexOf(frase)<0)v=(v.trim()?v.trim()+' ':'')+frase}else v=v.replace(frase,'').replace(/\s{2,}/g,' ').trim();
    desc.value=v.slice(0,600);desc.dispatchEvent(new Event('input',{bubbles:true}));
  }));
  function renderAnexos(novos){
    $('#anexos').innerHTML=anexos.map((a,i)=>'<li class="'+(novos&&i>=anexos.length-novos?'cai':'')+'" style="--r:'+a.r+'deg;--d:'+((i%4)*.06)+'s"><span class="polaroide"><img src="'+a.url+'" alt="'+esc(a.nome)+'"></span><button type="button" data-i="'+i+'" aria-label="Remover '+esc(a.nome)+'">×</button></li>').join('');
    $('#orcDrop').classList.toggle('tem',anexos.length>0);
  }
  const add=files=>{const lista=Array.from(files||[]).filter(f=>/^image\//.test(f.type)).slice(0,Math.max(0,8-anexos.length));lista.forEach(f=>anexos.push({nome:f.name,url:URL.createObjectURL(f),r:Math.round((Math.random()*8-4)*10)/10}));renderAnexos(lista.length);atualizarFicha();if(lista.length)avisar(lista.length===1?'Imagem adicionada':lista.length+' imagens adicionadas')};
  $('#orcArq').addEventListener('change',e=>{add(e.target.files);e.target.value=''});
  const dz=$('#orcDrop');
  ['dragenter','dragover'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add('sobre')}));
  ['dragleave','drop'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove('sobre')}));
  dz.addEventListener('drop',e=>add(e.dataTransfer&&e.dataTransfer.files));
  $('#anexos').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;URL.revokeObjectURL(anexos[i].url);anexos.splice(i,1);renderAnexos(0);atualizarFicha()});
  function posicionarPilulas(){$$('.segmento').forEach(sg=>{const lab=$('input:checked',sg),p=$('.segmento__pilula',sg);if(!lab||!p)return;const l=lab.closest('label');p.style.width=l.offsetWidth+'px';p.style.transform='translateX('+l.offsetLeft+'px)'})}
  $('#orcEditar').addEventListener('click',()=>{feito=false;ficha.classList.remove('pronta');ok.hidden=true;form.hidden=false;atualizarEtapas();nome.focus()});
  $('#orcCopiar').addEventListener('click',()=>copiar(texto));
  $('#orcNovo').addEventListener('click',()=>{
    form.reset();anexos.splice(0).forEach(a=>URL.revokeObjectURL(a.url));renderAnexos(0);$$('.sug').forEach(b=>b.setAttribute('aria-pressed','false'));$('#descCont').textContent='0/600';$('.medidas').classList.remove('sem');inW.disabled=inH.disabled=false;
    feito=false;ficha.classList.remove('pronta');ok.hidden=true;form.hidden=false;etapas.forEach((f,i)=>f.hidden=i!==0);atual=1;atualizarEtapas();atualizarFicha();posicionarPilulas();
  });
  let descAuto='';
  preencherFicha=o=>{
    if(feito){feito=false;ficha.classList.remove('pronta');ok.hidden=true;form.hidden=false;atualizarEtapas()}
    if(o.w&&o.h){inW.value=o.w;inH.value=o.h;semMed.checked=false;$('.medidas').classList.remove('sem');inW.disabled=inH.disabled=false;$$('[data-passo]').forEach(b=>b.disabled=false)}
    if(o.desc&&(!desc.value.trim()||desc.value===descAuto)){desc.value=o.desc.slice(0,600);descAuto=desc.value;desc.dispatchEvent(new Event('input',{bubbles:true}))}
    if(o.foto&&anexos.length<8&&!anexos.some(a=>a.de===o.foto)){anexos.push({nome:o.foto.name||'Sua obra',url:URL.createObjectURL(o.foto),r:Math.round((Math.random()*8-4)*10)/10,de:o.foto});renderAnexos(1)}
    const s=$('input[name=servico][value="Emoldurar obra ou fotografia"]',form);
    if(s&&!s.checked){s.checked=true;s.dispatchEvent(new Event('change',{bubbles:true}))}else atualizarFicha();
    avisar('Sua combinação já está na ficha');
  };
  atualizarEtapas();atualizarFicha();
  requestAnimationFrame(posicionarPilulas);addEventListener('resize',posicionarPilulas);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(posicionarPilulas);
  const segObs=new MutationObserver(()=>requestAnimationFrame(posicionarPilulas));etapas.forEach(f=>segObs.observe(f,{attributes:true,attributeFilter:['hidden']}));
}
function statusLoja(){
  const el=$('#status');let agora;
  try{agora=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Sao_Paulo'}))}catch(e){agora=new Date()}
  const d=agora.getDay(),h=agora.getHours()+agora.getMinutes()/60,util=d>=1&&d<=5,sab=d===6,fecha=util?18:sab?13:0,aberto=(util||sab)&&h>=9&&h<fecha;let txt;
  if(aberto)txt='Aberto agora · fecha às '+fecha+'h';else if((util||sab)&&h<9)txt='Fechado agora · abre hoje às 9h';else if(d===6||d===0)txt='Fechado agora · abre segunda às 9h';else if(d===5)txt='Fechado agora · abre sábado às 9h';else txt='Fechado agora · abre amanhã às 9h';
  el.textContent=txt;el.classList.toggle('aberto',aberto);
}

/* ================= WhatsApp contextual ================= */
const MSG_GERAL='Olá, Norart! Vim pelo site e gostaria de um orçamento.';
const CTX={
  inicio:[MSG_GERAL,'Fale com a Norart'],
  produtos:['Olá, Norart! Vi o catálogo de molduras no site e gostaria de um orçamento.','Orçar molduras'],
  produto:[()=>'Olá, Norart! Vi a moldura "'+(MOLD[prodAtual]||MOLDURAS[0]).nome+'" no catálogo do site e gostaria de um orçamento.',()=>'Orçar '+(MOLD[prodAtual]||MOLDURAS[0]).nome],
  'porta-retratos':['Olá, Norart! Vi os porta-retratos no catálogo do site e gostaria de saber valores e disponibilidade.','Consultar porta-retratos'],
  bandejas:['Olá, Norart! Vi as bandejas no catálogo do site e gostaria de saber valores e disponibilidade.','Consultar bandejas'],
  provador:[textoSimulacao,'Orçar esta simulação'],
  projetos:['Olá, Norart! Vi os projetos no site e gostaria de algo parecido.','Quero um projeto assim'],
  sobre:[MSG_GERAL,'Fale com a Norart'],
  contato:['Olá, Norart! Gostaria de visitar a loja. Qual o melhor horário?','Agendar uma visita']
};
let dicaT,provNaTela=false;
function moverProvador(vista){
  const slot=$('.slot-provador[data-slot="'+vista+'"]'),tool=$('#provTool');
  if(slot&&tool&&tool.parentNode!==slot)slot.appendChild(tool);
}
function vigiarProvadorHome(){
  if(!('IntersectionObserver' in window))return;
  new IntersectionObserver(([e])=>{const antes=provNaTela;provNaTela=e.isIntersecting&&vistaAtual==='inicio';if(antes!==provNaTela)atualizarZap(provNaTela)},{rootMargin:'-30% 0px -30% 0px'}).observe($('#secProvHome'));
}
function atualizarZap(mostrar){
  const chave=(vistaAtual==='inicio'&&provNaTela)?'provador':vistaAtual;
  const c=CTX[chave]||CTX.inicio,v=f=>typeof f==='function'?f():f,a=$('#zapFlutua');
  a.href=zap(v(c[0]));$('#zapDica').textContent=v(c[1]);
  if(mostrar&&(vistaAtual!=='inicio'||provNaTela)){a.classList.add('dica');clearTimeout(dicaT);dicaT=setTimeout(()=>a.classList.remove('dica'),2600)}
}

/* ================= fotos ausentes ================= */
function protegerFotos(){document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG')t.style.visibility='hidden'},true)}

/* ================= redesenho ================= */
function redesenhar(){
  if(vistaAtual==='inicio'||vistaAtual==='provador')atualizarProvador();
  if(vistaAtual==='provador'){pintarAD();pintarTeste()}
  if(vistaAtual==='produtos')pintarDemosVidro();
  if(vistaAtual==='produto')pintarProduto();
  if(vistaAtual==='contato'&&pintarFicha)pintarFicha();
}

/* ================= início ================= */
$('#ano').textContent=new Date().getFullYear();
protegerFotos();
renderCartoes();
ligarTopo();
ligarHero();
construirProvador();
ligarProvador();
ligarTeste();
ligarProjetos();
ligarItens();
ligarFicha();
vigiarProvadorHome();
statusLoja();setInterval(statusLoja,60000);
$$('[data-zap="geral"]').forEach(a=>a.href=zap(MSG_GERAL));
$$('[data-copiar]').forEach(b=>b.addEventListener('click',()=>copiar(b.dataset.copiar)));
$$('[data-zap-msg]').forEach(a=>a.href=zap(a.dataset.zapMsg));
(function anosNorart(){const el=$('#anosNorart');if(!el)return;const n=Math.max(28,new Date().getFullYear()-1998);el.dataset.conta=n;el.textContent=n})();
(function ligarMitos(){
  const cards=$$('.mito'),vistos=new Set(),placar=$('#mitosPlacar');if(!cards.length)return;
  const atualizar=()=>{
    const n=vistos.size;$('#mitosBarra').style.width=(n/cards.length*100)+'%';
    if(n===cards.length&&!placar.classList.contains('completo')){placar.classList.add('completo');placar.querySelector('span').innerHTML='Você descobriu os <b>4</b>. <a class="link" href="#contato">Quer orientação para a sua obra? '+SETA+'</a>'}
    else if(n<cards.length)$('#mitosN').textContent=n;
  };
  cards.forEach((c,i)=>{
    c.addEventListener('click',()=>{const on=c.getAttribute('aria-pressed')!=='true';c.setAttribute('aria-pressed',on?'true':'false');if(on){vistos.add(i);atualizar()}});
    if(!REDUZ&&window.matchMedia('(hover:hover)').matches){
      c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.setProperty('--rx',(-y*7).toFixed(2)+'deg');c.style.setProperty('--ry',(x*9).toFixed(2)+'deg')});
      c.addEventListener('mouseleave',()=>{c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')});
    }
  });
})();
addEventListener('hashchange',rota);
rota();
observar(document);
const pronto=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.add('pronto')));
const heroImg=$('.hero__foto img');if(heroImg.complete)pronto();else{heroImg.addEventListener('load',pronto);heroImg.addEventListener('error',pronto);setTimeout(pronto,1800)}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(redesenhar,140)});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(redesenhar);
})();
