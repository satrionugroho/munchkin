import { create, ExtractState } from 'zustand'

import { createLanguageSlice, LanguageSliceState } from "./language";
import { AssetSliceState, createAssetSlice } from './asset';
import { createUserSlice, UserSliceState } from './user';

export const useBoundStore = create<LanguageSliceState & AssetSliceState & UserSliceState>()((...a) => ({
  ...createLanguageSlice(...a),
  ...createAssetSlice(...a),
  ...createUserSlice(...a),
}))

export type BoundStoreState = ExtractState<typeof useBoundStore>
