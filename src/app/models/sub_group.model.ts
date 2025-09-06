import { GroupModel } from "./group.model";

export interface SubGroupModel {
    id?: number;
    state?: number;
    name?: string;
    description?: string;
    group: GroupModel
}