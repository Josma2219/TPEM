/* =========================================
   BASE DE CONOCIMIENTO
   TPEM - Travel AI Planner
   ========================================= */

/* =========================================
   DECLARACIONES DINAMICAS
   Sirven para cargar datos reales del usuario
   desde Node.js
   ========================================= */

:- dynamic usuario/1.
:- dynamic pais_visitado/2.
:- dynamic interes_usuario/2.
:- dynamic presupuesto_usuario/2.
:- dynamic clima_usuario/2.
:- dynamic tipo_viaje_usuario/2.

/* =========================================
   PAISES
   pais(Nombre, Continente, Idioma, TipoDestino, Costo, Clima, Experiencias)
   ========================================= */

pais(mexico, america_norte, espanol, cultural, medio, templado,
    [gastronomia, historia, playa]).

pais(espana, europa, espanol, cultural, medio, templado,
    [gastronomia, historia, vida_nocturna]).

pais(japon, asia, japones, cultural, alto, templado,
    [tecnologia, gastronomia, historia]).

pais(corea_del_sur, asia, coreano, ciudad, alto, templado,
    [tecnologia, vida_nocturna, gastronomia]).

pais(italia, europa, italiano, cultural, medio, templado,
    [gastronomia, arte, historia]).

pais(francia, europa, frances, cultural, alto, templado,
    [arte, gastronomia, historia]).

pais(alemania, europa, aleman, ciudad, alto, frio,
    [historia, tecnologia, arquitectura]).

pais(brasil, america_sur, portugues, playa, medio, tropical,
    [playa, vida_nocturna, naturaleza]).

pais(canada, america_norte, ingles_frances, naturaleza, alto, frio,
    [naturaleza, aventura, ecoturismo]).

pais(peru, america_sur, espanol, cultural, bajo, templado,
    [historia, gastronomia, montana]).

pais(argentina, america_sur, espanol, cultural, medio, templado,
    [gastronomia, naturaleza, vida_nocturna]).

pais(chile, america_sur, espanol, naturaleza, medio, templado,
    [montana, naturaleza, aventura]).

pais(colombia, america_sur, espanol, cultural, bajo, tropical,
    [gastronomia, playa, vida_nocturna]).

pais(costa_rica, america_central, espanol, naturaleza, medio, tropical,
    [ecoturismo, aventura, playa]).

pais(panama, america_central, espanol, ciudad, medio, tropical,
    [compras, playa, canal]).

pais(estados_unidos, america_norte, ingles, ciudad, alto, variado,
    [ciudad, parques, vida_nocturna]).

pais(portugal, europa, portugues, playa, medio, templado,
    [playa, gastronomia, historia]).

pais(reino_unido, europa, ingles, cultural, alto, templado,
    [historia, museos, ciudad]).

pais(irlanda, europa, ingles, naturaleza, alto, frio,
    [naturaleza, historia, paisajes]).

pais(paises_bajos, europa, neerlandes, ciudad, alto, templado,
    [bicicleta, arte, canales]).

pais(belgica, europa, frances_neerlandes, cultural, alto, templado,
    [gastronomia, arquitectura, historia]).

pais(suiza, europa, aleman_frances_italiano, montana, alto, frio,
    [montana, naturaleza, aventura]).

pais(austria, europa, aleman, cultural, alto, frio,
    [musica, arquitectura, montana]).

pais(grecia, europa, griego, playa, medio, templado,
    [playa, historia, islas]).

pais(turquia, europa_asia, turco, cultural, medio, templado,
    [historia, gastronomia, bazares]).

pais(egipto, africa, arabe, cultural, medio, seco,
    [historia, desierto, cultura]).

pais(marruecos, africa, arabe_frances, cultural, bajo, seco,
    [mercados, desierto, gastronomia]).

pais(sudafrica, africa, ingles, aventura, medio, templado,
    [safari, naturaleza, aventura]).

pais(kenia, africa, ingles_suajili, naturaleza, medio, tropical,
    [safari, naturaleza, ecoturismo]).

pais(india, asia, hindi_ingles, cultural, bajo, tropical,
    [historia, espiritualidad, gastronomia]).

