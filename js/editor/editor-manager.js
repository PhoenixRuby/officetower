export class EditorManager {
 constructor(){this.factories=new Map();this.editors=new Map();this.current=null;}
 define(id,factory){if(this.factories.has(id))throw Error('Duplicate editor: '+id);this.factories.set(id,factory);}
 register(id,context){if(this.editors.has(id)||!this.factories.has(id))throw Error('Invalid editor: '+id);const editor=this.factories.get(id)(context);this.editors.set(id,editor);return editor;}
 activate(id){const next=this.editors.get(id)??null;if(next===this.current)return;this.current?.deactivate();this.current=next;next?.activate();}
}
