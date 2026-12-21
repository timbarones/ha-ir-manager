<img src="custom_components/ir_manager/brand/icon.png" width="72" alt="IR Manager">

# IR Manager 1.1.0

Stabiele versie voor Home Assistant. Beheer je BroadLink IR-apparaten, leer knoppen in en combineer twee commando’s tot één schakelaar.

Voor een recente Home Assistant met de officiële Broadlink-integratie en een beschikbare remote-entiteit. Handmatige installatie. Maak vooraf een back-up.

1. Pak de zip uit. Kopieer alleen de map ir_manager naar /config/custom_components/ zodat /config/custom_components/ir_manager/manifest.json bestaat. Laat andere integraties staan.
2. Herstart Home Assistant volledig. Ga naar Instellingen → Apparaten & diensten → Integratie toevoegen → IR Manager. Bevestig en ververs de browser.
3. Open als beheerder IR Manager. Voeg met **+** een apparaat toe en kies de BroadLink. Kies **Beheer → Inleren**. Voer een knopnaam in en kies Inleren. Richt de originele IR-afstandsbediening op de RM4 Mini en wacht tot de led continu wit brandt. Druk dan één keer op de gewenste knop. Controleer ook HA-meldingen.
4. Tik op **Gereed** en test met een herkenbare knop zoals Volume −. Controleer de reactie op het apparaat zelf. Een afgeronde actie garandeert geen ontvangst. Gebruik Opnieuw inleren als de code niet werkt.
5. Zoek in de integratie naar de nieuwe button-entiteit. Gebruik die in dashboards en automatiseringen via button.press.

De manager bewaart namen en verwijzingen in de configuratie van Home Assistant. Broadlink bewaart de codes. Verwijderen ruimt de knoppen op maar bewaart de codes. Bestaande codes worden niet geïmporteerd. Wijzig de entiteits-ID van de BroadLink niet na koppeling. Gebruik één opdracht tegelijk. Stop de inleeractie door de wachttijd te laten verlopen. Bij een fout controleer je de BroadLink-status en Instellingen → Systeem → Logboeken (ir_manager en broadlink). Vernieuwen haalt de actuele lijst op.

Verwijder eerst de integratie in Apparaten & diensten als je de software wilt verwijderen. Verwijder daarna alleen de map ir_manager en herstart Home Assistant.

## Bediening en beheer

Wissel bovenaan tussen apparaten. Veeg horizontaal voor meer tabs. De groene stip verwijst naar de beschikbaarheid van de BroadLink in Home Assistant. De markering op een knop toont de laatste opdracht via IR Manager sinds de laatste HA-start, ook als je een IR Manager-entiteit hebt gebruikt. Kies **Beheer → Vernieuwen** voor opdrachten van andere schermen. Infrarood geeft geen ontvangstbevestiging.

Via **Beheer** kun je knoppen inleren, schakelaars maken en met **⋯** een knop opnieuw inleren of onderdelen verwijderen. Kies **Gereed** om terug te gaan. Bijwerken vanaf 1.0.0 kan zonder de integratie te verwijderen. Vervang alleen de map `custom_components/ir_manager` en herstart Home Assistant.

## HACS

Voeg https://github.com/timbarones/ha-ir-manager bij de aangepaste repositories toe als integratie. Download IR Manager en ga verder vanaf stap 2.

## Alleen voor de eerste experimentele versie 0.1.0-beta.1

Bij updates vanaf 1.0.0 of 1.1.0-beta.1 blijven de bestaande instellingen behouden. De eerste testversie blijft apart bestaan. Maak een back-up en leer de knoppen in de nieuwe integratie opnieuw in voordat je de oude verwijdert. Controleer daarna ook de entiteiten in je automatiseringen.

## Apparaten in Home Assistant

Vanaf 0.1.0-beta.3 krijgt ieder apparaat uit IR Manager een eigen vermelding onder **Instellingen → Apparaten & diensten → IR Manager → Apparaten**. Alle ingeleerde functies staan als afzonderlijke knoppen op de apparaatpagina. Je kunt het apparaat aan een ruimte toewijzen.

Werk bij vanaf 1.0.0 naar 1.1.0 via HACS en herstart Home Assistant. Laat de bestaande integratie staan. De unieke ID’s en opgeslagen IR-codes blijven gelijk. Verwijder je alleen de laatste knop, dan blijft het apparaat beschikbaar om nieuwe functies toe te voegen.

## Eén schakelaar voor twee IR-knoppen

Open het apparaat in IR Manager. Kies **Beheer → Schakelaars → Nieuw**. Selecteer de knop voor Aan en die voor Uit en klik op **Schakelaar maken**. De twee knoppen moeten bij hetzelfde apparaat staan. Kies de nieuwe switch-entiteit op je tegel en stel tikken in op Toggle. Geef de schakelaar dezelfde naam als het apparaat voor een korte weergavenaam.

De stand is aanvankelijk onbekend. Druk een keer op de losse Aan- of Uit-knop om te synchroniseren. De schakelaar onthoudt de laatste opdracht via IR Manager, ook bij gebruik van de bijbehorende button-entiteiten. Gebruik van de fysieke afstandsbediening wordt niet gedetecteerd. Verwijder de schakelaar om een andere combinatie te maken. De codes blijven bewaard.

## Controle na een update

Vanaf 0.1.0-beta.6 staat de versie naast IR Manager bovenaan. Elke versie gebruikt een eigen module-URL en componentnaam. Zie je geen versie, download dan de nieuwste stabiele versie via HACS, herstart Home Assistant volledig en open het dashboard in een nieuw privévenster. De knop Vernieuwen haalt alleen de apparaatgegevens op.