pais(china, asia, mandarin, cultural, medio, variado,
    [historia, ciudad, gastronomia]).

pais(tailandia, asia, tailandes, playa, bajo, tropical,
    [playa, gastronomia, vida_nocturna]).

pais(vietnam, asia, vietnamita, cultural, bajo, tropical,
    [gastronomia, historia, naturaleza]).

pais(indonesia, asia, indonesio, playa, medio, tropical,
    [playa, islas, aventura]).

pais(singapur, asia, ingles, ciudad, alto, tropical,
    [ciudad, gastronomia, tecnologia]).

pais(malasia, asia, malayo, cultural, medio, tropical,
    [gastronomia, ciudad, naturaleza]).

pais(australia, oceania, ingles, aventura, alto, templado,
    [playa, naturaleza, aventura]).

pais(nueva_zelanda, oceania, ingles, aventura, alto, templado,
    [naturaleza, montana, aventura]).

pais(emiratos_arabes_unidos, asia, arabe, ciudad, alto, seco,
    [lujo, ciudad, desierto]).

pais(qatar, asia, arabe, ciudad, alto, seco,
    [lujo, arquitectura, compras]).

pais(noruega, europa, noruego, naturaleza, alto, frio,
    [fiordos, naturaleza, aventura]).

pais(suecia, europa, sueco, naturaleza, alto, frio,
    [diseno, naturaleza, ciudad]).

pais(dinamarca, europa, danes, ciudad, alto, frio,
    [diseno, historia, ciudad]).

pais(finlandia, europa, fines, naturaleza, alto, frio,
    [auroras, naturaleza, sauna]).

pais(polonia, europa, polaco, cultural, medio, frio,
    [historia, arquitectura, ciudad]).

pais(republica_checa, europa, checo, cultural, medio, frio,
    [arquitectura, historia, vida_nocturna]).

pais(hungria, europa, hungaro, cultural, medio, templado,
    [banos_termales, arquitectura, historia]).

pais(croacia, europa, croata, playa, medio, templado,
    [playa, historia, islas]).

pais(islandia, europa, islandes, naturaleza, alto, frio,
    [auroras, volcanes, naturaleza]).

pais(filipinas, asia, filipino_ingles, playa, medio, tropical,
    [islas, playa, buceo]).

/* =========================================
   REGLAS AUXILIARES BASICAS
   ========================================= */

continente_visitado(Usuario, Continente) :-
    pais_visitado(Usuario, Pais),
    pais(Pais, Continente, _, _, _, _, _).

idioma_visitado(Usuario, Idioma) :-
    pais_visitado(Usuario, Pais),
    pais(Pais, _, Idioma, _, _, _, _).

no_visitado(Usuario, Pais) :-
    pais(Pais, _, _, _, _, _, _),
    \+ pais_visitado(Usuario, Pais).

tiene_experiencia(Pais, Experiencia) :-
    pais(Pais, _, _, _, _, _, ListaExperiencias),
    member(Experiencia, ListaExperiencias).

coincide_interes(Usuario, Pais) :-
    interes_usuario(Usuario, Interes),
    tiene_experiencia(Pais, Interes).

/* =========================================
   EXPERIENCIAS YA VIVIDAS Y NUEVAS
   ========================================= */

experiencia_ya_vivida(Usuario, Experiencia) :-
    pais_visitado(Usuario, Pais),
    tiene_experiencia(Pais, Experiencia).

experiencia_nueva(Usuario, Pais, Experiencia) :-
    tiene_experiencia(Pais, Experiencia),
    \+ experiencia_ya_vivida(Usuario, Experiencia).

tiene_experiencia_nueva(Usuario, Pais) :-
    experiencia_nueva(Usuario, Pais, _).

cantidad_intereses_que_coinciden(Usuario, Pais, Cantidad) :-
    findall(
        Interes,
        (
            interes_usuario(Usuario, Interes),
            tiene_experiencia(Pais, Interes)
        ),
        Lista
    ),
    length(Lista, Cantidad).

