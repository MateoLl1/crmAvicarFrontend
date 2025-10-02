import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActionToolBarComponent } from './action-tool-bar.component';

describe('ActionToolBarComponent', () => {
  let component: ActionToolBarComponent;
  let fixture: ComponentFixture<ActionToolBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ActionToolBarComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActionToolBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
