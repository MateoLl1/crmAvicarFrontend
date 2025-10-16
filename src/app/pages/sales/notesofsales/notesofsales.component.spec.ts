import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotesofsalesComponent } from './notesofsales.component';

describe('NotesofsalesComponent', () => {
  let component: NotesofsalesComponent;
  let fixture: ComponentFixture<NotesofsalesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotesofsalesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NotesofsalesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
