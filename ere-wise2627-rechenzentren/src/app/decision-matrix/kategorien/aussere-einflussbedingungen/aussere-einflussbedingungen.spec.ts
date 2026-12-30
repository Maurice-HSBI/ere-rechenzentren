import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AussereEinflussbedingungen } from './aussere-einflussbedingungen';

describe('AussereEinflussbedingungen', () => {
  let component: AussereEinflussbedingungen;
  let fixture: ComponentFixture<AussereEinflussbedingungen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AussereEinflussbedingungen],
    }).compileComponents();

    fixture = TestBed.createComponent(AussereEinflussbedingungen);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('disables and clears the PV power field while "pvVorhanden" is unchecked', () => {
    const pvLeistungMw = component.formGroup.controls.pvLeistungMw;

    expect(pvLeistungMw.disabled).toBe(true);
    expect(pvLeistungMw.validator).toBeNull();
  });

  it('enables and requires the PV power field once "pvVorhanden" is checked', () => {
    component.formGroup.controls.pvVorhanden.setValue(true);

    const pvLeistungMw = component.formGroup.controls.pvLeistungMw;
    expect(pvLeistungMw.disabled).toBe(false);
    expect(pvLeistungMw.hasError('required')).toBe(true);
  });

  it('disables and resets the PV power field again once "pvVorhanden" is unchecked', () => {
    component.formGroup.controls.pvVorhanden.setValue(true);
    component.formGroup.controls.pvLeistungMw.setValue(4.2);

    component.formGroup.controls.pvVorhanden.setValue(false);

    const pvLeistungMw = component.formGroup.controls.pvLeistungMw;
    expect(pvLeistungMw.disabled).toBe(true);
    expect(pvLeistungMw.value).toBeNull();
  });
});
