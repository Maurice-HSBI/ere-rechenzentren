import { Component, forwardRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { KategorieFormular } from '../../kategorie-formular';

/** Reactive form group for the "Äußere Einflussbedingungen" tab of the Entscheidungsmatrix. */
interface AussereEinflussbedingungenForm {
  bestandOderNeubau: FormControl<'Bestand' | 'Neubau' | null>;
  inbetriebnahmeJahr: FormControl<number | null>;
  leistungMw: FormControl<number | null>;
  leistungsprofil: FormControl<'gleichbleibend' | 'saisonal schwankend' | null>;
  pvVorhanden: FormControl<boolean>;
  pvLeistungMw: FormControl<number | null>;
  windradVorhanden: FormControl<boolean>;
  windradLeistungMw: FormControl<number | null>;
}

@Component({
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatRadioModule, MatCheckboxModule],
  providers: [{ provide: KategorieFormular, useExisting: forwardRef(() => AussereEinflussbedingungen) }],
  selector: 'app-aussere-einflussbedingungen',
  styleUrl: './aussere-einflussbedingungen.css',
  templateUrl: './aussere-einflussbedingungen.html',
})
export class AussereEinflussbedingungen extends KategorieFormular {
  protected readonly currentYear = new Date().getFullYear();

  override readonly kategorieName = 'Äußere Einflussbedingungen';

  override readonly formGroup = new FormGroup<AussereEinflussbedingungenForm>({
    bestandOderNeubau: new FormControl<'Bestand' | 'Neubau' | null>(null, {
      validators: [Validators.required],
    }),
    inbetriebnahmeJahr: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(1970), Validators.max(this.currentYear + 30)],
    }),
    leistungMw: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(0.01)],
    }),
    leistungsprofil: new FormControl<'gleichbleibend' | 'saisonal schwankend' | null>(null, {
      validators: [Validators.required],
    }),
    pvVorhanden: new FormControl(false, { nonNullable: true }),
    pvLeistungMw: new FormControl<number | null>({ value: null, disabled: true }),
    windradVorhanden: new FormControl(false, { nonNullable: true }),
    windradLeistungMw: new FormControl<number | null>({ value: null, disabled: true }),
  });

  constructor() {
    super();
    this.koppleLeistungsfeldAnCheckbox('pvVorhanden', 'pvLeistungMw');
    this.koppleLeistungsfeldAnCheckbox('windradVorhanden', 'windradLeistungMw');
  }

  /** Aktiviert/deaktiviert das zugehörige Leistungsfeld je nach Checkbox-Status und passt die Validierung an. */
  private koppleLeistungsfeldAnCheckbox(
    checkboxName: 'pvVorhanden' | 'windradVorhanden',
    leistungsfeldName: 'pvLeistungMw' | 'windradLeistungMw',
  ): void {
    const checkbox = this.formGroup.controls[checkboxName];
    const leistungsfeld = this.formGroup.controls[leistungsfeldName];

    checkbox.valueChanges.pipe(takeUntilDestroyed()).subscribe((vorhanden) => {
      if (vorhanden) {
        leistungsfeld.enable({ emitEvent: false });
        leistungsfeld.addValidators([Validators.required, Validators.min(0.01)]);
      } else {
        leistungsfeld.disable({ emitEvent: false });
        leistungsfeld.reset(null, { emitEvent: false });
        leistungsfeld.clearValidators();
      }
      leistungsfeld.updateValueAndValidity({ emitEvent: false });
    });
  }
}
