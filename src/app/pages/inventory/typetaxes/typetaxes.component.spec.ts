import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypetaxesComponent } from './typetaxes.component';

describe('TypetaxesComponent', () => {
  let component: TypetaxesComponent;
  let fixture: ComponentFixture<TypetaxesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypetaxesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypetaxesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
