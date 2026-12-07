// Shared live context. Getters preserve the original editor state and undo semantics.
export function editorBase(context){return context;}

export class EditorBase {
 constructor(context){this.context=context;this.active=false;this.bindings=new Map();}
 bind(el,event,fn){let events=this.bindings.get(el);if(!events)this.bindings.set(el,events=new Map());const old=events.get(event);events.set(event,{fn,previous:old?.previous});if(this.active){const entry=events.get(event);if(!old)entry.previous=el[event];el[event]=fn;}}
 activate(){if(this.active)return;this.active=true;for(const [el,events] of this.bindings)for(const [event,entry] of events){entry.previous=el[event];el[event]=entry.fn;}}
 deactivate(){if(!this.active)return;for(const [el,events] of this.bindings)for(const [event,entry] of events)if(el[event]===entry.fn)el[event]=entry.previous??null;this.active=false;}
}