cantidad_experiencias_nuevas(Usuario, Pais, Cantidad) :-
    findall(
        Experiencia,
        experiencia_nueva(Usuario, Pais, Experiencia),
        Lista
    ),
    length(Lista, Cantidad).

/* =========================================
   COMPATIBILIDAD CON PREFERENCIAS
   ========================================= */

/* Presupuesto
   bajo  -> solo bajo
   medio -> bajo y medio
   alto  -> bajo, medio y alto
*/

compatible_presupuesto(Usuario, Pais) :-
    presupuesto_usuario(Usuario, bajo),
    pais(Pais, _, _, _, bajo, _, _).

compatible_presupuesto(Usuario, Pais) :-
    presupuesto_usuario(Usuario, medio),
    pais(Pais, _, _, _, bajo, _, _).

compatible_presupuesto(Usuario, Pais) :-
    presupuesto_usuario(Usuario, medio),
    pais(Pais, _, _, _, medio, _, _).

compatible_presupuesto(Usuario, Pais) :-
    presupuesto_usuario(Usuario, alto),
    pais(Pais, _, _, _, _, _, _).

/* Clima
   - exacto
   - variado también se acepta
*/

compatible_clima(Usuario, Pais) :-
    clima_usuario(Usuario, Clima),
    pais(Pais, _, _, _, _, Clima, _).

compatible_clima(_, Pais) :-
    pais(Pais, _, _, _, _, variado, _).

/* Tipo de viaje
   Se permite cierta flexibilidad
*/

compatible_tipo_viaje(Usuario, Pais) :-
    tipo_viaje_usuario(Usuario, cultural),
    pais(Pais, _, _, cultural, _, _, _).

compatible_tipo_viaje(Usuario, Pais) :-
    tipo_viaje_usuario(Usuario, cultural),
    pais(Pais, _, _, ciudad, _, _, _).

compatible_tipo_viaje(Usuario, Pais) :-
    tipo_viaje_usuario(Usuario, aventura),
    pais(Pais, _, _, aventura, _, _, _).

compatible_tipo_viaje(Usuario, Pais) :-
    tipo_viaje_usuario(Usuario, aventura),
    pais(Pais, _, _, naturaleza, _, _, _).

compatible_tipo_viaje(Usuario, Pais) :-
    tipo_viaje_usuario(Usuario, aventura),
    pais(Pais, _, _, montana, _, _, _).

compatible_tipo_viaje(Usuario, Pais) :-
    tipo_viaje_usuario(Usuario, relajacion),
    pais(Pais, _, _, playa, _, _, _).

compatible_tipo_viaje(Usuario, Pais) :-
    tipo_viaje_usuario(Usuario, relajacion),
    pais(Pais, _, _, naturaleza, _, _, _).

compatible_tipo_viaje(Usuario, Pais) :-
    tipo_viaje_usuario(Usuario, gastronomia),
    pais(Pais, _, _, cultural, _, _, _).

compatible_tipo_viaje(Usuario, Pais) :-
    tipo_viaje_usuario(Usuario, gastronomia),
    tiene_experiencia(Pais, gastronomia).

/* =========================================
   DIVERSIDAD
   ========================================= */

aporta_diversidad_geografica(Usuario, Pais) :-
    pais(Pais, Continente, _, _, _, _, _),
    \+ continente_visitado(Usuario, Continente).

aporta_diversidad_cultural(Usuario, Pais) :-
    pais(Pais, _, Idioma, _, _, _, _),
    \+ idioma_visitado(Usuario, Idioma).

/* =========================================
   RUTA Y CONTINUIDAD GEOGRAFICA
   ========================================= */

mismo_continente(Pais1, Pais2) :-
    pais(Pais1, Continente, _, _, _, _, _),
    pais(Pais2, Continente, _, _, _, _, _).

continuidad_geografica(Pais1, Pais2) :-
    mismo_continente(Pais1, Pais2).

/* =========================================
   REGLAS PRINCIPALES
   ========================================= */

/* Recomendacion basica:
   - no visitado
   - compatible con presupuesto
   - compatible con clima
   - compatible con tipo de viaje
   - coincide al menos un interes
*/

