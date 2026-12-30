import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { KategorieFormular } from '../kategorie-formular';

/**
 * Generische "Weiter"-Aktionsleiste für eine Kategorie. Arbeitet ausschließlich über den
 * {@link KategorieFormular}-Vertrag und kennt daher keine konkreten Felder einer Kategorie –
 * dadurch kann sie für jede aktuelle und künftige Kategorie unverändert wiederverwendet werden.
 */
@Component({
  imports: [MatButtonModule],
  selector: 'app-kategorie-aktionen',
  styleUrl: './kategorie-aktionen.css',
  templateUrl: './kategorie-aktionen.html',
})
export class KategorieAktionen {
  readonly kategorie = input.required<KategorieFormular>();

  /** Wird ausgelöst, wenn das Formular der Kategorie beim Klick gültig ist. */
  readonly weiter = output<void>();

  /** Deckt Validierungsfehler auf, sobald über den (noch) inaktiven Button gehovert wird. */
  protected onHover(): void {
    if (this.kategorie().formGroup.invalid) {
      this.kategorie().markiereAlleAlsBeruehrt();
    }
  }

  protected onKlick(): void {
    const formular = this.kategorie();
    if (formular.formGroup.invalid) {
      formular.markiereAlleAlsBeruehrt();
      return;
    }

    this.weiter.emit();
  }
}
