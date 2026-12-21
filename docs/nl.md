# IR Manager installeren

[English](../README.md) · [Versies](../CHANGELOG.md)

1. Voeg de [Broadlink-integratie](https://www.home-assistant.io/integrations/broadlink/) toe. Controleer of de remote-entiteit van de IR-zender beschikbaar en ingeschakeld is.
2. [Open IR Manager in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=timbarones&repository=ha-ir-manager&category=integration) of voeg `https://github.com/timbarones/ha-ir-manager` als aangepaste repository van het type **Integratie** toe. Download IR Manager.
3. Herstart Home Assistant. Kies **Instellingen → Apparaten & diensten → Integratie toevoegen → IR Manager**.
4. Ververs de pagina en open als beheerder **IR Manager** in de zijbalk. Het paneel volgt de taal van je profiel. Voor andere talen dan Nederlands verschijnt de Engelse interface.

<p>
  <img src="control-nl.png" width="320" alt="Apparaat bedienen">
  <img src="manage-nl.png" width="320" alt="Knoppen en schakelaars beheren">
</p>

Mobiele voorbeelden uit de browsertest met fictieve apparaten.

## Bediening

Voeg met **+** een apparaat toe en kies een BroadLink. Kies **Beheer → Inleren**, geef de knop een naam en druk op **Inleren**. Wacht bij de RM4 Mini tot de led continu wit brandt. Richt de originele afstandsbediening op de zender en druk binnen 30 seconden één keer. Kies **Gereed** en test de knop. Via **Beheer → ⋯** kun je opnieuw inleren of verwijderen.

## Schakelaar

Leer **Aan** en **Uit** apart in bij hetzelfde apparaat. Kies **Beheer → Schakelaars → Nieuw**, controleer de toewijzing en kies **Schakelaar maken**. Selecteer de nieuwe switch-entiteit op je dashboard. Eén wisselknop werkt hiervoor niet.

Verstuur één keer Aan of Uit om de stand in te stellen. De schakelaar onthoudt de laatste opdracht na een herstart. Het paneel toont de laatst verzonden opdracht sinds de laatste start. Kies **Beheer → Vernieuwen** voor opdrachten vanaf een ander scherm. De groene stip hoort bij de BroadLink. De ontvanger bevestigt geen ontvangst en de fysieke afstandsbediening geeft geen wijzigingen door.

## Bijwerken en problemen oplossen

Maak vooraf een back-up. Werk vanaf 1.0 of 1.1 bij via HACS en herstart Home Assistant. Laat de integratie staan. Controleer de versie onder **Beheer**. Houd de entiteits-ID van de zender gelijk. Controleer bij problemen de Broadlink-integratie en de logboeken.

Verwijder eerst de gekoppelde schakelaar als je een knop wilt verwijderen. De ingeleerde codes blijven bij Broadlink opgeslagen. Los opgeslagen codes worden niet automatisch geïmporteerd.
