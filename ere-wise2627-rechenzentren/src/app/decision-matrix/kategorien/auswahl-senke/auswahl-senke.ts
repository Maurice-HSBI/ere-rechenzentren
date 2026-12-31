import { Component, forwardRef } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { KategorieFormular } from '../../kategorie-formular';
import { MatInputModule } from '@angular/material/input';
const VORGABEN: Record<string, number> = {
    'Fernwärmenetze': 80,
    'Nahwärmenetze': 60,
  };

@Component({
  // Bausteine für HTML genutzt
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  // übergibt Seite an Entscheidungsmatrix
  providers: [{ provide: KategorieFormular, useExisting: forwardRef(() => AuswahlSenke) }],
  selector: 'app-auswahl-senke',
  styleUrl: './auswahl-senke.css',
  templateUrl: './auswahl-senke.html',
})
export class AuswahlSenke extends KategorieFormular {
  override readonly kategorieName = 'Auswahl Senke';

  // die Felder der Seite
  override readonly formGroup = new FormGroup({
    senke: new FormControl<string | null>(null, {
      validators: [Validators.required], // Pflichtfeld
    }),
    temperaturbedarf: new FormControl<number | null>(null, {
      validators: [Validators.required], // Pflichtfeld
    }),
  });
  constructor() {
  super();
  this.formGroup.controls.senke.valueChanges.subscribe((senke) => {
    this.formGroup.controls.temperaturbedarf.setValue(VORGABEN[senke ?? ''] ?? null);
  });
}
}