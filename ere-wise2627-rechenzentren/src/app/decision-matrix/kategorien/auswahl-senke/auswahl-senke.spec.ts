import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuswahlSenke } from './auswahl-senke';

describe('AuswahlSenke', () => {
  let component: AuswahlSenke;
  let fixture: ComponentFixture<AuswahlSenke>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuswahlSenke],
    }).compileComponents();

    fixture = TestBed.createComponent(AuswahlSenke);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
