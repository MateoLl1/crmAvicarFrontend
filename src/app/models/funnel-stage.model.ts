import {OpportunityModel} from './model.index';

export interface FunnelStageModel {
  id: number;
  name?: string;
  state?: string ;
  color: string;
  position?: number;
  sale_funnel_id?: number | null;
  opportunities?: OpportunityModel[];
}
