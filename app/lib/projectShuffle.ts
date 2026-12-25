/** A full shuffled tour, with no repeated project at the boundary of two tours. */
export function createProjectShuffle(ids: readonly string[], random = Math.random, site?: (id:string)=>string) {
  const projects = [...new Set(ids)];
  let remaining: string[] = [];
  let last: string | null = null;
  return {
    next(): string | null {
      if (!projects.length) return null;
      if (!remaining.length) {
        remaining = [...projects];
        for (let index = remaining.length - 1; index > 0; index--) {
          const other = Math.floor(random() * (index + 1));
          [remaining[index], remaining[other]] = [remaining[other], remaining[index]];
        }
        if (remaining.length > 1 && remaining[0] === last) {
          const other = 1 + Math.floor(random() * (remaining.length - 1));
          [remaining[0], remaining[other]] = [remaining[other], remaining[0]];
        }
      }
      if (site) {
        // If one venue owns over half of the remaining queue, it must go next.
        const counts=new Map<string,number>();
        for(const id of remaining) counts.set(site(id),(counts.get(site(id))??0)+1);
        const forced=[...counts].find(([,n])=>n>remaining.length/2)?.[0];
        const previous=last===null?null:site(last);
        const index=remaining.findIndex(id=>site(id)!==previous && (!forced || forced===previous || site(id)===forced));
        if(index>0) [remaining[0],remaining[index]]=[remaining[index],remaining[0]];
      }
      last = remaining.shift()!;
      return last;
    },
  };
}
