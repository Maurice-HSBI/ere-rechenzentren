import { FormGroup } from '@angular/forms';

/**
 * Vertrag, den jede Kategorie-Komponente ("Abteil"/Excel-Tab) der Entscheidungsmatrix erfüllen muss.
 *
 * Jede Kategorie meldet sich über `providers: [{ provide: KategorieFormular, useExisting: ... }]`
 * unter diesem Token an. Der Master ({@link DecisionMatrix}) sammelt dadurch alle im Template
 * gerenderten Kategorien per `@ViewChildren(KategorieFormular)` ein – unabhängig von ihrem
 * konkreten Typ – und wertet ihre Formulare zu einem Gesamtergebnis aus.
 */
export abstract class KategorieFormular {
  /** Anzeigename der Kategorie, z. B. als Schlüssel im Gesamtergebnis. */
  abstract readonly kategorieName: string;

  /** Formular mit allen Feldern dieser Kategorie. */
  abstract readonly formGroup: FormGroup;

  /** Markiert alle Felder als berührt, damit Validierungsfehler (mat-error) sichtbar werden. */
  markiereAlleAlsBeruehrt(): void {
    this.formGroup.markAllAsTouched();
  }
}
