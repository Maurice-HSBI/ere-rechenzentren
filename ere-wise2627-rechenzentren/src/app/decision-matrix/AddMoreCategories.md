# Weitere Kategorie hinzufügen

Kurzanleitung, um ein weiteres Abteil (Excel-Tab) der Entscheidungsmatrix als eigene Kategorie
zu ergänzen. Als Vorlage dient die bestehende Kategorie
[`kategorien/aussere-einflussbedingungen`](./kategorien/aussere-einflussbedingungen/aussere-einflussbedingungen.ts).

## 1. Komponente generieren

```
ng generate component decision-matrix/kategorien/<name>
```

## 2. Formular + Felder definieren

In `<name>.ts`:

- Ein `interface <Name>Form` mit einem `FormControl` pro Feld (Typen & Validatoren wie im Excel-Tab).
- `export class <Name> extends KategorieFormular` (Import aus `../../kategorie-formular`).
- `providers: [{ provide: KategorieFormular, useExisting: forwardRef(() => <Name>) }]` im `@Component`-Decorator
  (meldet die Kategorie unter dem gemeinsamen Token an – **ohne das wird sie vom Master nicht eingesammelt**).
- `override readonly kategorieName = '...'` (Anzeigename, wird später zum Schlüssel im Gesamtergebnis).
- `override readonly formGroup = new FormGroup<...Form>({...})`.
- Konditionale Felder (z. B. "Checkbox schaltet Zahlenfeld frei") analog zu
  `koppleLeistungsfeldAnCheckbox(...)` in der Vorlage umsetzen.

In `<name>.html`: nur die Formularfelder (Material-Controls + `mat-error`), **kein** Stepper- oder
Button-Markup – das übernimmt der Master generisch.

## 3. Im Master einhängen

In [`decision-matrix.ts`](./decision-matrix.ts):

- Neue Kategorie-Komponente importieren und in `imports: [...]` des `@Component`-Decorators aufnehmen.

In [`decision-matrix.html`](./decision-matrix.html): einen weiteren `mat-step` nach dem bestehenden Muster
ergänzen:

```html
<mat-step [stepControl]="meineKategorie.formGroup" label="Anzeigename">
  <app-meine-kategorie #meineKategorie />
  <app-kategorie-aktionen [kategorie]="meineKategorie" (weiter)="onKategorieAbgeschlossen()" />
</mat-step>
```

`app-kategorie-aktionen` ist generisch (kennt nur den `KategorieFormular`-Vertrag) und muss **nicht**
angepasst werden.

## 4. Navigation zwischen Steps

`onKategorieAbgeschlossen()` in `decision-matrix.ts` berechnet aktuell direkt das Gesamtergebnis, weil es
nur eine Kategorie gibt. Sobald mehr als eine Kategorie existiert, muss die Methode wissen, ob gerade die
letzte Kategorie abgeschlossen wurde:

- `<mat-stepper #stepper="matStepper" ...>` referenzieren und den jeweiligen Step-Index mitgeben, z. B.
  `(weiter)="onKategorieAbgeschlossen(stepper, 0)"`, `(weiter)="onKategorieAbgeschlossen(stepper, 1)"` usw.
- In `onKategorieAbgeschlossen()`: bei Nicht-letztem Index `stepper.next()` aufrufen; erst nach der
  **letzten** Kategorie `berechneGesamtergebnis()` aufrufen.

## 5. Wo die Auswertung passiert

Die Auswertung passiert ausschließlich in `decision-matrix.ts`:

- `@ViewChildren(KategorieFormular) kategorien` sammelt automatisch **alle** im Template gerenderten
  Kategorien ein – keine manuelle Registrierung nötig, solange Schritt 2 (Provider) gemacht wurde.
- `berechneGesamtergebnis()` liest pro Kategorie `kategorie.formGroup.getRawValue()` aus und schreibt sie
  unter `kategorie.kategorieName` in das `gesamtergebnis`-Signal.
- Aktuell werden die Rohwerte nur gesammelt und als JSON-Vorschau angezeigt
  (`decision-matrix.html`, Abschnitt `@if (gesamtergebnis(); as ergebnis)`). Eine echte
  Scoring-/Empfehlungslogik (z. B. Abgleich von Senken-Temperatur mit Kühlungstechnologie) müsste in
  `berechneGesamtergebnis()` auf Basis von `ergebnis` ergänzt werden, sobald die fachliche Regel dafür
  feststeht.

## 6. Tests

Je Kategorie-Komponente: Unit-Tests für Validatoren/konditionale Felder analog zu
[`aussere-einflussbedingungen.spec.ts`](./kategorien/aussere-einflussbedingungen/aussere-einflussbedingungen.spec.ts).
Für den Master ggf. `decision-matrix.spec.ts` um einen Fall für die neue Kategorie erweitern.

---

## Anhang: Crashkurs Angular Material Forms

Kurzer Einstieg für alle, die noch wenig/nichts mit Angular gemacht haben. Alles hier Beschriebene
lässt sich 1:1 in
[`aussere-einflussbedingungen.ts`](./kategorien/aussere-einflussbedingungen/aussere-einflussbedingungen.ts) /
[`.html`](./kategorien/aussere-einflussbedingungen/aussere-einflussbedingungen.html) nachschlagen.

### Reactive Forms: FormControl, FormGroup, Validators

Wir verwenden **Reactive Forms** (nicht Template-driven Forms). Das heißt: das Formular wird komplett
in der TypeScript-Klasse definiert, nicht im HTML.

- `FormControl<T>` ist **ein** Feld, z. B. ein Zahlen- oder Textfeld. Erster Parameter ist der
  Startwert, danach optional Validatoren:
  ```ts
  leistungMw = new FormControl<number | null>(null, {
    validators: [Validators.required, Validators.min(0.01)],
  });
  ```
