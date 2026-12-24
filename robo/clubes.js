'use strict';
/* id | nome | divisão | cor1 | cor2 | página na Wikipédia (en) | slug na Gazeta Esportiva | busca no Futebol Interior */
const CLUBES = `
athletico|Athletico-PR|A|#C8102E|#111111|Club Athletico Paranaense|athletico-paranaense|Athletico-PR
atleticomg|Atlético-MG|A|#111111|#FFFFFF|Clube Atlético Mineiro|atletico-mg|Atlético-MG
bahia|Bahia|A|#0057B8|#E31B23|Esporte Clube Bahia|bahia|Bahia
bragantino|Bragantino|A|#FFFFFF|#D2003C|Red Bull Bragantino|bragantino|Bragantino
corinthians|Corinthians|A|#FFFFFF|#111111|SC Corinthians Paulista|corinthians|Corinthians
coritiba|Coritiba|A|#00603C|#FFFFFF|Coritiba Foot Ball Club|coritiba|Coritiba
cruzeiro|Cruzeiro|A|#003DA5|#FFFFFF|Cruzeiro EC|cruzeiro|Cruzeiro
flamengo|Flamengo|A|#C8102E|#111111|CR Flamengo|flamengo|Flamengo
fluminense|Fluminense|A|#7A1437|#00613C|Fluminense FC|fluminense|Fluminense
fortaleza|Fortaleza|A|#0050A0|#E4002B|Fortaleza Esporte Clube|fortaleza|Fortaleza
gremio|Grêmio|A|#0D80BF|#111111|Grêmio FBPA|gremio|Grêmio
juventude|Juventude|A|#00843D|#FFFFFF|Esporte Clube Juventude|juventude|Juventude
mirassol|Mirassol|A|#FFD400|#00843D|Mirassol Futebol Clube|mirassol|Mirassol
novorizontino|Novorizontino|A|#FFC500|#111111|Grêmio Novorizontino|gremio-novorizontino|Novorizontino
palmeiras|Palmeiras|A|#006437|#FFFFFF|SE Palmeiras|palmeiras|Palmeiras
santos|Santos|A|#FFFFFF|#111111|Santos FC|santos|Santos
saopaulo|São Paulo|A|#FFFFFF|#E3001B|São Paulo FC|sao-paulo|São Paulo
vasco|Vasco|A|#111111|#FFFFFF|CR Vasco da Gama|vasco|Vasco
vilanova|Vila Nova|A|#D50032|#FFFFFF|Vila Nova Futebol Clube|vila-nova-go|Vila Nova
vitoria|Vitória|A|#D50032|#111111|Esporte Clube Vitória|vitoria|Vitória
athletic|Athletic|B|#111111|#FFFFFF|Athletic Club (MG)|athletic|Athletic
atleticogo|Atlético-GO|B|#D50032|#111111|Atlético Clube Goianiense|atletico-go|Atlético-GO
botafogo|Botafogo|B|#111111|#FFFFFF|Botafogo FR|botafogo|Botafogo
botafogosp|Botafogo-SP|B|#D50032|#FFFFFF|Botafogo Futebol Clube (SP)|botafogo-sp|Botafogo-SP
ceara|Ceará|B|#111111|#FFFFFF|Ceará Sporting Club|ceara|Ceará
chapecoense|Chapecoense|B|#00843D|#FFFFFF|Associação Chapecoense de Futebol|chapecoense|Chapecoense
crb|CRB|B|#D50032|#FFFFFF|Clube de Regatas Brasil|crb|CRB
criciuma|Criciúma|B|#FFD400|#111111|Criciúma Esporte Clube|criciuma|Criciúma
cuiaba|Cuiabá|B|#FFD400|#00843D|Cuiabá Esporte Clube|cuiaba|Cuiabá
ferroviaria|Ferroviária|B|#7A1437|#FFFFFF|Associação Ferroviária de Esportes|ferroviaria|Ferroviária
goias|Goiás|B|#00843D|#FFFFFF|Goiás Esporte Clube|goias|Goiás
interlimeira|Inter de Limeira|B|#111111|#FFFFFF|Associação Atlética Internacional (Limeira)|inter-de-limeira|Inter de Limeira
internacional|Internacional|B|#D50032|#FFFFFF|SC Internacional|internacional|Internacional
maringa|Maringá|B|#111111|#D50032|Maringá Futebol Clube|maringa|Maringá
nautico|Náutico|B|#D50032|#FFFFFF|Clube Náutico Capibaribe|nautico|Náutico
operario|Operário-PR|B|#111111|#FFFFFF|Operário Ferroviário Esporte Clube|operario-pr|Operário-PR
remo|Remo|B|#0A2A5E|#FFFFFF|Clube do Remo|remo-pa|Remo
santacruz|Santa Cruz|B|#111111|#D50032|Santa Cruz Futebol Clube|santa-cruz|Santa Cruz
saobernardo|São Bernardo|B|#FFD400|#111111|São Bernardo FC|sao-bernardo-fc|São Bernardo
sport|Sport|B|#D50032|#111111|Sport Club do Recife|sport|Sport
arsenal|Arsenal|E|#DB0007|#FFFFFF|Arsenal F.C.|arsenal|
atleticomadrid|Atlético de Madrid|E|#CB3524|#FFFFFF|Atlético Madrid|atletico-de-madrid|
barcelona|Barcelona|E|#A50044|#004D98|FC Barcelona|barcelona|
bayern|Bayern de Munique|E|#DC052D|#FFFFFF|FC Bayern Munich|bayern|
benfica|Benfica|E|#E30613|#FFFFFF|S.L. Benfica|benfica|
dortmund|Borussia Dortmund|E|#FDE100|#111111|Borussia Dortmund|borussia-dortmund|
chelsea|Chelsea|E|#034694|#FFFFFF|Chelsea F.C.|chelsea|
inter|Inter de Milão|E|#0068A8|#111111|Inter Milan|internazionale|
juventus|Juventus|E|#111111|#FFFFFF|Juventus FC|juventus|
liverpool|Liverpool|E|#C8102E|#FFFFFF|Liverpool F.C.|liverpool|
mancity|Manchester City|E|#6CABDD|#FFFFFF|Manchester City F.C.|manchester-city|
manunited|Manchester United|E|#DA291C|#111111|Manchester United F.C.|manchester-united|
milan|Milan|E|#FB090B|#111111|AC Milan|milan|
napoli|Napoli|E|#12A0D7|#FFFFFF|SSC Napoli|napoli|
porto|Porto|E|#00428C|#FFFFFF|FC Porto|porto|
psg|PSG|E|#004170|#DA291C|Paris Saint-Germain FC|paris-saint-germain|
realmadrid|Real Madrid|E|#FFFFFF|#FEBE10|Real Madrid CF|real-madrid|
sporting|Sporting|E|#008057|#FFFFFF|Sporting CP|sporting|
tottenham|Tottenham|E|#FFFFFF|#132257|Tottenham Hotspur F.C.|tottenham|
`.trim().split('\n').map(l => { const [id, nome, div, c1, c2, wiki, gz, fi] = l.split('|'); return { id, nome, div, c1, c2, wiki, gz, fi }; });
const DIVS = { A: 'Série A 2027', B: 'Série B 2027', E: 'Europa' };

