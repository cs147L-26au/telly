import {ChoiceTile} from './ui';

// Camera roll, Take photo and Generate use the shared ChoiceTile.
export const SourceTile = ChoiceTile;
export type Picked={uri:string;name:string}|{error:string}|null;
