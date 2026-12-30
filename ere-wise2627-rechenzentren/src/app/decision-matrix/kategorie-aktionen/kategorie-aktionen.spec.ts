import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { KategorieFormular } from '../kategorie-formular';
import { KategorieAktionen } from './kategorie-aktionen';

class TestKategorie extends KategorieFormular {
  override readonly kategorieName = 'Test-Kategorie';
  override readonly formGroup = new FormGroup({
    wert: new FormControl<string | null>(null, { validators: [Validators.required] }),
  });
}

describe('KategorieAktionen', () => {
  let component: KategorieAktionen;
  let fixture: ComponentFixture<KategorieAktionen>;
  let kategorie: TestKategorie;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KategorieAktionen],
    }).compileComponents();

    fixture = TestBed.createComponent(KategorieAktionen);
    component = fixture.componentInstance;
    kategorie = new TestKategorie();
    fixture.componentRef.setInput('kategorie', kategorie);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('does not emit "weiter" and marks the form as touched when the category is invalid', () => {
    const weiterSpy = vi.fn();
    component.weiter.subscribe(weiterSpy);

    fixture.nativeElement.querySelector('button').click();

    expect(weiterSpy).not.toHaveBeenCalled();
    expect(kategorie.formGroup.controls.wert.touched).toBe(true);
  });

  it('emits "weiter" when the category is valid', () => {
    kategorie.formGroup.controls.wert.setValue('gültig');
    const weiterSpy = vi.fn();
    component.weiter.subscribe(weiterSpy);

    fixture.nativeElement.querySelector('button').click();

    expect(weiterSpy).toHaveBeenCalledOnce();
  });
});
