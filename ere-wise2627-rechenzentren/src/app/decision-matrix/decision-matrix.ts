import { JsonPipe } from '@angular/common';
import { Component, QueryList, ViewChildren, signal } from '@angular/core';
import { MatStepperModule } from '@angular/material/stepper';
import { KategorieAktionen } from './kategorie-aktionen/kategorie-aktionen';
import { KategorieFormular } from './kategorie-formular';
import { AussereEinflussbedingungen } from './kategorien/aussere-einflussbedingungen/aussere-einflussbedingungen';
import { AuswahlSenke } from './kategorien/auswahl-senke/auswahl-senke';

/**
 * Master der Entscheidungsmatrix: rendert jede Kategorie ("Abteil"/Excel-Tab) als eigenen
 * `mat-step` mit ihrer eigenen Komponente (den "Slaves"). Über `@ViewChildren(KategorieFormular)`
 * sammelt der Master alle gerenderten Kategorien unabhängig von ihrem konkreten Typ ein und
 * wertet deren Formularwerte zu einem Gesamtergebnis aus.
 */
@Component({
  imports: [MatStepperModule, KategorieAktionen, AussereEinflussbedingungen, AuswahlSenke, JsonPipe],
  selector: 'app-decision-matrix',
  styleUrl: './decision-matrix.css',
  templateUrl: './decision-matrix.html',
})
export class DecisionMatrix {
  /** Alle im Template gerenderten Kategorien, unabhängig von ihrem konkreten Komponententyp. */
  @ViewChildren(KategorieFormular)
  private readonly kategorien!: QueryList<KategorieFormular>;

  /** Klappt den aktiven Step beim Klick auf dessen Header ein bzw. wieder aus. */
  protected readonly eingeklappt = signal(false);

  /** Gesamtergebnis aus allen Kategorien, sobald die letzte Kategorie abgeschlossen wurde. */
  readonly gesamtergebnis = signal<Record<string, unknown> | null>(null);

  /**
   * Wird ausgelöst, sobald eine Kategorie über ihre {@link KategorieAktionen} als abgeschlossen
   * gemeldet wird. Aktuell gibt es nur eine Kategorie, daher wird direkt das Gesamtergebnis
   * berechnet. Sobald weitere `mat-step`-Kategorien hinzukommen: hier stattdessen zum nächsten
   * Step wechseln (`stepper.next()`) und erst nach der letzten Kategorie auswerten.
   */
  protected onKategorieAbgeschlossen(): void {
    this.berechneGesamtergebnis();
  }

  /** Liest die Formularwerte aller eingesammelten Kategorien aus und fasst sie zusammen. */
  private berechneGesamtergebnis(): void {
    const ergebnis: Record<string, unknown> = {};
    for (const kategorie of this.kategorien) {
      ergebnis[kategorie.kategorieName] = kategorie.formGroup.getRawValue();
    }
    this.gesamtergebnis.set(ergebnis);
  }

  /**
   * Klickt/bestätigt man den Header eines Steps, klappt dieser ein bzw. aus. Der Material-Stepper
   * unterstützt dafür von Haus aus kein Einklappen des bereits aktiven Steps – das Aus-/Einklappen
   * wird deshalb separat über eine CSS-Klasse auf dem Stepper gesteuert (siehe decision-matrix.css).
   */
  protected onStepHeaderInteraction(event: Event): void {
    const header = (event.target as HTMLElement).closest('.mat-step-header');
    if (!header) {
      return;
    }

    event.preventDefault();
    this.eingeklappt.update((eingeklappt) => !eingeklappt);
  }
}
