import {Component, OnInit, signal, ViewChild, ElementRef} from '@angular/core';
import {MatIcon} from '@angular/material/icon';
import {SaleFunnelService} from '../../../services/sale-funnel.service';
import {FunnelStageModel, NoteModel, OpportunityModel, PriorityModel} from '../../../models/model.index';
import {CurrencyPipe, NgForOf, NgIf, NgOptimizedImage, NgStyle} from '@angular/common';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconButton} from '@angular/material/button';
import {MenuSaleFunnelsComponent} from '../../../components/menu-sale-funnels/menu-sale-funnels.component';
import {FunnelStageService} from '../../../services/funnel-stage.service';
import {NgxColorsModule} from 'ngx-colors';
import {LeadService} from '../../../services/lead.service';
import { ActivatedRoute } from '@angular/router';
import {OpportunityService} from '../../../services/opportunity.service';
import {NoteService} from '../../../services/note.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sale-funnels',
  standalone: true,
  imports: [
    MatIcon,
    NgForOf,
    FormsModule,
    NgIf,
    ReactiveFormsModule,
    MatIconButton,
    MenuSaleFunnelsComponent,
    NgStyle,
    NgxColorsModule,
    NgOptimizedImage,
    CurrencyPipe
  ],
  templateUrl: './sale-funnels.component.html',
  styleUrl: './sale-funnels.component.css'
})
export class SaleFunnelsComponent implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  stages: FunnelStageModel[] = [];
  notes: NoteModel[] = [];
  selectedStage: FunnelStageModel | null = null;
  showForm: boolean = false;
  editPrice: boolean = false;

  draggedIndex: number | null = null;
  showEdition: boolean = false;
  searchTerm: string = '';
  state: string = '1';
  saleFunnelId!: number;

  draggedLead: OpportunityModel | null = null;
  sourceStage: FunnelStageModel | null = null;
  sourceLeadIndex: number | null = null;
  openedSelectId: number | null = null;
  openedSearchId: number | null = null;

  constructor(private saleFunnelService: SaleFunnelService,
              private funnelStageService: FunnelStageService,
              private leadService: LeadService,
              private opportunityService: OpportunityService,
              private noteService: NoteService,
              private route: ActivatedRoute,
              private router: Router
  ) {
  }
  color:string = '#81D4FA';

  formStage = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required]),
      color: new FormControl('#81D4FA', [Validators.required]),
      sale_funnel_id: new FormControl(this.saleFunnelId, [Validators.required])
    })
  );
  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.saleFunnelId = +id;
        this.getStageByFunnel();
      }
    });
    this.getStageByFunnel()
  }

  getStageByFunnel(){
    this.saleFunnelService.stageBySaleFunnel(this.saleFunnelId, this.searchTerm, this.state).subscribe({
      next: (response) => {
        this.stages = response.data;
      },
      error: (err) => {
        console.error('Error al cargar stages', err);
      }
    });
  }


  onSubmit(funnelStage: FunnelStageModel) {
    funnelStage['sale_funnel_id'] = this.saleFunnelId;
    if (this.selectedStage?.id) {
      this.updateStage(this.selectedStage.id, funnelStage);
    } else {
      this.createStage(funnelStage);
    }
  }

  createStage(stage: FunnelStageModel): void {
    this.funnelStageService.store(stage).subscribe({
      next: response => {
        this.stages.unshift(<FunnelStageModel>response);
        this.getStageByFunnel();
        this.formStage().reset();
      },
      error: err => console.log(err)
    });
  }

  updateStage(id: number, stage: FunnelStageModel): void {
    this.funnelStageService.update(id, stage).subscribe({
      next: () => this.getStageByFunnel(),
      error: err => console.log(err)
    });
  }

  deleteStage(id: number): void {
    this.funnelStageService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.getStageByFunnel();
      },
      error: err => console.log(err)
    });
  }

  toggleState(id: number): void {
    this.funnelStageService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formStage().reset();
        this.getStageByFunnel();
      },
      error: err => console.log(err)
    });
  }

  toggleLabelSelect(opportunityId: number) {
    this.openedSelectId = this.openedSelectId === opportunityId ? null : opportunityId;
  }

  toggleSearch(opportunityId: number) {
    this.openedSearchId = this.openedSearchId === opportunityId ? null : opportunityId;
  }

  selectOnly(stage: FunnelStageModel) {
    if (this.selectedStage?.id === stage.id) {
      this.selectedStage = null;
    } else {
      this.selectedStage = stage;
    }
    this.showForm = false;
    this.formStage().reset();
  }

  selectStage(stage: FunnelStageModel): void {
    if (!stage) return;
    this.showForm = true;
    this.formStage().patchValue({
      name: stage.name,
      color: stage.color,
      sale_funnel_id: stage.sale_funnel_id
    });
    this.color = stage.color || '#81D4FA';
  }

  newStage() {
    this.selectedStage = null;
    this.showForm = true;
    this.formStage().reset();
  }

  cancelForm(): void {
    this.formStage().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getStageByFunnel();
  }


  trackByStage(index: number, stage: any): number {
    return stage.id + stage.position;
  }

  toggleEdit() {
    this.showEdition = !this.showEdition;
  }

  updateStageColor(index: number, color: string | undefined) {
    if (!color) return;
    const stage = { ...this.stages[index], color };
    this.stages[index].color = color;
    this.funnelStageService.update(stage.id, stage).subscribe({
      next: () => console.log("Color guardado"),
      error: err => console.error(err)
    });
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const file = input?.files[0];

    // buscar el primer stage del funnel actual
    const firstStage = this.stages.sort((a, b) => a.position! - b.position!)[0];

    if (!firstStage) {
      console.error("Este funnel no tiene stages creados");
      return;
    }

    this.leadService.store(file, firstStage.id).subscribe({
      next: response => {
        this.getStageByFunnel();
      },
      error: err => console.log(err)
    });
  }


  onDragStart(index: number) {
    this.draggedIndex = index;
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer!.dropEffect = 'move'; // 👈 importante
  }

  onDropModal(index: number) {
    if (this.draggedIndex === null) return;

    if (index === 0 || index >= this.stages.length - 2 ||
      this.draggedIndex === 0 || this.draggedIndex >= this.stages.length - 2) {
      this.draggedIndex = null;
      return;
    }

    const [moved] = this.stages.splice(this.draggedIndex, 1);
    this.stages.splice(index, 0, moved);

    this.draggedIndex = null;

    this.stages.forEach((stage, idx) => {
      stage.position = idx + 1;
    });

    const items = this.stages.map(s => s.id);
    this.funnelStageService.updateOrder(items).subscribe({
      next: () => console.log("Orden actualizado en modal"),
      error: err => console.error(err)
    });
  }


  onDrop(index: number) {
    if (this.draggedIndex === null) return;

    // bloquea primero y últimos 2
    if (index === 0 || index >= this.stages.length - 2 ||
      this.draggedIndex === 0 || this.draggedIndex >= this.stages.length - 2) {
      this.draggedIndex = null;
      return;
    }

    const [moved] = this.stages.splice(this.draggedIndex, 1);
    this.stages.splice(index, 0, moved);

    const items = this.stages.map(s => s.id);
    this.funnelStageService.updateOrder(items).subscribe({
      next: () => console.log('Update'),
      error: err => console.error(err)
    });

    this.draggedIndex = null;
  }

  onDragStartLead(event: DragEvent, opportunity: OpportunityModel, stage: FunnelStageModel, index: number) {
    this.draggedLead = opportunity;
    this.sourceStage = stage;
    this.sourceLeadIndex = index;

    // ahora sí, TypeScript reconoce dataTransfer
    event.dataTransfer?.setData('text/plain', opportunity.id!.toString());
    event.dataTransfer!.effectAllowed = 'move';
  }

  onDropLead(event: DragEvent, targetStage: FunnelStageModel) {
    event.preventDefault();
    event.stopPropagation();
    if (!this.draggedLead || !this.sourceStage) return;

    // quitar del stage original
    if (this.sourceStage.opportunities && Array.isArray(this.sourceStage.opportunities)) {
      this.sourceStage.opportunities.splice(this.sourceLeadIndex!, 1);
    }

    // agregar al nuevo stage
    targetStage.opportunities = targetStage.opportunities || [];
    targetStage.opportunities.push(this.draggedLead);

    // actualizar backend (descomenta esto)
    // this.leadService.updateOpportunityStage(this.draggedLead.id!, targetStage.id).subscribe({
    //   next: () => console.log("Lead movido a otro stage"),
    //   error: err => console.error(err)
    // });

    this.draggedLead = null;
    this.sourceStage = null;
    this.sourceLeadIndex = null;
  }

  deleteOpportunity(id: number): void {
    this.opportunityService.delete(id).subscribe({
      next: () => {
        this.getStageByFunnel();
      },
      error: err => console.log(err)
    });
  }

  updateOpportunityStage(idOpportunity: number, stageId: number): void {
    const opportunityToUpdate = { funnel_stage_id: stageId };

    this.opportunityService.update(idOpportunity, opportunityToUpdate).subscribe({
      next: () => {
        this.getStageByFunnel();
        this.openedSelectId = null;
      },
      error: err => console.error(err)
    });
  }

  formNote = signal<FormGroup>(
    new FormGroup({
      id: new FormControl(null),
      content: new FormControl('', [Validators.required]),
      opportunity_id: new FormControl(this.openedSelectId, [Validators.required])
    })
  );

  onSubmitNote(note: any) {
    if (note.id) {
      this.updateNote(note.id, note);
    } else {
      this.createNote(note);
    }
  }

  getNoteByOpportunity(id: number){
    this.notes = [];
    this.noteService.NoteByOpportunity(id).subscribe({
      next: (response) => {
        this.notes = response.data;
        this.formNote().patchValue({
          opportunity_id: id
        });
      },
      error: (err) => {
        console.error('Error al cargar notas', err);
      }
    });
  }

  createNote(note: any): void {
    this.noteService.store(note).subscribe({
      next: response => {
        this.notes.push(response);
        this.showForm = false;
        this.formNote().patchValue({
          content: '',
          opportunity_id: note.opportunity_id
        });
      },
      error: err => console.log(err)
    });
  }

  updateNote(id: number, note: NoteModel): void {
    this.noteService.update(id, note).subscribe({
      next: () => console.log(),
      error: err => console.log(err)
    });
  }

  deleteNote(id: number): void {
    this.noteService.delete(id).subscribe({
      next: () => {
        this.notes = this.notes.filter(n => n.id !== id); // quitamos del array
      },
      error: err => console.log(err)
    });
  }

  editingId: number | null = null;

  startEdit(id: number) {
    this.editingId = id;
  }

  stopEdit() {
    this.editingId = null;
  }
  saveValorCotizacion(opportunity: any) {
    this.editPrice = false;
    this.opportunityService.updatePrice(opportunity.id!, opportunity)
      .subscribe({
        next: () => console.log('Valor actualizado'),
        error: (err) => console.error(err)
      });
  }

  getStageValue(stage: FunnelStageModel): number {
    if (!stage.opportunities) return 0;
    return stage.opportunities
      .map(op => op.price || 0)
      .reduce((sum, val) => sum + val, 0);
  }

  goToLeads() {
    this.router.navigate(['/sale-funnel/sale-funnels', this.saleFunnelId, 'leads']);
  }
  goToSaleFunnel() {
    this.router.navigate(['/sale-funnel/sale-funnels', this.saleFunnelId]);
  }

}
