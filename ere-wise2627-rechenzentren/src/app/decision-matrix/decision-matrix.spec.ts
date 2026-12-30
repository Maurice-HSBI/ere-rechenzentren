import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DecisionMatrix } from './decision-matrix';
import { AussereEinflussbedingungen } from './kategorien/aussere-einflussbedingungen/aussere-einflussbedingungen';

describe('DecisionMatrix', () => {
  let component: DecisionMatrix;
  let fixture: ComponentFixture<DecisionMatrix>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DecisionMatrix],
    }).compileComponents();

    fixture = TestBed.createComponent(DecisionMatrix);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('collects the category values into the overall result once it is completed', () => {
    const aussereEinflussbedingungen = fixture.debugElement.query(
      By.directive(AussereEinflussbedingungen),
    ).componentInstance as AussereEinflussbedingungen;

    aussereEinflussbedingungen.formGroup.patchValue({
      bestandOderNeubau: 'Bestand',
      inbetriebnahmeJahr: 2027,
      leistungMw: 12.5,
      leistungsprofil: 'gleichbleibend',
      pvVorhanden: false,
      windradVorhanden: false,
    });
    fixture.detectChanges();

    expect(component.gesamtergebnis()).toBeNull();

    fixture.nativeElement.querySelector('button').click();

    expect(component.gesamtergebnis()).toEqual({
      'Äußere Einflussbedingungen': {
        bestandOderNeubau: 'Bestand',
        inbetriebnahmeJahr: 2027,
        leistungMw: 12.5,
        leistungsprofil: 'gleichbleibend',
        pvVorhanden: false,
        pvLeistungMw: null,
        windradVorhanden: false,
        windradLeistungMw: null,
      },
    });
  });
});