/* código FIFA | nome em inglês | nome em português | ISO */
const PAISES = `
BRA|Brazil|Brasil|BR
ARG|Argentina|Argentina|AR
URU|Uruguay|Uruguai|UY
PAR|Paraguay|Paraguai|PY
CHI|Chile|Chile|CL
COL|Colombia|Colômbia|CO
VEN|Venezuela|Venezuela|VE
ECU|Ecuador|Equador|EC
PER|Peru|Peru|PE
BOL|Bolivia|Bolívia|BO
MEX|Mexico|México|MX
USA|United States|Estados Unidos|US
CAN|Canada|Canadá|CA
PAN|Panama|Panamá|PA
CRC|Costa Rica|Costa Rica|CR
HON|Honduras|Honduras|HN
JAM|Jamaica|Jamaica|JM
HAI|Haiti|Haiti|HT
CUW|Curaçao|Curaçao|CW
SUR|Suriname|Suriname|SR
DOM|Dominican Republic|República Dominicana|DO
GUA|Guatemala|Guatemala|GT
SLV|El Salvador|El Salvador|SV
TRI|Trinidad and Tobago|Trinidad e Tobago|TT
POR|Portugal|Portugal|PT
ESP|Spain|Espanha|ES
FRA|France|França|FR
ITA|Italy|Itália|IT
GER|Germany|Alemanha|DE
NED|Netherlands|Holanda|NL
BEL|Belgium|Bélgica|BE
ENG|England|Inglaterra|ENG
SCO|Scotland|Escócia|SCT
WAL|Wales|País de Gales|WLS
NIR|Northern Ireland|Irlanda do Norte|
IRL|Republic of Ireland|Irlanda|IE
IRL|Ireland|Irlanda|IE
DEN|Denmark|Dinamarca|DK
SWE|Sweden|Suécia|SE
NOR|Norway|Noruega|NO
FIN|Finland|Finlândia|FI
ISL|Iceland|Islândia|IS
SUI|Switzerland|Suíça|CH
AUT|Austria|Áustria|AT
POL|Poland|Polônia|PL
CZE|Czech Republic|República Tcheca|CZ
SVK|Slovakia|Eslováquia|SK
SVN|Slovenia|Eslovênia|SI
CRO|Croatia|Croácia|HR
SRB|Serbia|Sérvia|RS
BIH|Bosnia and Herzegovina|Bósnia e Herzegovina|BA
MNE|Montenegro|Montenegro|ME
MKD|North Macedonia|Macedônia do Norte|MK
ALB|Albania|Albânia|AL
KOS|Kosovo|Kosovo|XK
KVX|Kosovo|Kosovo|XK
GRE|Greece|Grécia|GR
TUR|Turkey|Turquia|TR
UKR|Ukraine|Ucrânia|UA
RUS|Russia|Rússia|RU
HUN|Hungary|Hungria|HU
ROU|Romania|Romênia|RO
ROM|Romania|Romênia|RO
BUL|Bulgaria|Bulgária|BG
GEO|Georgia|Geórgia|GE
ARM|Armenia|Armênia|AM
AZE|Azerbaijan|Azerbaijão|AZ
KAZ|Kazakhstan|Cazaquistão|KZ
UZB|Uzbekistan|Uzbequistão|UZ
ISR|Israel|Israel|IL
LUX|Luxembourg|Luxemburgo|LU
LTU|Lithuania|Lituânia|LT
LVA|Latvia|Letônia|LV
EST|Estonia|Estônia|EE
MDA|Moldova|Moldávia|MD
BLR|Belarus|Belarus|BY
CYP|Cyprus|Chipre|CY
MAR|Morocco|Marrocos|MA
ALG|Algeria|Argélia|DZ
TUN|Tunisia|Tunísia|TN
EGY|Egypt|Egito|EG
LBY|Libya|Líbia|LY
SEN|Senegal|Senegal|SN
CIV|Ivory Coast|Costa do Marfim|CI
GHA|Ghana|Gana|GH
NGA|Nigeria|Nigéria|NG
CMR|Cameroon|Camarões|CM
MLI|Mali|Mali|ML
GUI|Guinea|Guiné|GN
GNB|Guinea-Bissau|Guiné-Bissau|GW
EQG|Equatorial Guinea|Guiné Equatorial|GQ
GAM|The Gambia|Gâmbia|GM
GAM|Gambia|Gâmbia|GM
BFA|Burkina Faso|Burkina Faso|BF
BEN|Benin|Benin|BJ
TOG|Togo|Togo|TG
GAB|Gabon|Gabão|GA
CGO|Congo|Congo|CG
COD|DR Congo|RD Congo|CD
ANG|Angola|Angola|AO
MOZ|Mozambique|Moçambique|MZ
CPV|Cape Verde|Cabo Verde|CV
RSA|South Africa|África do Sul|ZA
ZIM|Zimbabwe|Zimbábue|ZW
ZAM|Zambia|Zâmbia|ZM
TAN|Tanzania|Tanzânia|TZ
KEN|Kenya|Quênia|KE
UGA|Uganda|Uganda|UG
SLE|Sierra Leone|Serra Leoa|SL
LBR|Liberia|Libéria|LR
COM|Comoros|Comores|KM
JPN|Japan|Japão|JP
KOR|South Korea|Coreia do Sul|KR
CHN|China|China|CN
AUS|Australia|Austrália|AU
NZL|New Zealand|Nova Zelândia|NZ
IRN|Iran|Irã|IR
IRQ|Iraq|Iraque|IQ
KSA|Saudi Arabia|Arábia Saudita|SA
QAT|Qatar|Catar|QA
UAE|United Arab Emirates|Emirados Árabes|AE
JOR|Jordan|Jordânia|JO
SYR|Syria|Síria|SY
LBN|Lebanon|Líbano|LB
PLE|Palestine|Palestina|PS
IDN|Indonesia|Indonésia|ID
PHI|Philippines|Filipinas|PH
THA|Thailand|Tailândia|TH
MTQ|Martinique|Martinica|MQ
GLP|Guadeloupe|Guadalupe|GP
GYF|French Guiana|Guiana Francesa|GF
`.trim().split('\n').map(l => l.split('|'));