recomendado(Usuario, Pais) :-
    no_visitado(Usuario, Pais),
    compatible_presupuesto(Usuario, Pais),
    compatible_clima(Usuario, Pais),
    compatible_tipo_viaje(Usuario, Pais),
    coincide_interes(Usuario, Pais).

/* Recomendado fuerte:
   - cumple la recomendacion basica
   - y ademas aporta novedad o diversidad
*/

recomendado_fuerte(Usuario, Pais) :-
    recomendado(Usuario, Pais),
    (
        aporta_diversidad_geografica(Usuario, Pais)
        ;
        aporta_diversidad_cultural(Usuario, Pais)
        ;
        tiene_experiencia_nueva(Usuario, Pais)
    ).

/* =========================================
   SISTEMA DE PUNTAJE
   ========================================= */

puntaje_pais(Usuario, Pais, PuntajeTotal) :-
    recomendado(Usuario, Pais),
    cantidad_intereses_que_coinciden(Usuario, Pais, P1),
    puntaje_diversidad_geografica(Usuario, Pais, P2),
    puntaje_diversidad_cultural(Usuario, Pais, P3),
    puntaje_experiencias_nuevas(Usuario, Pais, P4),
    puntaje_tipo_destino(Usuario, Pais, P5),
    PuntajeTotal is P1 + P2 + P3 + P4 + P5.

puntaje_diversidad_geografica(Usuario, Pais, 2) :-
    aporta_diversidad_geografica(Usuario, Pais), !.
puntaje_diversidad_geografica(_, _, 0).

puntaje_diversidad_cultural(Usuario, Pais, 1) :-
    aporta_diversidad_cultural(Usuario, Pais), !.
puntaje_diversidad_cultural(_, _, 0).

puntaje_experiencias_nuevas(Usuario, Pais, Puntaje) :-
    cantidad_experiencias_nuevas(Usuario, Pais, Cantidad),
    Cantidad > 0,
    Puntaje is Cantidad, !.
puntaje_experiencias_nuevas(_, _, 0).

puntaje_tipo_destino(Usuario, Pais, 1) :-
    compatible_tipo_viaje(Usuario, Pais), !.
puntaje_tipo_destino(_, _, 0).

recomendacion_con_puntaje(Usuario, Puntaje, Pais) :-
    puntaje_pais(Usuario, Pais, Puntaje).

/* =========================================
   LISTADO DE RECOMENDACIONES
   ========================================= */

lista_recomendaciones(Usuario, ListaOrdenada) :-
    findall(
        Puntaje-Pais,
        recomendacion_con_puntaje(Usuario, Puntaje, Pais),
        Lista
    ),
    sort(Lista, ListaOrdenada).

mejor_destino(Usuario, Pais) :-
    lista_recomendaciones(Usuario, Lista),
    reverse(Lista, [_-Pais | _]).

top_3_destinos(Usuario, Top3) :-
    lista_recomendaciones(Usuario, Lista),
    reverse(Lista, Invertida),
    tomar_3(Invertida, Top3).

tomar_3([], []).
tomar_3([A], [A]).
tomar_3([A,B], [A,B]).
tomar_3([A,B,C|_], [A,B,C]).

/* =========================================
   RUTA SUGERIDA
   Version mejorada:
   - toma los mejores 3 destinos
   - intenta priorizar continuidad geografica
   ========================================= */

ruta_sugerida(Usuario, Ruta) :-
    top_3_destinos(Usuario, Top3),
    ordenar_ruta_por_continuidad(Top3, Ruta).

ordenar_ruta_por_continuidad([], []).
ordenar_ruta_por_continuidad([A], [A]).
ordenar_ruta_por_continuidad([A,B], [A,B]).
ordenar_ruta_por_continuidad([P1-A, P2-B, P3-C], [P1-A, P2-B, P3-C]) :-
    continuidad_geografica(A, B), !.
ordenar_ruta_por_continuidad([P1-A, P2-B, P3-C], [P1-A, P3-C, P2-B]) :-
    continuidad_geografica(A, C), !.
ordenar_ruta_por_continuidad([A,B,C], [A,B,C]).
