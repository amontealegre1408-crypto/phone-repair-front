import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PhoneRepairsComponent } from './phone-repairs.component';

describe('PhoneRepairsComponent', () => {
  let component: PhoneRepairsComponent;
  let fixture: ComponentFixture<PhoneRepairsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PhoneRepairsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PhoneRepairsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
