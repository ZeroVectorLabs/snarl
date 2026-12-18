const places = [
`Paris|48.8577,2.2926|France
London|51.5007,-0.1246|United Kingdom
New York City|40.758,-73.9855|USA
Rome|41.8907,12.4906|Italy
Sydney|-33.8597,151.2134|Australia
Tokyo|35.6612,139.6984|Japan
Singapore|1.2958,103.8497|Singapore
Barcelona|41.4061,2.1687|Spain
San Francisco|37.7994,-122.4425|USA
Dubai|25.2037,55.2488|UAE
Rio de Janeiro|-22.9847,-43.2096|Brazil
Amsterdam|52.3581,4.8584|Netherlands`,
`Lisbon|38.7106,-9.1421|Portugal
Prague|50.0884,14.4149|Czechia
Toronto|43.6465,-79.3903|Canada
Seoul|37.5721,126.9827|South Korea
Cape Town|-33.9203,18.4178|South Africa
Athens|37.9662,23.7329|Greece
Istanbul|41.0189,28.9507|Türkiye
Buenos Aires|-34.5867,-58.4231|Argentina
Bangkok|13.7394,100.5587|Thailand
Vienna|48.2283,16.3376|Austria
Berlin|52.4682,13.3097|Germany
Edinburgh|55.9396,-3.2437|Scotland`,
`Porto|41.1525,-8.615|Portugal
Kyoto|35.0127,135.775|Japan
Kraków|50.0508,19.944|Poland
Melbourne|-37.798,144.981|Australia
Valparaíso|-33.046,-71.628|Chile
Bergen|60.381,5.333|Norway
Budapest|47.486,19.033|Hungary
Marrakesh|31.628,-7.995|Morocco
Hanoi|21.0431,105.8362|Vietnam
Tallinn|59.415,24.704|Estonia
Lima|-12.103,-77.017|Peru
Bruges|51.185,3.189|Belgium`,
`Ljubljana|46.062,14.488|Slovenia
Kanazawa|36.565,136.636|Japan
Gdańsk|54.369,18.625|Poland
Dunedin|-45.86,170.514|New Zealand
Salamanca|40.972,-5.681|Spain
Ghent|51.039,3.704|Belgium
Cuenca|-2.908,-79.025|Ecuador
Turku|60.433,22.25|Finland
Graz|47.088,15.411|Austria
Chiang Mai|18.808,98.962|Thailand
Mendoza|-32.912,-68.875|Argentina
Galway|53.263,-9.113|Ireland`,
`Tartu|58.369,26.701|Estonia
Bendigo|-36.777,144.261|Australia
Évora|38.558,-7.918|Portugal
Matsumoto|36.221,137.943|Japan
Liepāja|56.486,21.015|Latvia
Ronda|36.755,-5.151|Spain
Oamaru|-45.075,170.963|New Zealand
Lund|55.728,13.174|Sweden
Puebla|19.012,-98.227|Mexico
Maribor|46.5346,15.6208|Slovenia
Inverness|57.453,-4.248|Scotland
Ushuaia|-54.816,-68.36|Argentina`
].map(group=>group.split('\n').map(line=>line.split('|')))

// Afula city circuit, south to north.
const afulaStops = [
 '32.6076567,35.2891356',
 '32.6042882,35.2850614',
 '32.6121742,35.2948359',
 '32.620731,35.309264',
 '32.6321672,35.3220304'
]
