// Alimentos das páginas /calorias/ acrescentados em 24/12/2026 (os 10 primeiros estão em calorias.mjs).
// Aqui só entram o nome, os itens da TACO (pelo nome exato) e o texto. Números, nunca: vêm do app.
//
// grupo: seção do índice /calorias/.
// Só entra alimento da TACO que tenha medida caseira própria no app (pedido do Jurídico, 24/12/2026). Ficaram de fora,
// por isso, leite e macarrão cozido (USDA) e os que o app só mede em gramas (açaí, feijoada, lentilha, pipoca…).

export const GRUPOS = [
  ['frutas', 'Frutas'],
  ['graos', 'Pães, massas e grãos'],
  ['carnes', 'Carnes, peixes e ovos'],
  ['legumes', 'Verduras e legumes'],
  ['leite', 'Leite e queijos'],
  ['pratos', 'Salgados e pratos prontos'],
  ['bebidas', 'Bebidas'],
  ['doces', 'Doces'],
  ['gorduras', 'Gorduras e castanhas'],
];

const a = (grupo, slug, nome, taco, texto, extra = {}) => ({
  grupo,
  slug,
  nome,
  titulo: nome.charAt(0).toUpperCase() + nome.slice(1),
  taco,
  texto,
  ...extra,
});

export const NOVOS = [
  // ---------- Frutas ----------
  a('frutas', 'melancia', 'melancia', ['Melancia, crua'], ['A melancia é servida em fatias ou batida em suco, principalmente nos dias quentes.', 'Os valores são só da polpa, sem casca. O tamanho da fatia varia muito, então vale conferir os gramas.']),
  a('frutas', 'melao', 'melão', ['Melão, cru'], ['O melão aparece em fatias no café da manhã, na sobremesa e em saladas de frutas.', 'A tabela considera a polpa crua, sem casca e sem sementes.']),
  a('frutas', 'morango', 'morango', ['Morango, cru'], ['O morango é comido puro, com iogurte ou em sobremesas.', 'Os valores são da fruta fresca, sem açúcar, chantilly ou leite condensado, que somam à parte.']),
  a('frutas', 'mamao', 'mamão', ['Mamão, Papaia, cru', 'Mamão, Formosa, cru'], ['O mamão é presença comum no café da manhã brasileiro, puro ou com aveia.', 'Papaia é o pequeno, vendido por unidade. Formosa é o grande, vendido em pedaços. Os dois têm valores próximos.']),
  a('frutas', 'abacaxi', 'abacaxi', ['Abacaxi, cru'], ['O abacaxi vai bem em rodelas, grelhado no churrasco ou batido em suco.', 'Os valores são da fruta crua, sem casca. Em calda, ele leva açúcar e os números mudam.']),
  a('frutas', 'manga', 'manga', ['Manga, Tommy Atkins, crua', 'Manga, Palmer, crua', 'Manga, Haden, crua'], ['A manga é comida em fatias, em cubos na salada ou batida em vitamina.', 'Tommy, Palmer e Haden são variedades comuns nas feiras e mercados, e as calorias mudam um pouco de uma para outra.']),
  a('frutas', 'uva', 'uva', ['Uva, Itália, crua', 'Uva, Rubi, crua'], ['A uva é fácil de levar e costuma ser comida aos poucos, direto do cacho.', 'Itália é a verde e Rubi é a rosada. A medida considerada é de 10 uvas, cerca de 50 g. A uva-passa é seca e tem valores bem diferentes.']),
  a('frutas', 'abacate', 'abacate', ['Abacate, cru'], ['O abacate entra em vitaminas, na torrada, na salada ou amassado com limão.', 'Ele tem mais gordura do que a maioria das frutas, e por isso mais calorias por grama. Açúcar e leite, se entrarem, somam à parte.']),
  a('frutas', 'pera', 'pera', ['Pêra, Williams, crua', 'Pêra, Park, crua'], ['A pera é comida crua, em fatias na salada ou cozida em sobremesas.', 'Williams e Park são as variedades que a TACO analisou. A unidade média considerada tem cerca de 130 g.']),
  a('frutas', 'kiwi', 'kiwi', ['Kiwi, cru'], ['O kiwi costuma ser cortado ao meio e comido de colher, ou em rodelas na salada de frutas.', 'A unidade considerada tem cerca de 75 g, sem a casca.'], {
    // Muita busca em inglês chega aqui ("kiwi calories"). Frase liberada pelo Jurídico em 31/12/2026.
    ingles: (t) => `Kiwi calories: 1 kiwi (${t.g} g) has about ${t.kcal} kcal (estimated). Source: TACO (Brazilian Food Composition Table).`,
  }),
  a('frutas', 'goiaba', 'goiaba', ['Goiaba, vermelha, com casca, crua', 'Goiaba, branca, com casca, crua'], ['A goiaba é comida ao natural, com casca, ou usada em sucos e doces.', 'Vermelha e branca têm valores muito parecidos. A goiabada leva açúcar e tem outros valores.']),
  a('frutas', 'tangerina', 'tangerina', ['Tangerina, Poncã, crua', 'Mexerica, Rio, crua', 'Mexerica, Murcote, crua'], ['Tangerina, mexerica, bergamota ou poncã: o nome muda conforme a região do Brasil.', 'Os valores são dos gomos crus, sem casca. A Murcote tem mais calorias por grama do que a Poncã e a Rio.']),
  a('frutas', 'maracuja', 'maracujá', ['Maracujá, cru', 'Maracujá, polpa, congelada'], ['O maracujá é mais usado em sucos, mousses e molhos do que puro.', 'A tabela traz a polpa fresca e a polpa congelada. O açúcar do suco ou da mousse soma à parte.']),
  a('frutas', 'limao', 'limão', ['Limão, tahiti, cru'], ['O limão tempera saladas, carnes e peixes e é a base da limonada.', 'Os valores são da fruta crua. Em geral se usa só o suco, em pequena quantidade. O açúcar da limonada soma à parte.']),
  a('frutas', 'caqui', 'caqui', ['Caqui, chocolate, cru'], ['O caqui aparece nas feiras principalmente no outono e é comido ao natural.', 'A variedade analisada pela TACO é o caqui-chocolate, cru.']),
  a('frutas', 'pessego', 'pêssego', ['Pêssego, Aurora, cru', 'Pêssego, enlatado, em calda'], ['O pêssego é vendido fresco na safra e em calda o ano todo.', 'Em calda, ele leva açúcar e tem mais calorias por grama do que o fresco, como mostra a tabela.']),
  a('frutas', 'caju', 'caju', ['Caju, cru', 'Caju, polpa, congelada'], ['Do caju se come a parte carnosa, ao natural ou em suco.', 'A castanha é outra parte e tem valores bem diferentes: veja a página da castanha-de-caju.']),

  // ---------- Pães, massas e grãos ----------
  a('graos', 'pao-integral', 'pão de forma integral', ['Pão, trigo, forma, integral'], ['O pão de forma integral é a base de sanduíches e torradas do dia a dia.', 'A fatia considerada tem cerca de 25 g. Um sanduíche leva duas, mais o recheio. Cada marca tem a sua receita, então o rótulo é a melhor referência.']),
  a('graos', 'torrada', 'torrada', ['Torrada, pão francês'], ['A torrada desta página é a de pão francês, sem manteiga.', 'Ao torrar, o pão perde água, e por isso tem mais calorias por grama do que o pão fresco. O que vai por cima soma à parte.']),
  a('graos', 'cuscuz', 'cuscuz de milho', ['Cuscuz, de milho, cozido com sal', 'Cuscuz, paulista'], ['O cuscuz de milho é tradicional no café da manhã do Nordeste, com manteiga, ovo ou queijo.', 'O nordestino da tabela é só o milho cozido com sal. O paulista já leva recheio e tempero na própria massa.']),
  a('graos', 'tapioca', 'tapioca com manteiga', ['Tapioca, com manteiga'], ['A tapioca é feita com a goma de mandioca na frigideira e recebe recheio doce ou salgado.', 'A TACO analisou a tapioca já pronta, com manteiga. Outros recheios, como queijo, coco ou frango, mudam o total.']),
  a('graos', 'cream-cracker', 'biscoito cream cracker', ['Biscoito, salgado, cream cracker'], ['O cream cracker, ou bolacha de água e sal para muita gente, é comum no lanche.', 'A unidade considerada tem cerca de 7 g, sem nada por cima. Manteiga, requeijão ou geleia somam à parte.']),
  a('graos', 'biscoito-recheado', 'biscoito recheado', ['Biscoito, doce, recheado com chocolate', 'Biscoito, doce, recheado com morango'], ['O biscoito recheado é um lanche doce comum, vendido em pacotes.', 'A unidade considerada tem cerca de 15 g. Chocolate e morango têm valores quase iguais. O tamanho muda conforme a marca.']),
  a('graos', 'farofa', 'farofa', ['Mandioca, farofa, temperada'], ['A farofa acompanha churrasco, feijoada e a ceia de fim de ano.', 'A TACO analisou a farofa de mandioca já temperada. Receitas caseiras com bacon, ovo ou manteiga têm outros valores.']),

  // ---------- Carnes, peixes e ovos ----------
  a('carnes', 'carne-moida', 'carne moída', ['Carne, bovina, acém, moído, cozido'], ['A carne moída vai no molho do macarrão, no recheio, na panqueca e no prato com arroz e feijão.', 'O corte analisado é o acém, já cozido. Carne moída de outros cortes, com mais ou menos gordura, tem outros valores.']),
  a('carnes', 'patinho', 'patinho grelhado', ['Carne, bovina, patinho, sem gordura, grelhado'], ['O patinho é um corte bovino usado em bifes, em tiras e moído.', 'Os valores são da carne sem a gordura aparente, já grelhada. O óleo do preparo pode somar um pouco.']),
  a('carnes', 'picanha', 'picanha grelhada', ['Carne, bovina, picanha, com gordura, grelhada', 'Carne, bovina, picanha, sem gordura, grelhada'], ['A picanha é um dos cortes mais pedidos no churrasco brasileiro.', 'A capa de gordura faz diferença: a tabela mostra a picanha grelhada com e sem ela.']),
  a('carnes', 'alcatra', 'alcatra grelhada', ['Carne, bovina, miolo de alcatra, sem gordura, grelhado'], ['A alcatra vai bem em bifes, na grelha e em cubos.', 'A TACO analisou o miolo de alcatra, sem a gordura aparente, já grelhado.']),
  a('carnes', 'contrafile', 'contrafilé grelhado', ['Carne, bovina, contra-filé, sem gordura, grelhado', 'Carne, bovina, contra-filé, com gordura, grelhado'], ['O contrafilé é um bife comum no prato do dia a dia e no churrasco.', 'Com a gordura da borda, as calorias por grama sobem, como mostra a comparação da tabela.']),
  a('carnes', 'file-mignon', 'filé-mignon grelhado', ['Carne, bovina, filé mingnon, sem gordura, grelhado'], ['O filé-mignon é um corte macio, usado em bifes, medalhões e estrogonofe.', 'Os valores são da carne sem gordura aparente, grelhada, sem molho.'], { rotulos: { 'Carne, bovina, filé mingnon, sem gordura, grelhado': 'Carne, bovina, filé-mignon, sem gordura, grelhado' } }),
  a('carnes', 'maminha', 'maminha grelhada', ['Carne, bovina, maminha, grelhada'], ['A maminha é uma parte da alcatra, comum no churrasco e no forno.', 'Os valores são da carne já grelhada, sem molho ou acompanhamento.']),
  a('carnes', 'fraldinha', 'fraldinha cozida', ['Carne, bovina, fraldinha, com gordura, cozida'], ['A fraldinha é usada no churrasco, na panela e no forno.', 'A TACO analisou a fraldinha cozida, com gordura. Na grelha e sem a gordura, os valores são outros.']),
  a('carnes', 'costela-bovina', 'costela bovina assada', ['Carne, bovina, costela, assada'], ['A costela bovina costuma ser assada por horas, no forno ou na brasa.', 'É um corte com bastante gordura, e por isso tem mais calorias por grama do que cortes magros, como o patinho. O osso não entra na conta.']),
  a('carnes', 'cupim', 'cupim assado', ['Carne, bovina, cupim, assado'], ['O cupim é um corte típico do churrasco brasileiro, assado devagar.', 'É uma carne entremeada de gordura. Os valores são dela já assada, sem molho.']),
  a('carnes', 'carne-seca', 'carne-seca cozida', ['Carne, bovina, seca, cozida', 'Carne, bovina, charque, cozido'], ['A carne-seca vai no escondidinho, no arroz carreteiro, na abóbora e na feijoada.', 'Carne-seca e charque são preparos parecidos, e a TACO analisou os dois. Os valores são da carne já cozida.']),
  a('carnes', 'figado', 'fígado bovino grelhado', ['Carne, bovina, fígado, grelhado'], ['O fígado bovino costuma ser feito em bifes finos, com cebola.', 'Os valores são do fígado já grelhado, sem acompanhamento.']),
  a('carnes', 'coxa-de-frango', 'coxa de frango', ['Frango, coxa, sem pele, cozida', 'Frango, coxa, com pele, assada'], ['A coxa de frango é feita assada, cozida ou ensopada.', 'A tabela mostra a coxa cozida sem pele e a assada com pele. O osso não entra no peso.']),
  a('carnes', 'sobrecoxa', 'sobrecoxa de frango', ['Frango, sobrecoxa, sem pele, assada', 'Frango, sobrecoxa, com pele, assada'], ['A sobrecoxa é uma parte suculenta do frango, comum no forno e na grelha.', 'Com pele, a gordura e as calorias sobem, como mostra a comparação. O osso não entra no peso.']),
  a('carnes', 'bisteca', 'bisteca de porco', ['Porco, bisteca, grelhada', 'Porco, bisteca, frita'], ['A bisteca suína é feita na grelha, na frigideira ou na chapa.', 'A tabela compara a grelhada e a frita. Frita, ela tem mais calorias por grama.']),
  a('carnes', 'pernil', 'pernil assado', ['Porco, pernil, assado'], ['O pernil assado é clássico das festas de fim de ano e do sanduíche.', 'Os valores são da carne de porco já assada, sem molho e sem pão.']),
  a('carnes', 'linguica', 'linguiça', ['Lingüiça, porco, grelhada', 'Lingüiça, frango, grelhada'], ['A linguiça é item certo no churrasco e também vai no feijão e no pão.', 'A unidade considerada tem cerca de 50 g. A de frango tem menos calorias por grama do que a de porco.'], { rotulos: { 'Lingüiça, porco, grelhada': 'Linguiça, porco, grelhada', 'Lingüiça, frango, grelhada': 'Linguiça, frango, grelhada' } }),
  a('carnes', 'presunto', 'presunto', ['Presunto, sem capa de gordura', 'Presunto, com capa de gordura'], ['O presunto entra em sanduíches, pizzas e recheios.', 'A fatia considerada tem cerca de 15 g. A capa de gordura aumenta as calorias.']),
  a('carnes', 'mortadela', 'mortadela', ['Mortadela'], ['A mortadela é famosa no sanduíche e comum no café da manhã.', 'A fatia considerada tem cerca de 15 g. Pão e queijo somam à parte.']),
  a('carnes', 'salmao', 'salmão grelhado', ['Salmão, sem pele, fresco, grelhado', 'Salmão, filé, com pele, fresco, grelhado'], ['O salmão é feito na grelha, no forno e também servido cru na culinária japonesa.', 'Os valores são do filé já grelhado, com e sem pele. Cru, ele tem menos calorias por grama, porque ainda não perdeu água.']),
  a('carnes', 'clara-de-ovo', 'clara de ovo', ['Ovo, de galinha, clara, cozida/10minutos', 'Ovo, de galinha, gema, cozida/10minutos'], ['A clara é usada em omeletes, panquecas e suspiros.', 'A maior parte das calorias do ovo está na gema: a tabela mostra as duas partes, já cozidas.']),

  // ---------- Verduras e legumes ----------
  a('legumes', 'batata', 'batata cozida', ['Batata, inglesa, cozida'], ['A batata-inglesa cozida entra na salada, no purê e como acompanhamento.', 'A unidade média considerada tem cerca de 130 g. Manteiga, leite e maionese somam à parte.']),
  a('legumes', 'batata-frita', 'batata frita', ['Batata, inglesa, frita', 'Batata, frita, tipo chips, industrializada'], ['A batata frita acompanha lanches, bifes e petiscos.', 'A fritura tira água e acrescenta óleo, então ela tem muito mais calorias por grama do que a cozida. A chips, bem seca, tem ainda mais.']),
  a('legumes', 'mandioca', 'mandioca cozida', ['Mandioca, cozida', 'Mandioca, frita'], ['Mandioca, aipim ou macaxeira: o nome muda conforme a região.', 'O pedaço médio considerado tem cerca de 50 g. Frita, ela tem bem mais calorias por grama do que cozida.']),
  a('legumes', 'mandioquinha', 'mandioquinha cozida', ['Batata, baroa, cozida'], ['A mandioquinha, também chamada de batata-baroa, vai em sopas, purês e assados.', 'Na TACO ela aparece como batata-baroa. Os valores são dela só cozida, sem manteiga ou creme.']),
  a('legumes', 'abobora', 'abóbora cozida', ['Abóbora, cabotian, cozida', 'Abóbora, moranga, refogada'], ['A abóbora entra em sopas, purês, refogados e doces.', 'A cabotiá, ou japonesa, foi analisada cozida, e a moranga, refogada. O doce de abóbora leva açúcar e tem outros valores.']),
  a('legumes', 'abobrinha', 'abobrinha', ['Abobrinha, italiana, cozida', 'Abobrinha, italiana, refogada'], ['A abobrinha é feita refogada, grelhada, recheada ou em tiras no lugar da massa.', 'Refogada, ela leva um pouco de óleo, e por isso tem mais calorias por grama do que só cozida.']),
  a('legumes', 'cenoura', 'cenoura', ['Cenoura, crua', 'Cenoura, cozida'], ['A cenoura vai crua e ralada na salada ou cozida com outros legumes.', 'Crua e cozida têm valores próximos. O bolo de cenoura é outra história: leva óleo, açúcar e farinha.']),
  a('legumes', 'beterraba', 'beterraba', ['Beterraba, cozida', 'Beterraba, crua'], ['A beterraba é servida cozida em rodelas, ralada crua ou em suco.', 'Cozida em água, ela tem menos calorias por grama do que crua.']),
  a('legumes', 'brocolis', 'brócolis', ['Brócolis, cozido'], ['O brócolis é comum no vapor, refogado com alho ou misturado ao arroz.', 'Os valores são dele só cozido, sem óleo, manteiga ou queijo.']),
  a('legumes', 'couve', 'couve refogada', ['Couve, manteiga, refogada', 'Couve, manteiga, crua'], ['A couve-manteiga refogada acompanha a feijoada e o tutu. Crua, vai em saladas e sucos.', 'Refogada, ela perde água e leva óleo, por isso tem mais calorias por grama do que crua.']),
  a('legumes', 'chuchu', 'chuchu cozido', ['Chuchu, cozido'], ['O chuchu tem sabor suave e vai em refogados, suflês e saladas.', 'Os valores são dele só cozido, sem óleo ou molho branco.']),
  a('legumes', 'alface', 'alface', ['Alface, crespa, crua', 'Alface, americana, crua'], ['A alface é a base da salada mais comum no prato brasileiro.', 'O prato de sobremesa considerado tem cerca de 40 g de folhas. Azeite, molho e queijo costumam somar mais do que a própria folha.']),
  a('legumes', 'tomate', 'tomate', ['Tomate, com semente, cru', 'Tomate, molho industrializado'], ['O tomate vai em rodelas na salada, no sanduíche e no molho.', 'Um tomate médio pesa perto de 100 g. O molho pronto é mais concentrado e tem mais calorias por grama.']),

  // ---------- Leite e queijos ----------
  a('leite', 'iogurte', 'iogurte natural', ['Iogurte, natural', 'Iogurte, natural, desnatado', 'Iogurte, sabor morango'], ['O iogurte natural combina com frutas, aveia e mel, e também entra em molhos.', 'O pote considerado tem cerca de 170 g. O iogurte com sabor tem mais calorias por grama do que o natural.']),
  a('leite', 'mucarela', 'queijo muçarela', ['Queijo, mozarela'], ['A muçarela é o queijo da pizza, do misto-quente e de muitos lanches.', 'A fatia considerada tem cerca de 20 g. Na TACO, o nome aparece como mozarela.']),
  a('leite', 'queijo-minas', 'queijo minas frescal', ['Queijo, minas, frescal', 'Queijo, minas, meia cura'], ['O queijo minas frescal é branco, macio e comum no café da manhã.', 'A fatia considerada tem cerca de 30 g. O meia cura perde água ao maturar e tem mais calorias por grama.']),
  a('leite', 'queijo-prato', 'queijo prato', ['Queijo, prato'], ['O queijo prato é amarelo, derrete bem e é usado em lanches.', 'A fatia considerada tem cerca de 20 g. Pão e presunto somam à parte.']),
  a('leite', 'ricota', 'ricota', ['Queijo, ricota'], ['A ricota é usada em patês, recheios de massas e tortas.', 'A fatia considerada tem cerca de 30 g, sem creme de leite ou azeite.']),
  a('leite', 'requeijao', 'requeijão', ['Queijo, requeijão, cremoso'], ['O requeijão cremoso vai no pão, na tapioca e em recheios.', 'A colher de sopa considerada tem cerca de 30 g. A TACO analisou o requeijão cremoso comum. A versão light tem outros valores, que estão no rótulo.']),

  // ---------- Salgados e pratos prontos ----------
  a('pratos', 'pao-de-queijo', 'pão de queijo', ['Pão, de queijo, assado'], ['O pão de queijo, de origem mineira, é feito com polvilho, queijo, ovos e gordura.', 'A unidade média considerada tem cerca de 30 g, já assada. Os maiores, de padaria, pesam mais.']),
  a('pratos', 'coxinha', 'coxinha', ['Coxinha de frango, frita'], ['A coxinha é um dos salgados mais conhecidos do Brasil, com massa, frango desfiado e fritura.', 'A unidade média considerada tem cerca de 80 g. A de festa é menor, e a de lanchonete pode ser maior.']),
  a('pratos', 'pastel', 'pastel', ['Pastel, de carne, frito', 'Pastel, de queijo, frito'], ['O pastel de feira é servido frito na hora, com recheios variados.', 'A unidade média considerada tem cerca de 80 g. O de queijo tem mais calorias por grama do que o de carne.']),
  a('pratos', 'empada', 'empada de frango', ['Empada de frango, pré-cozida, assada'], ['A empada tem massa amanteigada e recheio cremoso, e é assada no forno.', 'A unidade média considerada tem cerca de 80 g. A empadinha de festa pesa bem menos.']),
  a('pratos', 'quibe', 'quibe', ['Quibe, assado', 'Quibe, frito'], ['O quibe leva carne moída, trigo e hortelã, e pode ser assado ou frito.', 'A unidade média considerada tem cerca de 80 g. O frito tem mais calorias por grama do que o assado.']),

  // ---------- Bebidas ----------
  a('bebidas', 'cafe', 'café sem açúcar', ['Café, infusão 10%'], ['O café coado é a bebida do começo do dia para muita gente.', 'Os valores são do café puro. O que muda o total é o que vai junto: açúcar, leite ou creme.']),
  a('bebidas', 'agua-de-coco', 'água de coco', ['Coco, água de'], ['A água de coco é vendida no próprio coco verde ou em caixinha.', 'Os valores são da água de coco pura. As industrializadas podem levar açúcar: confira no rótulo.']),
  a('bebidas', 'refrigerante', 'refrigerante', ['Refrigerante, tipo cola', 'Refrigerante, tipo guaraná'], ['Refrigerantes de cola e de guaraná são os sabores mais comuns no Brasil.', 'Os valores são das versões com açúcar. As versões zero e diet têm outros números, que estão no rótulo.']),
  a('bebidas', 'cerveja', 'cerveja', ['Cerveja, pilsen 2'], ['A cerveja pilsen é clara e a mais comum nos bares brasileiros.', 'Parte das calorias vem do álcool, por isso os macros da tabela não somam o total. Outros estilos têm outros valores. Bebida alcoólica é só para maiores de 18 anos.'], { rotulos: { 'Cerveja, pilsen 2': 'Cerveja, pilsen' } }),
  a('bebidas', 'caldo-de-cana', 'caldo de cana', ['Cana, caldo de'], ['O caldo de cana, ou garapa, é tradicional nas feiras, muitas vezes ao lado do pastel.', 'Os valores são do caldo puro, sem limão ou abacaxi.']),

  // ---------- Doces ----------
  a('doces', 'chocolate', 'chocolate ao leite', ['Chocolate, ao leite', 'Chocolate, meio amargo'], ['O chocolate é vendido em barras, bombons e coberturas.', 'A barra pequena considerada tem cerca de 25 g. A tabela compara o ao leite e o meio amargo.']),
  a('doces', 'doce-de-leite', 'doce de leite', ['Doce, de leite, cremoso'], ['O doce de leite é comido puro, no pão, no churro e em recheios.', 'A TACO analisou o cremoso. A colher de sopa considerada tem cerca de 20 g.']),
  a('doces', 'mel', 'mel', ['Mel, de abelha'], ['O mel adoça frutas, iogurte, chás e pães.', 'A colher de sopa considerada tem cerca de 20 g. O mel é denso e pesa mais do que parece na colher.']),
  a('doces', 'acucar', 'açúcar', ['Açúcar, refinado', 'Açúcar, mascavo'], ['O açúcar está no café, nos sucos, nos bolos e nos doces.', 'Refinado e mascavo têm valores próximos. A colher de chá considerada tem cerca de 4 g.']),
  a('doces', 'bolo-de-chocolate', 'bolo de chocolate', ['Bolo, pronto, chocolate'], ['O bolo de chocolate vai do lanche da tarde à festa de aniversário.', 'A fatia média considerada tem cerca de 60 g. Cobertura e recheio extras somam à parte.']),
  a('doces', 'bolo-de-milho', 'bolo de milho', ['Bolo, pronto, milho'], ['O bolo de milho é comum no café da tarde e nas festas juninas.', 'A fatia média considerada tem cerca de 60 g. Cada receita leva uma quantidade de açúcar e óleo, então trate como média.']),

  // ---------- Gorduras e castanhas ----------
  a('gorduras', 'azeite', 'azeite de oliva', ['Azeite, de oliva, extra virgem'], ['O azeite tempera saladas, legumes e massas e também vai na panela.', 'Ele é praticamente só gordura, então a quantidade pesa no total. A colher de sopa considerada tem cerca de 13 g.']),
  a('gorduras', 'manteiga', 'manteiga', ['Manteiga, com sal', 'Manteiga, sem sal'], ['A manteiga vai no pão, na tapioca, no cuscuz e no preparo de bolos e carnes.', 'A colher de chá considerada tem cerca de 5 g. Com e sem sal têm valores próximos.']),
  a('gorduras', 'castanha-de-caju', 'castanha-de-caju', ['Castanha-de-caju, torrada, salgada'], ['A castanha-de-caju é servida como petisco e usada em farofas e molhos.', 'O punhado considerado tem cerca de 30 g. Os valores são da castanha torrada e salgada.']),
  a('gorduras', 'castanha-do-para', 'castanha-do-pará', ['Castanha-do-Brasil, crua'], ['A castanha-do-pará também é chamada de castanha-do-brasil, nome usado na TACO.', 'O punhado considerado tem cerca de 30 g. Muita gente come só uma ou duas unidades por vez, o que dá bem menos.']),
  a('gorduras', 'amendoa', 'amêndoa', ['Amêndoa, torrada, salgada'], ['A amêndoa é comida pura, em granolas e em receitas doces.', 'O punhado considerado tem cerca de 30 g. Os valores são da amêndoa torrada e salgada.']),
];