- `FormGroup` fasst mehrere `FormControl`s zu einem Formular zusammen (ein Objekt mit benannten
  Feldern):
  ```ts
  formGroup = new FormGroup({
    leistungMw: new FormControl<number | null>(null, { validators: [Validators.required] }),
    leistungsprofil: new FormControl<string | null>(null, { validators: [Validators.required] }),
  });
  ```
- Wichtige eingebaute Validatoren aus `@angular/forms`: `Validators.required`, `Validators.min(x)`,
  `Validators.max(x)`, `Validators.pattern(regex)`, `Validators.email`.
- Wert auslesen: `formGroup.value` (nur enabled Felder) oder `formGroup.getRawValue()` (auch
  disabled Felder – das verwendet der Master beim Einsammeln der Ergebnisse).
- Wert setzen: `control.setValue(x)` (ein Feld) bzw. `formGroup.patchValue({...})` (mehrere Felder,
  nicht alle müssen angegeben werden).

### Verbindung zum HTML-Template

- `[formGroup]="formGroup"` auf dem `<form>`-Tag verbindet das Template mit der FormGroup-Instanz.
- `formControlName="leistungMw"` auf einem `<input>`/`<mat-select>`/... verbindet das einzelne
  Element mit dem gleichnamigen `FormControl` in der Gruppe.
- Zugriff aus dem Template auf den Status eines Feldes: `formGroup.controls.leistungMw.invalid`,
  `.touched`, `.value`, `.hasError('required')`.

### Angular Material Form-Controls (die wichtigsten)

| Zweck | Markup |
| --- | --- |
| Text-/Zahlenfeld | `<mat-form-field><mat-label>…</mat-label><input matInput formControlName="…" /></mat-form-field>` |
| Dropdown | `<mat-form-field>…<mat-select formControlName="…"><mat-option value="x">X</mat-option></mat-select></mat-form-field>` |
| Radio-Auswahl | `<mat-radio-group formControlName="…"><mat-radio-button value="a">A</mat-radio-button></mat-radio-group>` |
| Checkbox | `<mat-checkbox formControlName="…">Label</mat-checkbox>` |

`mat-form-field` ist dabei nur die visuelle Hülle (Outline, Label, Platz für Fehlermeldungen) – das
eigentliche Steuerelement (`input`/`mat-select`) kommt immer **innerhalb** davon. `mat-radio-group`
und `mat-checkbox` brauchen kein `mat-form-field` drumherum.

### `mat-error` – wann wird ein Validierungsfehler angezeigt?

`mat-error` ist ein spezielles Element **innerhalb** eines `mat-form-field`, das automatisch nur dann
sichtbar ist, wenn das zugehörige Feld **ungültig UND "touched"** ist:

```html
<mat-form-field appearance="outline">
  <mat-label>Leistung der Anlage in MW</mat-label>
  <input matInput type="number" formControlName="leistungMw" />
  @if (formGroup.controls.leistungMw.hasError('required')) {
    <mat-error>Bitte die Leistung der Anlage angeben.</mat-error>
  }
</mat-form-field>
```

"Touched" bedeutet: das Feld wurde mindestens einmal fokussiert und wieder verlassen (oder per Code
`markAsTouched()`/`markAllAsTouched()` markiert). Ein frisch geladenes, leeres Pflichtfeld ist zwar
`invalid`, aber noch nicht `touched` – deshalb sieht man beim ersten Laden keine roten Fehler, obwohl
das Formular ungültig ist.

Genau das nutzt `app-kategorie-aktionen`: Beim Hover/Klick auf den "Weiter"-Button wird
`markiereAlleAlsBeruehrt()` (→ `formGroup.markAllAsTouched()`) aufgerufen, wodurch alle `mat-error`
auf einen Schlag sichtbar werden, ohne dass jedes Feld einzeln angeklickt werden muss.

Bei `mat-radio-group`/`mat-checkbox` gibt es kein eingebautes `mat-error`-Slot – dort wird der
Fehlertext stattdessen manuell per `@if` daneben gerendert (siehe
`bestandOderNeubau` in `aussere-einflussbedingungen.html`).

### Feld-Zustände auf einen Blick

| Zustand | Bedeutung |
| --- | --- |
| `valid` / `invalid` | Erfüllt das Feld alle Validatoren? |
| `touched` / `untouched` | War das Feld schon einmal fokussiert/verlassen? |
| `dirty` / `pristine` | Hat sich der Wert seit dem Start verändert? |
| `enabled` / `disabled` | Disabled-Felder liefern keinen Wert über `.value` und werden nicht validiert (nur über `.getRawValue()` sichtbar) – genau das nutzen wir für die PV-/Windrad-Leistungsfelder, die erst nach Checkbox-Haken aktiv werden. |

### Minimalbeispiel zum Nachbauen

```ts
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-beispiel',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  template: `
    <form [formGroup]="formGroup">
      <mat-form-field appearance="outline">
        <mat-label>Name</mat-label>
        <input matInput formControlName="name" />
        @if (formGroup.controls.name.hasError('required')) {
          <mat-error>Bitte einen Namen angeben.</mat-error>
        }
      </mat-form-field>
    </form>
  `,
})
export class Beispiel {
  formGroup = new FormGroup({
    name: new FormControl<string | null>(null, { validators: [Validators.required] }),
  });
}
```

### Weiterführende Links

- Reactive Forms: https://angular.dev/guide/forms/reactive-forms
- Angular-Material-Komponentenübersicht (inkl. Live-Beispielen): https://material.angular.dev/components/categories
- `mat-form-field`/`mat-error` im Detail: https://material.angular.dev/components/form-field/overview
