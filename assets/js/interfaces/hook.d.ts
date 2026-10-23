import { ViewHook } from "phoenix_live_view/assets/js/types";
import { CallbackRef } from "phoenix_live_view/assets/js/types/view_hook";

export interface GeneralHook extends ViewHook {
  el: HTMLElement;
  handleEvent(event: string, callback: (payload: any) => void): CallbackRef;
  pushEvent(event: string, payload: object, cb?: any): Promise<any>;
}
