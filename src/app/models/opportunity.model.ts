import { FunnelStageModel, LeadModel} from './model.index';

export interface OpportunityModel {
  id?: number;
  funnel_stage_id: number;
  lead_id: number;
  customer_id?: number | null;
  description?: string | null;
  state: string;
  funnelStage?: FunnelStageModel;
  lead?: LeadModel;
  price?: number;
}
