import { read, write, auth } from './store'
const POSTS_KEY='hh_posts'
export const community = {
  all(){ return read(POSTS_KEY, []) },
  byCategory(cat){ return this.all().filter(p => (cat==='All'? true : p.category===cat)) },
  addPost({title, body, category}){ const u=auth.me()||{name:'Guest', email:'guest@example.com'}; const p={ id:'p_'+Date.now(), title, body, category: category||'General', author: u.name||u.email, createdAt:new Date().toISOString(), approved:true, comments:[] }; const list=[p, ...this.all()]; write(POSTS_KEY, list); return p },
  addComment(postId, text){ const u=auth.me()||{name:'Guest', email:'guest@example.com'}; const list=this.all(); const i=list.findIndex(p=>p.id===postId); if(i<0) return; const c={ id:'c_'+Date.now(), author:u.name||u.email, text, createdAt:new Date().toISOString() }; list[i].comments.push(c); write(POSTS_KEY, list); return c },
  seedIfNeeded(){ if(read(POSTS_KEY, null)) return; write(POSTS_KEY, [ { id:'p1', title:'Best React interview prep?', body:'Share your favorite resources and tips!', category:'IT', author:'Priya S', createdAt:new Date().toISOString(), approved:true, comments:[{id:'c1', author:'Ananya', text:'react.dev/learn + coding exercises', createdAt:new Date().toISOString()}] }, { id:'p2', title:'SQL vs NoSQL for analytics roles', body:'What do recruiters expect?', category:'Data', author:'Rohit V', createdAt:new Date().toISOString(), approved:true, comments:[] }, ]) }
}
